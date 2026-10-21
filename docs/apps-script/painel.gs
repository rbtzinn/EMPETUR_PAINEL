/**
 * Apps Script da "Planilha Alimentadora do Painel" (conta da AECI).
 *
 * Faz três coisas:
 *   1. Backend da área /admin do site (login, atualizar base, data, desfazer).
 *   2. Recebe as sugestões do formulário do site (opcional, ver ID abaixo).
 *   3. Menu "Painel EMPETUR" na planilha (senha do /admin e rotinas manuais).
 *
 * Instalação e publicação: docs/ADMIN.md.
 */

const ABA_ATUALIZACAO = "ATUALIZACAO";
const ABA_HISTORICO = "HISTORICO_ADMIN";
const PREFIXO_BACKUP = "BKP_";
const BACKUPS_POR_ANO = 3;
const COLUNA_EMPENHO = "Número do Empenho";
const COLUNA_DOCUMENTO = "CPF, CNPJ, IG ou UG/Gestão do Credor";
const COLUNAS_TEXTO = [COLUNA_EMPENHO, "Nro. do Empenho a Reforçar", COLUNA_DOCUMENTO, "Data do Empenho"];
const COLUNAS_OBRIGATORIAS = [COLUNA_EMPENHO, "Observação do Empenho", "Data do Empenho", "Tipo de Despesa", "Total Liquidado"];
const FUSO = "America/Recife";

const SENHA_MINIMO = 12;
const ITERACOES_HASH = 2000;
const MAX_FALHAS_LOGIN = 5;
const BLOQUEIO_SEGUNDOS = 15 * 60;
const SESSAO_SEGUNDOS = 2 * 60 * 60;
const MAX_LINHAS = 20000;

// Sugestões têm nome e e-mail: ficam numa planilha SEPARADA e NÃO publicada.
// Deixe vazio para não receber sugestões por este script.
const ID_PLANILHA_SUGESTOES = "";
const ABA_SUGESTOES = "Sugestões";
const LIMITE_NOME = 120;
const LIMITE_EMAIL = 160;
const LIMITE_SUGESTAO = 2000;
const MAX_SUGESTOES_POR_HORA = 60;

/* ───────────────────────── Menu da planilha ───────────────────────── */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Painel EMPETUR")
    .addItem("Definir senha do /admin", "abrirDefinicaoDeSenha")
    .addSeparator()
    .addItem("Mascarar CPFs das bases", "mascararCpfsDoMenu")
    .addItem("Registrar atualização de hoje", "registrarAtualizacaoDoMenu")
    .addToUi();
}

function abrirDefinicaoDeSenha() {
  exigirProprietario_();
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial;font-size:13px">' +
      "<p>Mínimo de " + SENHA_MINIMO + " caracteres, com letras e números. " +
      "A senha não fica salva em lugar nenhum: o script guarda só um código derivado dela.</p>" +
      '<p><input id="s1" type="password" placeholder="Nova senha" style="width:100%;padding:6px"></p>' +
      '<p><input id="s2" type="password" placeholder="Repita a senha" style="width:100%;padding:6px"></p>' +
      '<p id="msg" style="color:#b91c1c"></p>' +
      '<button onclick="salvar()" style="padding:8px 16px">Salvar senha</button>' +
      "<script>function salvar(){var a=document.getElementById('s1').value,b=document.getElementById('s2').value;" +
      "if(a!==b){document.getElementById('msg').textContent='As senhas não conferem.';return;}" +
      "google.script.run.withSuccessHandler(function(){google.script.host.close();})" +
      ".withFailureHandler(function(e){document.getElementById('msg').textContent=e.message;})" +
      ".salvarSenhaAdmin(a);}</script></div>"
  )
    .setWidth(380)
    .setHeight(260);
  SpreadsheetApp.getUi().showModalDialog(html, "Senha da área /admin");
}

