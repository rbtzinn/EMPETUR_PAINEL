/**
 * Apps Script da "Planilha Alimentadora do Painel" (conta da AECI).
 *
 *   1. Backend da área /admin do site: login, atualizar categoria, criar ano,
 *      data de atualização e desfazer.
 *   2. Recebe as sugestões do formulário do site (opcional, ver ID abaixo).
 *   3. Menu "Painel EMPETUR" na planilha (senha do /admin e rotinas manuais).
 *
 * A planilha principal é publicada na web inteira (o painel lê as abas em CSV).
 * Por isso histórico e cópias de segurança ficam numa planilha PRIVADA criada
 * automaticamente na conta da AECI ("Painel EMPETUR - Admin (privado)").
 *
 * Fonte de verdade: este arquivo no repositório (apps-script/painel.gs).
 * Cada merge na main publica o script sozinho; ver docs/ADMIN.md.
 */

const ABA_ATUALIZACAO = "ATUALIZACAO";
const ABA_ANOS = "ANOS_PUBLICADOS";
const ABA_HISTORICO = "HISTORICO_ADMIN";
const PREFIXO_BACKUP = "BKP_";
const BACKUPS_POR_ANO = 5;
const NOME_PLANILHA_PRIVADA = "Painel EMPETUR - Admin (privado)";
const COLUNA_EMPENHO = "Número do Empenho";
const COLUNA_CATEGORIA = "Detalhamento da Despesa Gerencial";
const COLUNA_DOCUMENTO = "CPF, CNPJ, IG ou UG/Gestão do Credor";
const COLUNAS_TEXTO = [COLUNA_EMPENHO, "Nro. do Empenho a Reforçar", COLUNA_DOCUMENTO, "Data do Empenho"];
const COLUNAS_OBRIGATORIAS = [COLUNA_EMPENHO, "Observação do Empenho", "Data do Empenho", "Tipo de Despesa", "Total Liquidado", COLUNA_CATEGORIA];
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
    // Troca de senha derruba sessões abertas.
    admin_versao: Utilities.getUuid(),
  });
  CacheService.getScriptCache().remove("admin_falhas");
  registrarHistorico_("(proprietário)", "Senha do /admin definida", {});
}

function mascararCpfsDoMenu() {
  const total = mascararCpfsExistentes_();
  SpreadsheetApp.getUi().alert(total + " CPF(s) mascarado(s) nas abas de base.");
}

function registrarAtualizacaoDoMenu() {
  const hoje = hoje_();
  gravarDataAtualizacao_(hoje);
  registrarHistorico_(Session.getEffectiveUser().getEmail() || "(menu)", "Data de atualização", { detalhe: hoje });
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
      case "substituirCategorias":
        return resposta_(substituirCategorias_(exigirSessao_(dados.token), dados));
      case "ativarAno":
        return resposta_(ativarAno_(exigirSessao_(dados.token), dados));
      case "criarAno":
        return resposta_(criarAno_(exigirSessao_(dados.token), dados));
      case "definirData":
        return resposta_(definirData_(exigirSessao_(dados.token), dados));
      case "desfazer":
        return resposta_(desfazer_(exigirSessao_(dados.token), dados));
      default:
        return resposta_({ ok: false, erro: "acao", mensagem: "Ação desconhecida." });
    }
  } catch (erro) {
    return resposta_({ ok: false, erro: erro.codigo || "erro", mensagem: erro.message });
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
  registrarHistorico_(operador, "Login", {});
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
  const indice = indiceDeAnos_();
  const anos = abasDeBase_().map(function (aba) {
    const cabecalho = cabecalhoDa_(aba);
    const iCategoria = cabecalho.indexOf(COLUNA_CATEGORIA);
    const categorias = {};
    if (iCategoria !== -1 && aba.getLastRow() > 1) {
      aba.getRange(2, iCategoria + 1, aba.getLastRow() - 1, 1).getDisplayValues().forEach(function (l) {
        const nome = String(l[0]).trim() || "(sem categoria)";
        categorias[nome] = (categorias[nome] || 0) + 1;
      });
    }
    return {
      ano: aba.getName(),
      linhas: Math.max(0, aba.getLastRow() - 1),
      cabecalho: cabecalho,
      categorias: categorias,
      publicado: Boolean(indice[aba.getName()] && indice[aba.getName()].publicado),
      link: indice[aba.getName()] ? indice[aba.getName()].link : "",
      backups: backupsDo_(aba.getName()).length,
    };
  });

  const historico = [];
  const abaHistorico = planilhaPrivada_().getSheetByName(ABA_HISTORICO);
  if (abaHistorico && abaHistorico.getLastRow() > 1) {
    const ultimas = Math.min(20, abaHistorico.getLastRow() - 1);
    abaHistorico
      .getRange(abaHistorico.getLastRow() - ultimas + 1, 1, ultimas, 6)
      .getDisplayValues()
      .reverse()
      .forEach(function (l) {
        historico.push({ quando: l[0], operador: l[1], acao: l[2], aba: l[3], categorias: l[4], detalhe: l[5] });
      });
  }

  return { ok: true, operador: sessao.operador, anos: anos, ultimaAtualizacao: lerDataAtualizacao_(), historico: historico };
}

