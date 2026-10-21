import Papa from "papaparse";
import { dedupeAcrossSources, processDashboardRows } from "./dataProcessor/pipeline";
import {
  getCsvUrlsKey,
  normalizeCsvUrls,
  requestCache,
} from "./dataProcessor/requests";

export { getCsvUrlsKey, normalizeCsvUrls } from "./dataProcessor/requests";

const COLUNAS_OBRIGATORIAS = ["Número do Empenho", "Observação do Empenho"];
const TENTATIVAS = 2;

export class DataLoadError extends Error {
  constructor(message, { cause } = {}) {
    super(message);
    this.name = "DataLoadError";
    this.cause = cause;
  }
}

const parseCsv = (csv) =>
  new Promise((resolve, reject) => {
    Papa.parse(csv, {
      header: true,
      skipEmptyLines: true,
      complete: resolve,
      error: reject,
    });
  });

// Baixa e valida uma base. Rejeita respostas de erro, páginas HTML (ex.: login
// ou "arquivo não encontrado" do Google) e CSVs sem as colunas esperadas, para
// que o painel nunca exiba números parciais como se fossem completos.
const fetchCsvRows = async (url, sourceIndex) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new DataLoadError(`Base ${sourceIndex + 1}: HTTP ${response.status}`);
  }

  const text = await response.text();
  if (/^\s*</.test(text)) {
    throw new DataLoadError(`Base ${sourceIndex + 1}: resposta não é CSV`);
  }

  const { data, meta } = await parseCsv(text);
  const campos = meta?.fields || [];
  const faltando = COLUNAS_OBRIGATORIAS.filter((coluna) => !campos.includes(coluna));
  if (faltando.length > 0) {
    throw new DataLoadError(
      `Base ${sourceIndex + 1}: colunas ausentes (${faltando.join(", ")})`
    );
  }

  return data;
};

const fetchWithRetry = async (url, sourceIndex) => {
  let ultimoErro;
  for (let tentativa = 0; tentativa < TENTATIVAS; tentativa += 1) {
    try {
      return await fetchCsvRows(url, sourceIndex);
    } catch (error) {
      ultimoErro = error;
    }
  }
  throw ultimoErro;
};

export const fetchAndProcessData = async (url, sourceIndex = 0) => {
  const cacheKey = `${sourceIndex}|${url}`;
  if (!requestCache.has(cacheKey)) {
    const request = fetchWithRetry(url, sourceIndex)
      .then((rows) => processDashboardRows(rows, { sourceIndex }))
      .catch((error) => {
        requestCache.delete(cacheKey);
        throw error;
      });

    requestCache.set(cacheKey, request);
  }

  return requestCache.get(cacheKey);
};

// Carrega todas as bases. Se qualquer uma falhar, rejeita: é preferível
// mostrar um aviso de indisponibilidade a publicar totais incompletos.
export const loadDashboardData = async (csvUrls) => {
  const urls = normalizeCsvUrls(csvUrls);
  if (urls.length === 0) return [];

  const results = await Promise.all(
    urls.map((url, sourceIndex) => fetchAndProcessData(url, sourceIndex))
  );

  return dedupeAcrossSources(results.flat().filter(Boolean));
};