function salvarSenhaAdmin(senha) {
  exigirProprietario_();
  senha = String(senha || "");
  if (senha.length < SENHA_MINIMO || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
    throw new Error("A senha precisa de " + SENHA_MINIMO + "+ caracteres, com letras e números.");
  }
  const sal = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperties({
    admin_sal: sal,
    admin_hash: derivarHash_(senha, sal),
  });
  // Troca de senha derruba sessões abertas e o bloqueio de tentativas.
  PropertiesService.getScriptProperties().setProperty("admin_versao", Utilities.getUuid());
  CacheService.getScriptCache().remove("admin_falhas");
  registrarHistorico_("(proprietário)", "Senha do /admin definida", "", "", "", "", "");
}

function mascararCpfsDoMenu() {
  const total = mascararCpfsExistentes_();
  SpreadsheetApp.getUi().alert(total + " CPF(s) mascarado(s) nas abas de base.");
}

function registrarAtualizacaoDoMenu() {
  const hoje = hoje_();
  gravarDataAtualizacao_(hoje);
  registrarHistorico_(Session.getEffectiveUser().getEmail() || "(menu)", "Data de atualização", "", "", "", "", hoje);
  SpreadsheetApp.getUi().alert("Atualização registrada: " + hoje);
}

/* ───────────────────────── App da Web ───────────────────────── */