// Troca, na aba do ano, só as linhas das categorias (Detalhamento da Despesa
// Gerencial) que vieram no arquivo. As demais categorias ficam intactas.
// Linhas sem número de empenho e sem categoria (lixo de colagem) são removidas.
function substituirCategorias_(sessao, dados) {
  const aba = abaDeBase_(dados.ano);
  const cabecalhoAba = cabecalhoDa_(aba);
  const cabecalhoRecebido = (dados.cabecalho || []).map(normalizarColuna_);
  const linhas = dados.linhas || [];

  COLUNAS_OBRIGATORIAS.forEach(function (c) {
    if (cabecalhoAba.indexOf(c) === -1) throw erro_("cabecalho", 'A aba "' + aba.getName() + '" não tem a coluna ' + c + ".");
  });
  const faltando = cabecalhoAba.filter(function (c) { return cabecalhoRecebido.indexOf(c) === -1; });
  if (faltando.length) throw erro_("cabecalho", "Colunas ausentes no arquivo: " + faltando.join(", "));
  if (!linhas.length) throw erro_("vazio", "O arquivo não tem linhas de dados.");
  if (linhas.length > MAX_LINHAS) throw erro_("grande", "Arquivo maior que " + MAX_LINHAS + " linhas.");

  const posicoes = cabecalhoAba.map(function (c) { return cabecalhoRecebido.indexOf(c); });
  const iDocumento = cabecalhoAba.indexOf(COLUNA_DOCUMENTO);
  const iCategoria = cabecalhoAba.indexOf(COLUNA_CATEGORIA);
  const iEmpenho = cabecalhoAba.indexOf(COLUNA_EMPENHO);

  const novas = linhas.map(function (linha) {
    return posicoes.map(function (p, i) {
      let v = linha[p];
      if (v === null || v === undefined) v = "";
      if (i === iDocumento) v = mascararDocumento_(v);
      if (typeof v === "string" && /^[=+\-@]/.test(v) && isNaN(Number(v))) v = "'" + v;
      return v;
    });
  });

  const categorias = {};
  novas.forEach(function (l) {
    const nome = String(l[iCategoria]).trim();
    if (!nome) throw erro_("categoria", "Há linhas no arquivo sem " + COLUNA_CATEGORIA + ".");
    categorias[nome] = true;
  });
  const nomesCategorias = Object.keys(categorias);

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) throw erro_("ocupado", "Outra atualização está em andamento. Tente em instantes.");
  try {
    const existentes = aba.getLastRow() > 1
      ? aba.getRange(2, 1, aba.getLastRow() - 1, cabecalhoAba.length).getValues()
      : [];
    let removidas = 0;
    let lixo = 0;
    const mantidas = [];
    existentes.forEach(function (l) {
      if (l.every(function (v) { return v === "" || v === null; })) return;
      const categoria = String(l[iCategoria]).trim();
      if (!categoria && !String(l[iEmpenho]).trim()) { lixo += 1; return; }
      if (categorias[categoria]) { removidas += 1; return; }
      mantidas.push(l);
    });

    const backup = criarBackup_(aba);
    reescreverAba_(aba, cabecalhoAba, textoDasDatas_(mantidas).concat(novas));

    const hoje = hoje_();
    gravarDataAtualizacao_(hoje);
    const resumo = dados.resumo || {};
    registrarHistorico_(sessao.operador, "Categoria(s) atualizada(s)", {
      aba: aba.getName(),
      categorias: nomesCategorias.join(", "),
      detalhe:
        removidas + " linha(s) substituída(s) por " + novas.length +
        (lixo ? "; " + lixo + " linha(s) sem empenho removida(s)" : "") +
        (resumo.apresentacoes !== undefined ? "; prévia: " + resumo.apresentacoes + " apresentações no ano" : "") +
        "; cópia " + backup,
    });
    return {
      ok: true,
      categorias: nomesCategorias,
      removidas: removidas,
      inseridas: novas.length,
      lixoRemovido: lixo,
      totalLinhas: mantidas.length + novas.length,
      backup: backup,
      dataAtualizacao: hoje,
    };
  } finally {
    trava.releaseLock();
  }
}

