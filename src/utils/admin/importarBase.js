import Papa from "papaparse";
import { dedupeAcrossSources, processDashboardRows } from "../dataProcessor/pipeline";
import { isDisplayableCulturalRow } from "../dashboardFilters";
import { extrairValor } from "../stringUtils";

// Leitura e conferência de uma exportação do e-Fisco antes de gravá-la na
// planilha pela área /admin. Tudo aqui roda no navegador de quem atualiza.

export const COLUNA_EMPENHO = "Número do Empenho";
export const COLUNA_DOCUMENTO = "CPF, CNPJ, IG ou UG/Gestão do Credor";
const COLUNAS_OBRIGATORIAS = [
  COLUNA_EMPENHO,
  "Observação do Empenho",
  "Data do Empenho",
  "Tipo de Despesa",
  "Total Liquidado",
];

// Colunas gravadas como texto puro, para o CSV publicado sair igual ao e-Fisco.
const COLUNAS_TEXTO = new Set([
  COLUNA_EMPENHO,
  "Nro. do Empenho a Reforçar",
  COLUNA_DOCUMENTO,
  "Data do Empenho",
]);

export const normalizarNomeColuna = (nome) => String(nome ?? "").replace(/\s+/g, " ").trim();

export const ehColunaMonetaria = (nome) => /^(Valor|Total)\b/.test(normalizarNomeColuna(nome));

const doisDigitos = (n) => String(n).padStart(2, "0");

export const formatarDataBR = (data) =>
  `${doisDigitos(data.getUTCDate())}/${doisDigitos(data.getUTCMonth() + 1)}/${data.getUTCFullYear()}`;

// CPF (11 dígitos) vira ***.456.789-**, padrão do Portal da Transparência.
// CNPJ e demais documentos ficam como estão.
export const mascararDocumento = (valor) => {
  const texto = String(valor ?? "").trim();
  const digitos = texto.replace(/\D/g, "");
  if (digitos.length !== 11 || /\*/.test(texto)) return texto;
  return `***.${digitos.substring(3, 6)}.${digitos.substring(6, 9)}-**`;
};

// exceljs devolve objetos para fórmulas, links e texto formatado.
const valorDaCelulaExcel = (valor) => {
  if (valor == null) return "";
  if (valor instanceof Date) return valor;
  if (typeof valor === "object") {
    if ("result" in valor) return valorDaCelulaExcel(valor.result);
    if (Array.isArray(valor.richText)) return valor.richText.map((p) => p.text).join("");
    if ("text" in valor) return String(valor.text);
    return "";
  }
  return valor;
};

// Lê uma aba do exceljs; devolve null se ela não tiver o cabeçalho do e-Fisco.
export const lerAbaExcel = (worksheet) => {
  const linhas = [];
  worksheet.eachRow({ includeEmpty: false }, (row) => {
    const valores = [];
    for (let col = 1; col <= worksheet.columnCount; col += 1) {
      valores.push(valorDaCelulaExcel(row.getCell(col).value));
    }
    linhas.push(valores);
  });

  const indiceCabecalho = linhas.findIndex((linha) =>
    linha.some((v) => normalizarNomeColuna(v) === COLUNA_EMPENHO)
  );
  if (indiceCabecalho === -1) return null;
  return {
    cabecalho: linhas[indiceCabecalho].map(normalizarNomeColuna),
    linhas: linhas.slice(indiceCabecalho + 1),
    aba: worksheet.name,
  };
};

const lerXlsx = async (arquivo) => {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await arquivo.arrayBuffer());

  // Usa a primeira aba que tenha a coluna "Número do Empenho" no cabeçalho.
  for (const worksheet of workbook.worksheets) {
    const lida = lerAbaExcel(worksheet);
    if (lida) return lida;
  }

  throw new Error(`Nenhuma aba do arquivo tem a coluna "${COLUNA_EMPENHO}".`);
};

const lerCsv = async (arquivo) => {
  const texto = await arquivo.text();
  const { data } = Papa.parse(texto, { skipEmptyLines: true });
  const indiceCabecalho = data.findIndex((linha) =>
    linha.some((v) => normalizarNomeColuna(v) === COLUNA_EMPENHO)
  );
  if (indiceCabecalho === -1) {
    throw new Error(`O arquivo não tem a coluna "${COLUNA_EMPENHO}".`);
  }
  return {
    cabecalho: data[indiceCabecalho].map(normalizarNomeColuna),
    linhas: data.slice(indiceCabecalho + 1),
    aba: null,
  };
};

export const lerArquivoExportacao = (arquivo) => {
  const nome = String(arquivo?.name || "").toLowerCase();
  if (nome.endsWith(".xlsx")) return lerXlsx(arquivo);
  if (nome.endsWith(".csv")) return lerCsv(arquivo);
  throw new Error("Envie a exportação do e-Fisco em .xlsx ou .csv.");
};

// Converte cada célula para o tipo que será gravado na planilha:
// valores monetários como número, datas e documentos como texto.
const celulaVazia = (v) => v == null || (typeof v === "string" && v.trim() === "");

export const normalizarLinhas = (cabecalho, linhas) =>
  linhas
    .filter((linha) => linha.some((v) => !celulaVazia(v)))
    .map((linha) =>
      cabecalho.map((coluna, i) => {
        let valor = linha[i] ?? "";
        if (valor instanceof Date) valor = formatarDataBR(valor);

        if (coluna === COLUNA_DOCUMENTO) return mascararDocumento(valor);
        if (ehColunaMonetaria(coluna)) {
          return typeof valor === "number" ? valor : extrairValor(String(valor));
        }
        if (COLUNAS_TEXTO.has(coluna)) return String(valor).trim();
        return typeof valor === "string" ? valor.trim() : valor;
      })
    );

export const validarCabecalho = (cabecalho, cabecalhoAtual = []) => {
  const recebido = new Set(cabecalho.map(normalizarNomeColuna));
  const esperado = (cabecalhoAtual.length ? cabecalhoAtual : COLUNAS_OBRIGATORIAS).map(
    normalizarNomeColuna
  );
  const faltando = esperado.filter((c) => !recebido.has(c));
  const extras = cabecalhoAtual.length
    ? [...recebido].filter((c) => c && !esperado.includes(c))
    : [];
  const obrigatoriasFaltando = COLUNAS_OBRIGATORIAS.filter((c) => !recebido.has(c));
  return { faltando, extras, ok: faltando.length === 0 && obrigatoriasFaltando.length === 0 };
};

const formatarMoedaCsv = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Monta objetos no mesmo formato do CSV publicado, para a prévia usar
// exatamente o mesmo filtro do painel.
export const paraRegistrosCsv = (cabecalho, linhas) =>
  linhas.map((linha) =>
    Object.fromEntries(
      cabecalho.map((coluna, i) => [
        coluna,
        ehColunaMonetaria(coluna) ? formatarMoedaCsv(linha[i]) : String(linha[i] ?? ""),
      ])
    )
  );

export const resumirParaPainel = (registrosCsv) => {
  const exibidos = dedupeAcrossSources(processDashboardRows(registrosCsv)).filter(
    isDisplayableCulturalRow
  );
  return {
    linhas: registrosCsv.length,
    semEmpenho: registrosCsv.filter((r) => !String(r[COLUNA_EMPENHO] || "").trim()).length,
    cpfsMascarados: registrosCsv.filter((r) => /^\*\*\*\./.test(r[COLUNA_DOCUMENTO] || "")).length,
    apresentacoes: exibidos.length,
    totalLiquidado: exibidos.reduce((soma, r) => soma + r.valorLiquidado, 0),
  };
};
