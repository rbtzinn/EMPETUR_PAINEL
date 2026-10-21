/**
 * Apps Script da planilha do Painel de Transparência da EMPETUR.
 *
 * Instalação (na planilha que fica no Drive compartilhado da EMPETUR):
 *   Extensões > Apps Script > cole este arquivo > Salvar > recarregue a planilha.
 * Aparece o menu "Painel EMPETUR" com as rotinas de atualização.
 *
 * Passo a passo completo em docs/MIGRACAO_FONTES.md.
 */

// Abas que recebem a exportação do e-Fisco (uma por base publicada).
const ABAS_BASES = ["Base 2023", "Base 2024", "Base 2025", "Base 2026"];
const ABA_ATUALIZACAO = "Atualização";
const ABA_SUGESTOES = "Sugestões";
// As sugestões têm nome e e-mail: ficam numa planilha SEPARADA e NÃO publicada.
// Cole aqui o ID dela (o trecho entre /d/ e /edit no link da planilha).
const ID_PLANILHA_SUGESTOES = "COLE_AQUI_O_ID_DA_PLANILHA_DE_SUGESTOES";
const COLUNA_DOCUMENTO = "CPF, CNPJ, IG ou UG/Gestão do Credor";

const LIMITE_NOME = 120;
const LIMITE_EMAIL = 160;
const LIMITE_SUGESTAO = 2000;
const MAX_SUGESTOES_POR_HORA = 60;

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Painel EMPETUR")
    .addItem("1. Mascarar CPFs das bases", "mascararCpfs")
    .addItem("2. Registrar atualização de hoje", "registrarAtualizacao")
    .addToUi();
}

/**
 * Mascara CPF de pessoa física no formato ***.456.789-** (padrão do Portal da
 * Transparência). CNPJ não é dado pessoal e fica completo. Rodar sempre depois
 * de colar uma exportação nova do e-Fisco.
 */
function mascararCpfs() {
  const planilha = SpreadsheetApp.getActive();
  let total = 0;

  ABAS_BASES.forEach((nomeAba) => {
    const aba = planilha.getSheetByName(nomeAba);
    if (!aba || aba.getLastRow() < 2) return;

    const cabecalho = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0];
    const indice = cabecalho.indexOf(COLUNA_DOCUMENTO);
    if (indice === -1) {
      throw new Error(`Aba "${nomeAba}" sem a coluna "${COLUNA_DOCUMENTO}".`);
    }

    const intervalo = aba.getRange(2, indice + 1, aba.getLastRow() - 1, 1);
    const valores = intervalo.getValues().map(([valor]) => {
      const digitos = String(valor).replace(/\D/g, "");
      if (digitos.length !== 11) return [valor];
      total += 1;
      return [`***.${digitos.substring(3, 6)}.${digitos.substring(6, 9)}-**`];
    });

    intervalo.setNumberFormat("@").setValues(valores);
  });

  SpreadsheetApp.getUi().alert(`${total} CPF(s) mascarado(s).`);
}

/**
 * Grava a data de hoje na aba "Atualização", que o painel lê para exibir
 * "Última Atualização". Mantém o histórico: cada atualização vira uma linha.
 */
function registrarAtualizacao() {
  const planilha = SpreadsheetApp.getActive();
  let aba = planilha.getSheetByName(ABA_ATUALIZACAO);
  if (!aba) {
    aba = planilha.insertSheet(ABA_ATUALIZACAO);
    aba.appendRow(["Data de Atualização", "Responsável"]);
  }

  const hoje = Utilities.formatDate(new Date(), "America/Recife", "dd/MM/yyyy");
  const responsavel = Session.getActiveUser().getEmail() || "não identificado";
  aba.appendRow([hoje, responsavel]);
  aba.getRange(aba.getLastRow(), 1).setNumberFormat("@").setValue(hoje);

  SpreadsheetApp.getUi().alert(`Atualização registrada: ${hoje}`);
}

/**
 * Recebe as sugestões do formulário do site.
 * Publicar em: Implantar > Nova implantação > App da Web
 *   Executar como: Eu (conta institucional)   Quem pode acessar: Qualquer pessoa
 */
function doPost(e) {
  try {
    const dados = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const sugestao = String(dados.sugestao || "").trim().slice(0, LIMITE_SUGESTAO);
    if (!sugestao) return resposta({ ok: false, erro: "vazia" });

    // Limite simples contra envio em massa.
    const cache = CacheService.getScriptCache();
    const chave = `sugestoes_${Utilities.formatDate(new Date(), "America/Recife", "yyyyMMddHH")}`;
    const contagem = Number(cache.get(chave) || 0);
    if (contagem >= MAX_SUGESTOES_POR_HORA) return resposta({ ok: false, erro: "limite" });
    cache.put(chave, String(contagem + 1), 3600);

    const planilha = SpreadsheetApp.openById(ID_PLANILHA_SUGESTOES);
    let aba = planilha.getSheetByName(ABA_SUGESTOES);
    if (!aba) {
      aba = planilha.insertSheet(ABA_SUGESTOES);
      aba.appendRow(["Recebido em", "Nome", "E-mail", "Sugestão"]);
    }

    // Prefixo "'" impede que o texto seja interpretado como fórmula.
    const seguro = (texto, limite) => `'${String(texto || "").trim().slice(0, limite)}`;
    aba.appendRow([
      new Date(),
      seguro(dados.nome, LIMITE_NOME),
      seguro(dados.email, LIMITE_EMAIL),
      seguro(sugestao, LIMITE_SUGESTAO),
    ]);

    return resposta({ ok: true });
  } catch (erro) {
    return resposta({ ok: false, erro: "formato" });
  }
}

function resposta(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(
    ContentService.MimeType.JSON
  );
}
