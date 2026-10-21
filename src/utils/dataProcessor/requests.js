export const requestCache = new Map();

export const normalizeCsvUrls = (csvUrls) =>
  (Array.isArray(csvUrls) ? csvUrls : [csvUrls]).filter(Boolean);

export const getCsvUrlsKey = (csvUrls) =>
  csvUrls && !Array.isArray(csvUrls) && typeof csvUrls === "object"
    ? `indice:${csvUrls.indice}`
    : normalizeCsvUrls(csvUrls).join("|");