function doPost(e) {
  let dados;
  try {
    dados = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (erro) {
    return resposta_({ ok: false, erro: "formato", mensagem: "Requisição inválida." });
  }

  // Formulário de sugestões do site (não usa "acao").
  if (!dados.acao && dados.sugestao !== undefined) return receberSugestao_(dados);

  try {
    switch (dados.acao) {
      case "login":
        return resposta_(login_(dados));
      case "logout":
        CacheService.getScriptCache().remove("sessao_" + String(dados.token || ""));
        return resposta_({ ok: true });
      case "status":
        return resposta_(status_(exigirSessao_(dados.token)));
      case "substituirBase":
        return resposta_(substituirBase_(exigirSessao_(dados.token), dados));
      case "definirData":
        return resposta_(definirData_(exigirSessao_(dados.token), dados));
      case "desfazer":
        return resposta_(desfazer_(exigirSessao_(dados.token), dados));
      default:
        return resposta_({ ok: false, erro: "acao", mensagem: "Ação desconhecida." });
    }
  } catch (erro) {
    const codigo = erro.codigo || "erro";
    return resposta_({ ok: false, erro: codigo, mensagem: erro.message });
  }
}

function login_(dados) {
  const props = PropertiesService.getScriptProperties();
  const cache = CacheService.getScriptCache();
  const hashSalvo = props.getProperty("admin_hash");
  if (!hashSalvo) throw erro_("sem_senha", "A senha do /admin ainda não foi definida.");

  const falhas = Number(cache.get("admin_falhas") || 0);
  if (falhas >= MAX_FALHAS_LOGIN) {
    throw erro_("bloqueado", "Muitas tentativas erradas. Aguarde 15 minutos e tente de novo.");
  }

  const operador = String(dados.operador || "").trim().slice(0, 80);
  if (!operador) throw erro_("operador", "Informe seu nome.");

  const hash = derivarHash_(String(dados.senha || ""), props.getProperty("admin_sal"));
  if (!igualSeguro_(hash, hashSalvo)) {
    cache.put("admin_falhas", String(falhas + 1), BLOQUEIO_SEGUNDOS);
    Utilities.sleep(800);
    throw erro_("senha", "Nome ou senha incorretos.");
  }

  cache.remove("admin_falhas");
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put(
    "sessao_" + token,
    JSON.stringify({ operador: operador, versao: props.getProperty("admin_versao") }),
    SESSAO_SEGUNDOS
  );
  registrarHistorico_(operador, "Login", "", "", "", "", "");
  return { ok: true, token: token, operador: operador, expiraEmSegundos: SESSAO_SEGUNDOS };
}

function exigirSessao_(token) {
  const bruto = CacheService.getScriptCache().get("sessao_" + String(token || ""));
  const sessao = bruto ? JSON.parse(bruto) : null;
  const versao = PropertiesService.getScriptProperties().getProperty("admin_versao");
  if (!sessao || sessao.versao !== versao) {
    throw erro_("sessao", "Sessão expirada. Entre novamente.");
  }
  return sessao;
}

function status_(sessao) {
  const planilha = SpreadsheetApp.getActive();
  const anos = abasDeBase_().map(function (aba) {
    return {
      ano: aba.getName(),
      linhas: Math.max(0, aba.getLastRow() - 1),
      cabecalho: cabecalhoDa_(aba),
      backups: backupsDo_(aba.getName()).length,
    };
  });

  const historico = [];
  const abaHistorico = planilha.getSheetByName(ABA_HISTORICO);
  if (abaHistorico && abaHistorico.getLastRow() > 1) {
    const ultimas = Math.min(15, abaHistorico.getLastRow() - 1);
    abaHistorico
      .getRange(abaHistorico.getLastRow() - ultimas + 1, 1, ultimas, 8)
      .getDisplayValues()
      .reverse()
      .forEach(function (l) {
        historico.push({ quando: l[0], operador: l[1], acao: l[2], aba: l[3], linhas: l[4], apresentacoes: l[5], total: l[6], detalhe: l[7] });
      });
  }

  return { ok: true, operador: sessao.operador, anos: anos, ultimaAtualizacao: lerDataAtualizacao_(), historico: historico };
}

function substituirBase_(sessao, dados) {
  const aba = abaDeBase_(dados.ano);
  const cabecalhoAba = cabecalhoDa_(aba);
  const cabecalhoRecebido = (dados.cabecalho || []).map(normalizarColuna_);
  const linhas = dados.linhas || [];

  const faltando = cabecalhoAba.filter(function (c) { return cabecalhoRecebido.indexOf(c) === -1; });
  if (faltando.length) throw erro_("cabecalho", "Colunas ausentes no arquivo: " + faltando.join(", "));
  COLUNAS_OBRIGATORIAS.forEach(function (c) {
    if (cabecalhoAba.indexOf(c) === -1) throw erro_("cabecalho", 'A aba "' + aba.getName() + '" não tem a coluna ' + c + ".");
  });
  if (!linhas.length) throw erro_("vazio", "O arquivo não tem linhas de dados.");
  if (linhas.length > MAX_LINHAS) throw erro_("grande", "Arquivo maior que " + MAX_LINHAS + " linhas.");

  // Reordena para a ordem das colunas da aba e mascara CPF de novo (defesa no servidor).
  const posicoes = cabecalhoAba.map(function (c) { return cabecalhoRecebido.indexOf(c); });
  const indiceDocumento = cabecalhoAba.indexOf(COLUNA_DOCUMENTO);
  const valores = linhas.map(function (linha) {
    return posicoes.map(function (p, i) {
      let v = linha[p];
      if (v === null || v === undefined) v = "";
      if (i === indiceDocumento) v = mascararDocumento_(v);
      if (typeof v === "string" && /^[=+\-@]/.test(v) && isNaN(Number(v))) v = "'" + v;
      return v;
    });
  });

  const trava = LockService.getDocumentLock();
  if (!trava.tryLock(30000)) throw erro_("ocupado", "Outra atualização está em andamento. Tente em instantes.");
  try {
    const backup = criarBackup_(aba);

    if (aba.getLastRow() > 1) {
      aba.getRange(2, 1, aba.getLastRow() - 1, aba.getMaxColumns()).clearContent();
    }
    aplicarFormatos_(aba, cabecalhoAba, valores.length);
    aba.getRange(2, 1, valores.length, cabecalhoAba.length).setValues(valores);
    SpreadsheetApp.flush();

    const hoje = hoje_();
    gravarDataAtualizacao_(hoje);
    const resumo = dados.resumo || {};
    registrarHistorico_(sessao.operador, "Base substituída", aba.getName(), valores.length, resumo.apresentacoes, resumo.totalLiquidado, "backup " + backup);
    return { ok: true, linhas: valores.length, backup: backup, dataAtualizacao: hoje };
  } finally {
    trava.releaseLock();
  }
}

function definirData_(sessao, dados) {
  const data = String(dados.data || "").trim();
  const m = data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const valida = m && new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getDate() === Number(m[1]);
  if (!valida) throw erro_("data", "Use o formato dd/mm/aaaa.");
  gravarDataAtualizacao_(data);
  registrarHistorico_(sessao.operador, "Data de atualização", "", "", "", "", data);
  return { ok: true, dataAtualizacao: data };
}

function desfazer_(sessao, dados) {
  const aba = abaDeBase_(dados.ano);
  const backups = backupsDo_(aba.getName());
  if (!backups.length) throw erro_("sem_backup", "Não há versão anterior guardada para " + aba.getName() + ".");

  const trava = LockService.getDocumentLock();
  if (!trava.tryLock(30000)) throw erro_("ocupado", "Outra atualização está em andamento. Tente em instantes.");
  try {
    const backup = backups[backups.length - 1];
    aba.clearContents();
    backup.getDataRange().copyTo(aba.getRange(1, 1));
    SpreadsheetApp.getActive().deleteSheet(backup);
    SpreadsheetApp.flush();
    registrarHistorico_(sessao.operador, "Desfeita última atualização", aba.getName(), aba.getLastRow() - 1, "", "", "restaurado " + backup.getName());
    return { ok: true, linhas: aba.getLastRow() - 1 };
  } finally {
    trava.releaseLock();
  }
}

/* ───────────────────────── Sugestões ───────────────────────── */

function receberSugestao_(dados) {
  if (!ID_PLANILHA_SUGESTOES) return resposta_({ ok: false, erro: "desativado" });
  const sugestao = String(dados.sugestao || "").trim().slice(0, LIMITE_SUGESTAO);
  if (!sugestao) return resposta_({ ok: false, erro: "vazia" });

  const cache = CacheService.getScriptCache();
  const chave = "sugestoes_" + Utilities.formatDate(new Date(), FUSO, "yyyyMMddHH");
  const contagem = Number(cache.get(chave) || 0);
  if (contagem >= MAX_SUGESTOES_POR_HORA) return resposta_({ ok: false, erro: "limite" });
  cache.put(chave, String(contagem + 1), 3600);

  const planilha = SpreadsheetApp.openById(ID_PLANILHA_SUGESTOES);
  let aba = planilha.getSheetByName(ABA_SUGESTOES);
  if (!aba) {
    aba = planilha.insertSheet(ABA_SUGESTOES);
    aba.appendRow(["Recebido em", "Nome", "E-mail", "Sugestão"]);
  }
  const seguro = function (texto, limite) { return "'" + String(texto || "").trim().slice(0, limite); };
  aba.appendRow([new Date(), seguro(dados.nome, LIMITE_NOME), seguro(dados.email, LIMITE_EMAIL), seguro(sugestao, LIMITE_SUGESTAO)]);
  return resposta_({ ok: true });
}

/* ───────────────────────── Apoio ───────────────────────── */

function abasDeBase_() {
  return SpreadsheetApp.getActive().getSheets().filter(function (aba) {
    return /^\d{4}$/.test(aba.getName());
  });
}

function abaDeBase_(ano) {
  const nome = String(ano || "");
  const aba = /^\d{4}$/.test(nome) ? SpreadsheetApp.getActive().getSheetByName(nome) : null;
  if (!aba) throw erro_("ano", "Aba de base " + nome + " não encontrada.");
  return aba;
}

function cabecalhoDa_(aba) {
  return aba.getRange(1, 1, 1, aba.getLastColumn()).getDisplayValues()[0].map(normalizarColuna_);
}

function normalizarColuna_(nome) {
  return String(nome == null ? "" : nome).replace(/\s+/g, " ").trim();
}

function aplicarFormatos_(aba, cabecalho, quantidade) {
  cabecalho.forEach(function (coluna, i) {
    const faixa = aba.getRange(2, i + 1, quantidade, 1);
    if (COLUNAS_TEXTO.indexOf(coluna) !== -1) faixa.setNumberFormat("@");
    else if (/^(Valor|Total)\b/.test(coluna)) faixa.setNumberFormat("#,##0.00");
  });
}

function criarBackup_(aba) {
  const nome = PREFIXO_BACKUP + aba.getName() + "_" + Utilities.formatDate(new Date(), FUSO, "yyyyMMdd_HHmmss");
  const copia = aba.copyTo(SpreadsheetApp.getActive()).setName(nome);
  copia.hideSheet();
  const backups = backupsDo_(aba.getName());
  while (backups.length > BACKUPS_POR_ANO) {
    SpreadsheetApp.getActive().deleteSheet(backups.shift());
  }
  return nome;
}

function backupsDo_(ano) {
  const prefixo = PREFIXO_BACKUP + ano + "_";
  return SpreadsheetApp.getActive()
    .getSheets()
    .filter(function (aba) { return aba.getName().indexOf(prefixo) === 0; })
    .sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; });
}

