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
const nomeDaFonte = (sourceIndex) =>
  sourceIndex < 0 ? "Índice de anos" : `Base ${sourceIndex + 1}`;

const fetchCsvRows = async (url, sourceIndex, colunas = COLUNAS_OBRIGATORIAS) => {
  const nome = nomeDaFonte(sourceIndex);
  const response = await fetch(url);
  if (!response.ok) {
    throw new DataLoadError(`${nome}: HTTP ${response.status}`);
  }

  const text = await response.text();
  if (/^\s*</.test(text)) {
    throw new DataLoadError(`${nome}: resposta não é CSV`);
  }

  const { data, meta } = await parseCsv(text);
  const campos = (meta?.fields || []).map((campo) => campo.trim());
  const faltando = colunas.filter((coluna) => !campos.includes(coluna));
  if (faltando.length > 0) {
    throw new DataLoadError(`${nome}: colunas ausentes (${faltando.join(", ")})`);
  }

  return data;
};

export const fetchWithRetry = async (url, sourceIndex, colunas) => {
  let ultimoErro;
  for (let tentativa = 0; tentativa < TENTATIVAS; tentativa += 1) {
    try {
      return await fetchCsvRows(url, sourceIndex, colunas);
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

const LINK_DE_ABA = /[?&]gid=\d+/;

// Lê o índice de anos (aba ANOS_PUBLICADOS) e devolve [{ ano, url }] dos anos
// com "Publicado" = SIM. Só aceita links da própria planilha publicada.
// Se o índice não puder ser lido, usa a lista de reserva.
export const resolverBases = async (fonte) => {
  if (Array.isArray(fonte) || typeof fonte === "string") {
    return normalizeCsvUrls(fonte).map((url) => ({ ano: null, url }));
  }

  const { indice, reserva = [], prefixo = "" } = fonte || {};
  if (!indice) return reserva;

  try {
    const rows = await fetchWithRetry(indice, -1, ["Ano", "Link CSV"]);
    const bases = rows
      .map((row) => {
        const linha = Object.fromEntries(
          Object.entries(row).map(([chave, valor]) => [chave.trim(), String(valor ?? "").trim()])
        );
        return { ano: linha["Ano"], publicado: linha["Publicado"], url: linha["Link CSV"] };
      })
      .filter(
        (base) =>
          /^\d{4}$/.test(base.ano) &&
          base.publicado.toUpperCase() === "SIM" &&
          LINK_DE_ABA.test(base.url) &&
          (!prefixo || base.url.startsWith(prefixo))
      )
      .map(({ ano, url }) => ({
        ano,
        url,
        // Anos da lista fixa são obrigatórios; um ano novo do índice que
        // falhar (ex.: aba ainda não publicada) é ignorado em vez de
        // derrubar o painel.
        obrigatorio: reserva.some((r) => String(r.ano) === String(ano)),
      }));
    if (bases.length > 0) return bases;
  } catch (error) {
    console.warn("Índice de anos indisponível; usando a lista de reserva.", error);
  }
  return reserva;
};

// Carrega todas as bases. Se qualquer uma falhar, rejeita: é preferível
// mostrar um aviso de indisponibilidade a publicar totais incompletos.
export const loadDashboardData = async (fonte) => {
  const bases = await resolverBases(fonte);
  if (bases.length === 0) return [];

  const resultados = await Promise.allSettled(
    bases.map((base, sourceIndex) => fetchAndProcessData(base.url, sourceIndex))
  );

  const registros = [];
  resultados.forEach((resultado, i) => {
    if (resultado.status === "fulfilled") {
      registros.push(...resultado.value);
      return;
    }
    if (bases[i].obrigatorio !== false) throw resultado.reason;
    console.warn(`Ano ${bases[i].ano} ignorado: base indisponível.`, resultado.reason);
  });

  return dedupeAcrossSources(registros.filter(Boolean));
};
