import * as Utils from "../stringUtils";
import * as Extractors from "../extractors";
import { canonizarMunicipio, normalizarMunicipio } from "../pernambucoUtils";

// Valor oficial do painel = Total Liquidado (serviço atestado). Só empenhos
// liquidados entram no painel; anulados e ainda não liquidados ficam apenas na
// Base Bruta.
export const obterValoresFinanceiros = (linha) => {
  const valorLiquidado = Math.max(0, Utils.extrairValor(linha["Total Liquidado"]));
  const valorPago = Math.max(0, Utils.extrairValor(linha["Total Pago"]));

  return {
    valor: valorLiquidado,
    valorLiquidado,
    valorPago,
    liquidado: valorLiquidado > 0,
  };
};

export const resolveMunicipio = (obs = "") => {
  const municipioExtraido = Extractors.extrairMunicipio(obs);
  const municipio = canonizarMunicipio(municipioExtraido);

  return {
    municipio,
    municipioNormalizado: normalizarMunicipio(municipio),
  };
};

export const resolveCycleInfo = (detalhamento = "", obsLimpa = "", nomeEvento = null) => {
  let ciclo = detalhamento || "Outros";
  let cicloMacro = ciclo;

  if (
    obsLimpa.includes("PERNAMBUCO MEU PAÍS") ||
    obsLimpa.includes("PERNAMBUCO MEU PAIS")
  ) {
    ciclo = "Festival Pernambuco Meu País";
    cicloMacro = "Festival Pernambuco Meu País";
  } else if (
    ciclo.toUpperCase().includes("APOIO A EVENTOS CULTURAIS") ||
    ciclo === "Outros"
  ) {
    cicloMacro = "Apoio a Eventos Culturais";
    ciclo = nomeEvento || "Apoio a Eventos Culturais";
  }

  return { ciclo, cicloMacro };
};

export const createUniqueCommitmentKey = (linha, index, sourceIndex = 0) => {
  const numeroEmpenho = String(linha["Número do Empenho"] || "").trim();

  return {
    numeroEmpenho,
    chaveUnica: numeroEmpenho || `sem-empenho-${sourceIndex}-${index}`,
  };
};

export const createProcessedRecord = ({
  linha,
  index,
  sourceIndex = 0,
  artista,
  municipio,
  municipioNormalizado,
  ciclo,
  cicloMacro,
  dataEvento,
  financeiro,
  tipoDespesa,
  numeroEmpenho,
  isNovoModelo,
  horario,
  duracao,
}) => ({
  id: `${sourceIndex}-${numeroEmpenho || "emp"}-${index}`,
  numeroEmpenho: numeroEmpenho || "N/A",
  artista,
  municipio,
  municipioNormalizado,
  ciclo,
  cicloMacro,
  dataEvento,
  dataEmpenho: linha["Data do Empenho"] || "---",
  ano: Utils.extrairAno(linha["Data do Empenho"]),
  valor: financeiro.valor,
  valorLiquidado: financeiro.valorLiquidado,
  valorPago: financeiro.valorPago,
  tipoDespesa,
  documentoCredor: linha["CPF, CNPJ, IG ou UG/Gestão do Credor"] || "N/A",
  nomeCredor: linha["Nome ou Razão Social do Credor"] || "NÃO IDENTIFICADO",
  isNovoModelo,
  horario,
  duracao,
});