function mascararDocumento_(valor) {
  const texto = String(valor == null ? "" : valor).trim();
  const digitos = texto.replace(/\D/g, "");
  if (digitos.length !== 11 || texto.indexOf("*") !== -1) return texto;
  return "***." + digitos.substring(3, 6) + "." + digitos.substring(6, 9) + "-**";
}

function mascararCpfsExistentes_() {
  let total = 0;
  abasDeBase_().forEach(function (aba) {
    const indice = cabecalhoDa_(aba).indexOf(COLUNA_DOCUMENTO);
    if (indice === -1 || aba.getLastRow() < 2) return;
    const faixa = aba.getRange(2, indice + 1, aba.getLastRow() - 1, 1);
    const valores = faixa.getValues().map(function (l) {
      const novo = mascararDocumento_(l[0]);
      if (novo !== String(l[0]).trim()) total += 1;
      return [novo];
    });
    faixa.setNumberFormat("@").setValues(valores);
  });
  return total;
}

function hoje_() {
  return Utilities.formatDate(new Date(), FUSO, "dd/MM/yyyy");
}

function gravarDataAtualizacao_(data) {
  let aba = SpreadsheetApp.getActive().getSheetByName(ABA_ATUALIZACAO);
  if (!aba) {
    aba = SpreadsheetApp.getActive().insertSheet(ABA_ATUALIZACAO);
    aba.getRange(1, 1).setValue("Última Atualização");
  }
  aba.getRange(2, 1).setNumberFormat("@").setValue(data);
}

