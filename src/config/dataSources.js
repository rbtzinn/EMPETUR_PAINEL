// Fontes de dados do painel. Para migrar a planilha para outra conta,
// basta publicar as abas novamente e trocar os links abaixo.
// Passo a passo em docs/MIGRACAO_FONTES.md.

const PLANILHA_PUBLICADA =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbCY3xmn0T8KAH-c9jA7-HIUlHHTIEgo0TqjS3-y7mYSACBhpcwrOwief4MCzfG8001m-k6P4u4JyY/pub";

const abaCsv = (gid) => `${PLANILHA_PUBLICADA}?gid=${gid}&single=true&output=csv`;

// Uma aba por base exportada do e-Fisco.
export const CSV_URLS = Object.freeze([
  abaCsv("317201990"),
  abaCsv("2040999458"),
  abaCsv("1046008747"),
  abaCsv("325255945"),
]);

// Aba com a data da última atualização da base (coluna "Data de Atualização").
export const UPDATE_DATE_URL = abaCsv("818807796");

// Planilha completa aberta ao cidadão no modal "Base Bruta".
export const RAW_BASE_URL =
  "https://docs.google.com/spreadsheets/d/1P94FuVBBiScKlty_slbSVOE5N6uO5g3bzD5giKMtT3I/view";

// Apps Script que grava as sugestões enviadas pelo formulário.
export const SUGGESTION_ENDPOINT_URL =
  "https://script.google.com/macros/s/AKfycbwM2iYw61mWk6G1K4fc06XD4GZuyMo6ahIHRnGN9pazyR_GBoZRR-jcFVgrCett-JFLEw/exec";