// Cria a aba do próximo ano com o mesmo cabeçalho e a inclui em ANOS_PUBLICADOS,
// que o site lê para descobrir as bases. Como a planilha é publicada inteira,
// a aba nova já fica disponível em CSV.
function criarAno_(sessao, dados) {
  const ano = String(dados.ano || "").trim();
  const existentes = abasDeBase_();
  const maior = existentes.reduce(function (m, a) { return Math.max(m, Number(a.getName())); }, 0);
  if (!/^\d{4}$/.test(ano)) throw erro_("ano", "Informe o ano com 4 dígitos.");
  if (SpreadsheetApp.getActive().getSheetByName(ano)) throw erro_("ano", "A aba " + ano + " já existe.");
  if (maior && Number(ano) !== maior + 1) throw erro_("ano", "O próximo ano a criar é " + (maior + 1) + ".");

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) throw erro_("ocupado", "Outra atualização está em andamento. Tente em instantes.");
  try {
    const planilha = SpreadsheetApp.getActive();
    const modelo = planilha.getSheetByName(String(maior));
    const aba = planilha.insertSheet(ano, 0);
    modelo.getRange(1, 1, 1, modelo.getLastColumn()).copyTo(aba.getRange(1, 1));
    aba.setFrozenRows(1);

    const abaAnos = planilha.getSheetByName(ABA_ANOS);
    if (!abaAnos) throw erro_("anos", "Aba " + ABA_ANOS + " não encontrada.");
    const linhaModelo = abaAnos.getRange(2, 1, Math.max(1, abaAnos.getLastRow() - 1), 3).getDisplayValues()
      .filter(function (l) { return /gid=\d+/.test(l[2]); })[0];
    if (!linhaModelo) throw erro_("anos", "Nenhum link de referência em " + ABA_ANOS + ".");
    const link = linhaModelo[2].replace(/gid=\d+/, "gid=" + aba.getSheetId());
    // Entra como NÃO: o Google não publica abas novas sozinho. O ano só vai
    // para o painel depois que a aba for publicada e o /admin conferir o
    // link (ação "ativarAno"); antes disso derrubaria o painel inteiro.
    proximaLinhaLivre_(abaAnos).setValues([[ano, "NÃO", link]]);

    registrarHistorico_(sessao.operador, "Ano criado", { aba: ano, detalhe: link });
    return { ok: true, ano: ano, link: link };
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
  registrarHistorico_(sessao.operador, "Data de atualização", { detalhe: data });
  return { ok: true, dataAtualizacao: data };
}

function desfazer_(sessao, dados) {
  const aba = abaDeBase_(dados.ano);
  const backups = backupsDo_(aba.getName());
  if (!backups.length) throw erro_("sem_backup", "Não há versão anterior guardada para " + aba.getName() + ".");

  const trava = LockService.getScriptLock();
  if (!trava.tryLock(30000)) throw erro_("ocupado", "Outra atualização está em andamento. Tente em instantes.");
  try {
    const backup = backups[backups.length - 1];
    const valores = backup.getDataRange().getValues();
    const cabecalho = valores.shift().map(normalizarColuna_);
    reescreverAba_(aba, cabecalho, textoDasDatas_(valores));
    planilhaPrivada_().deleteSheet(backup);
    registrarHistorico_(sessao.operador, "Última atualização desfeita", { aba: aba.getName(), detalhe: "restaurada " + backup.getName() });
    return { ok: true, linhas: valores.length };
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

/* ───────────────────────── Planilha privada ───────────────────────── */

// Planilha privada (não publicada) com histórico e cópias de segurança.
// É criada na primeira vez; se ainda existir HISTORICO_ADMIN na planilha
// publicada, o conteúdo é movido para cá e a aba pública é apagada.
let planilhaPrivadaCache_ = null;

function planilhaPrivada_() {
  if (planilhaPrivadaCache_) return planilhaPrivadaCache_;
  const props = PropertiesService.getScriptProperties();
  let privada = null;
  const id = props.getProperty("id_planilha_privada");
  if (id) {
    try { privada = SpreadsheetApp.openById(id); } catch (e) { privada = null; }
  }
  if (!privada) {
    privada = SpreadsheetApp.create(NOME_PLANILHA_PRIVADA);
    privada.getSheets()[0].setName(ABA_HISTORICO)
      .appendRow(["Data/hora", "Operador", "Ação", "Aba", "Categorias", "Detalhe"]);
    props.setProperty("id_planilha_privada", privada.getId());
  }

  const antiga = SpreadsheetApp.getActive().getSheetByName(ABA_HISTORICO);
  if (antiga) {
    const valores = antiga.getDataRange().getDisplayValues().slice(1);
    const destino = privada.getSheetByName(ABA_HISTORICO);
    valores.forEach(function (l) {
      destino.appendRow([l[0], "'" + l[1], l[2], l[3], "", "'" + (l[7] || "")]);
    });
    SpreadsheetApp.getActive().deleteSheet(antiga);
  }
  planilhaPrivadaCache_ = privada;
  return privada;
}

function criarBackup_(aba) {
  const privada = planilhaPrivada_();
  const nome = PREFIXO_BACKUP + aba.getName() + "_" + Utilities.formatDate(new Date(), FUSO, "yyyyMMdd_HHmmss");
  aba.copyTo(privada).setName(nome);
  const backups = backupsDo_(aba.getName());
  while (backups.length > BACKUPS_POR_ANO) privada.deleteSheet(backups.shift());
  return nome;
}

function backupsDo_(ano) {
  const prefixo = PREFIXO_BACKUP + ano + "_";
  return planilhaPrivada_()
    .getSheets()
    .filter(function (aba) { return aba.getName().indexOf(prefixo) === 0; })
    .sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; });
}

