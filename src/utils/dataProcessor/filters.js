import { TERMOS_SERVICO_MEIO, TIPOS_DESPESA_ACEITOS } from "./constants";

export const hasAcceptedExpenseType = (tipoDespesa = "") =>
  TIPOS_DESPESA_ACEITOS.has(String(tipoDespesa || "").trim().toUpperCase());

export const temCaraDeShow = (obs = "", detalhamento = "") => {
  const texto = `${obs} ${detalhamento}`.toUpperCase();

  return (
    /APRE(?:S|SE|SENTA|SENTAÇÃO|SENTACAO)|ART[IÍ]STIC|SHOW|CACH[ÊE]|BANDA|CANTOR(?:A)?|ORQUESTRA|TRIO|GRUPO|DJ\b|DANÇA|DANCA|CIA\b|CIA\.|BLOCO/.test(
      texto
    ) ||
    /CARNAVAL|S[ÃA]O JO[ÃA]O|NATAL|RÉVEILLON|REVEILLON|PERNAMBUCO MEU PA[IÍ]S|APOIO A EVENTOS CULTURAIS/.test(
      String(detalhamento || "").toUpperCase()
    )
  );
};

// Repasses que não são apresentação artística: apoio a projeto via termo de
// fomento (TF), convênios de apoio a eventos e pagamentos/custas judiciais.
// Continuam disponíveis na Base Bruta.
export const ehApoioOuJudicial = (obs = "") =>
  /APOIO AO PROJETO|APOIO DO GOVERNO|TERMO DE FOMENTO|\bTF\s*[-–]?\s*\d|DEP[ÓO]SITO JUDICIAL|CUSTAS|PROCESSO JUDICIAL|REGULARIZA[ÇC][ÃA]O CONT[ÁA]BIL|EXECU[ÇC][ÃA]O DE T[ÍI]TULO/.test(
    String(obs || "").toUpperCase()
  );

const UFS_FORA_DE_PE =
  "AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO";

// Apresentação realizada fora de Pernambuco (outro estado ou exterior), ex.:
// "NA CIDADE DE SÃO PAULO/SP", "LISBOA/PORTUGAL", "MADRI/ESPANHA".
export const estaForaDePernambuco = (obs = "") => {
  const texto = String(obs || "").toUpperCase();
  if (new RegExp(`[A-ZÀ-Ú]\\s*/\\s*(?:${UFS_FORA_DE_PE}|PT|ESP)\\b`).test(texto)) {
    return true;
  }

  // Nome de país/cidade sozinho não basta: "DIA DE PORTUGAL ... RECIFE/PE"
  // é show em Pernambuco.
  if (/\/\s*PE\b/.test(texto)) return false;
  return /\b(?:PORTUGAL|ESPANHA)\b|CIDADE DE (?:S[ÃA]O PAULO|RIO DE JANEIRO|BRAS[IÍ]LIA|LISBOA|MADRI|MADRID|AVEIRO)\b/.test(
    texto
  );
};

export const ehServicoMeio = (obs = "") => {
  const texto = String(obs || "").toUpperCase();
  const temTermoMeio = TERMOS_SERVICO_MEIO.some((termo) => texto.includes(termo));
  const temSinalArtistico =
    /APRESENTA|ART[IÍ]STIC|SHOW|CACH[ÊE]|BANDA|CANTOR|ORQUESTRA|TRIO|DJ\b/.test(
      texto
    );

  return temTermoMeio && !temSinalArtistico;
};
