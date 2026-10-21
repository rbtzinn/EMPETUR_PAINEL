// Fontes de dados do painel. Para migrar a planilha para outra conta,
// basta publicar as abas novamente e trocar os links abaixo.
// Passo a passo em docs/MIGRACAO_FONTES.md.

export const PLANILHA_PUBLICADA =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRbCY3xmn0T8KAH-c9jA7-HIUlHHTIEgo0TqjS3-y7mYSACBhpcwrOwief4MCzfG8001m-k6P4u4JyY/pub";

const abaCsv = (gid) => `${PLANILHA_PUBLICADA}?gid=${gid}&single=true&output=csv`;

// Aba ANOS_PUBLICADOS (colunas Ano, Publicado, Link CSV): é ela que diz ao
// painel quais anos ler. O /admin inclui o ano novo nela ao criar a aba.
export const ANOS_PUBLICADOS_URL = abaCsv("2001898461");

// Reserva, usada só se a aba ANOS_PUBLICADOS não puder ser lida.
// "ano" é o nome da aba. Quando um empenho aparece em duas bases, vale a primeira.
export const BASES = Object.freeze([
  { ano: "2025", url: abaCsv("317201990") },
  { ano: "2024", url: abaCsv("2040999458") },
  { ano: "2023", url: abaCsv("1046008747") },
  { ano: "2026", url: abaCsv("325255945") },
]);


// Fonte padrão do painel: índice de anos com reserva fixa.
export const FONTE_PADRAO = Object.freeze({
  indice: ANOS_PUBLICADOS_URL,
  reserva: BASES,
  prefixo: PLANILHA_PUBLICADA,
});

// Aba com a data da última atualização da base (coluna "Última Atualização").
export const UPDATE_DATE_URL = abaCsv("818807796");

// Planilha completa aberta ao cidadão no modal "Base Bruta".
export const RAW_BASE_URL =
  "https://docs.google.com/spreadsheets/d/1P94FuVBBiScKlty_slbSVOE5N6uO5g3bzD5giKMtT3I/view";

// Apps Script que grava as sugestões enviadas pelo formulário.
export const SUGGESTION_ENDPOINT_URL =
  "https://script.google.com/macros/s/AKfycbwM2iYw61mWk6G1K4fc06XD4GZuyMo6ahIHRnGN9pazyR_GBoZRR-jcFVgrCett-JFLEw/exec";

// App da Web (Apps Script da planilha, conta da AECI) usado pela área /admin.
// Configurado pela variável VITE_ADMIN_ENDPOINT_URL no deploy (ver docs/ADMIN.md).
// Sem ela, a página /admin avisa que não está configurada.
export const ADMIN_ENDPOINT_URL = import.meta.env?.VITE_ADMIN_ENDPOINT_URL || "";