function lerDataAtualizacao_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABA_ATUALIZACAO);
  return aba ? aba.getRange(2, 1).getDisplayValue() : "";
}

function registrarHistorico_(operador, acao, aba, linhas, apresentacoes, total, detalhe) {
  const planilha = SpreadsheetApp.getActive();
  let historico = planilha.getSheetByName(ABA_HISTORICO);
  if (!historico) {
    historico = planilha.insertSheet(ABA_HISTORICO);
    historico.appendRow(["Data/hora", "Operador", "Ação", "Aba", "Linhas", "Apresentações (prévia)", "Total liquidado (prévia)", "Detalhe"]);
  }
  historico.appendRow([
    Utilities.formatDate(new Date(), FUSO, "dd/MM/yyyy HH:mm:ss"),
    "'" + String(operador || ""),
    acao, aba, linhas, apresentacoes, total, "'" + String(detalhe || ""),
  ]);
}

function derivarHash_(senha, sal) {
  let bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sal + ":" + senha, Utilities.Charset.UTF_8);
  const salBytes = Utilities.newBlob(sal).getBytes();
  for (let i = 0; i < ITERACOES_HASH; i += 1) {
    bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes.concat(salBytes));
  }
  return Utilities.base64Encode(bytes);
}

function igualSeguro_(a, b) {
  if (a.length !== b.length) return false;
  let diferenca = 0;
  for (let i = 0; i < a.length; i += 1) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferenca === 0;
}

function exigirProprietario_() {
  const dono = SpreadsheetApp.getActive().getOwner();
  const usuario = Session.getEffectiveUser().getEmail();
  if (!dono || !usuario || dono.getEmail() !== usuario) {
    throw new Error("Só a conta proprietária da planilha pode definir a senha do /admin.");
  }
}

function erro_(codigo, mensagem) {
  const e = new Error(mensagem);
  e.codigo = codigo;
  return e;
}

function resposta_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}