function registrarHistorico_(operador, acao, extra) {
  extra = extra || {};
  planilhaPrivada_().getSheetByName(ABA_HISTORICO).appendRow([
    Utilities.formatDate(new Date(), FUSO, "dd/MM/yyyy HH:mm:ss"),
    "'" + String(operador || ""),
    acao,
    extra.aba || "",
    "'" + String(extra.categorias || ""),
    "'" + String(extra.detalhe || ""),
  ]);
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

// Linhas de ANOS_PUBLICADOS: { "2026": { linha, publicado, link }, ... }
function indiceDeAnos_() {
  const aba = SpreadsheetApp.getActive().getSheetByName(ABA_ANOS);
  const indice = {};
  if (!aba || aba.getLastRow() < 2) return indice;
  aba.getRange(2, 1, aba.getLastRow() - 1, 3).getDisplayValues().forEach(function (l, i) {
    const ano = String(l[0]).trim();
    if (!ano) return;
    indice[ano] = {
      linha: i + 2,
      publicado: String(l[1]).trim().toUpperCase() === "SIM",
      link: String(l[2]).trim(),
    };
  });
  return indice;
}

function anosPublicados_() {
  const indice = indiceDeAnos_();
  return Object.keys(indice).filter(function (ano) { return indice[ano].publicado; });
}

// Coloca o ano no painel. O /admin só chama depois de conferir que o link
// CSV da aba responde; aqui confirmamos que o ano existe no índice.
function ativarAno_(sessao, dados) {
  const ano = String(dados.ano || "").trim();
  abaDeBase_(ano);
  const item = indiceDeAnos_()[ano];
  if (!item) throw erro_("ano", "O ano " + ano + " não está em " + ABA_ANOS + ".");
  SpreadsheetApp.getActive().getSheetByName(ABA_ANOS).getRange(item.linha, 2).setValue("SIM");
  registrarHistorico_(sessao.operador, "Ano incluído no painel", { aba: ano, detalhe: item.link });
  return { ok: true, ano: ano };
}

function proximaLinhaLivre_(aba) {
  const valores = aba.getRange(1, 1, aba.getMaxRows(), 1).getDisplayValues();
  let ultima = 0;
  valores.forEach(function (l, i) { if (String(l[0]).trim()) ultima = i + 1; });
  return aba.getRange(ultima + 1, 1, 1, 3);
}

function cabecalhoDa_(aba) {
  return aba.getRange(1, 1, 1, aba.getLastColumn()).getDisplayValues()[0].map(normalizarColuna_);
}

function normalizarColuna_(nome) {
  return String(nome == null ? "" : nome).replace(/\s+/g, " ").trim();
}

// Datas lidas da planilha voltam como Date; gravamos como texto dd/mm/aaaa,
// igual ao CSV publicado e ao que o painel espera.
function textoDasDatas_(linhas) {
  const fuso = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  return linhas.map(function (l) {
    return l.map(function (v) {
      return v instanceof Date ? Utilities.formatDate(v, fuso, "dd/MM/yyyy") : v;
    });
  });
}

function reescreverAba_(aba, cabecalho, linhas) {
  if (aba.getLastRow() > 1) {
    aba.getRange(2, 1, aba.getLastRow() - 1, aba.getMaxColumns()).clearContent();
  }
  if (!linhas.length) return;
  // Formatos e valores em uma chamada cada: formatar coluna por coluna
  // custava uma ida ao servidor do Google por coluna (44 no total).
  const formatoDaLinha = cabecalho.map(function (coluna) {
    if (COLUNAS_TEXTO.indexOf(coluna) !== -1) return "@";
    if (/^(Valor|Total)\b/.test(coluna)) return "#,##0.00";
    return "General";
  });
  const faixa = aba.getRange(2, 1, linhas.length, cabecalho.length);
  faixa.setNumberFormats(linhas.map(function () { return formatoDaLinha; }));
  faixa.setValues(linhas);
  SpreadsheetApp.flush();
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
