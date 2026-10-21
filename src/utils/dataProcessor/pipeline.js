import * as Extractors from "../extractors";
import { canonizarArtista } from "../artistUtils";
import {
  createProcessedRecord,
  createUniqueCommitmentKey,
  obterValoresFinanceiros,
  resolveCycleInfo,
  resolveMunicipio,
} from "./transformers";
import {
  ehApoioOuJudicial,
  ehServicoMeio,
  estaForaDePernambuco,
  hasAcceptedExpenseType,
  temCaraDeShow,
} from "./filters";

export const processDashboardRows = (rows = [], { sourceIndex = 0 } = {}) => {
  const chavesUnicas = new Set();

  return rows.reduce((acc, linha, index) => {
    // Sem número de empenho não há como rastrear o registro no e-Fisco. Na base
    // atual essas linhas são cópias de empenhos já numerados (contavam em dobro).
    if (!String(linha["Número do Empenho"] || "").trim()) return acc;

    const tipoDespesa = String(linha["Tipo de Despesa"] || "")
      .trim()
      .toUpperCase();
    const detalhamento = String(linha["Detalhamento da Despesa Gerencial"] || "");
    const obs = String(linha["Observação do Empenho"] || "");
    const obsLimpa = obs.trim().toUpperCase();

    if (!hasAcceptedExpenseType(tipoDespesa)) return acc;
    if (!temCaraDeShow(obsLimpa, detalhamento)) return acc;
    if (ehServicoMeio(obsLimpa)) return acc;
    if (ehApoioOuJudicial(obsLimpa)) return acc;
    if (estaForaDePernambuco(obsLimpa)) return acc;

    const financeiro = obterValoresFinanceiros(linha);
    if (!financeiro.liquidado) return acc;

    const artista = canonizarArtista(Extractors.extrairArtista(obs));
    const { municipio, municipioNormalizado } = resolveMunicipio(obs);
    const dataEvento = Extractors.extrairDataEvento(obs, linha["Data do Empenho"]);
    const nomeEvento = Extractors.extrairNomeEvento(obs, artista);

    if (!Extractors.municipioEhDePernambuco(municipio)) return acc;
    if (artista === "NÃO IDENTIFICADO" && !nomeEvento && dataEvento === "---") {
      return acc;
    }

    const { ciclo, cicloMacro } = resolveCycleInfo(detalhamento, obsLimpa, nomeEvento);
    const { numeroEmpenho, chaveUnica } = createUniqueCommitmentKey(
      linha,
      index,
      sourceIndex
    );

    if (chavesUnicas.has(chaveUnica)) return acc;
    chavesUnicas.add(chaveUnica);

    const novoModelo = Extractors.isNovoModelo(obs);
    const horario = novoModelo ? Extractors.extrairHorarioNovoModelo(obs) : "---";
    const duracao = novoModelo ? Extractors.extrairDuracaoNovoModelo(obs) : "---";

    acc.push(
      createProcessedRecord({
        linha,
        index,
        sourceIndex,
        artista,
        municipio,
        municipioNormalizado,
        ciclo,
        cicloMacro,
        dataEvento,
        financeiro,
        tipoDespesa,
        numeroEmpenho,
        isNovoModelo: novoModelo,
        horario,
        duracao,
      })
    );

    return acc;
  }, []);
};

// A mesma nota de empenho pode aparecer em mais de uma base (ex.: exercícios
// exportados com sobreposição). Mantém só a primeira ocorrência entre todas as bases.
export const dedupeAcrossSources = (records = []) => {
  const vistos = new Set();

  return records.filter((record) => {
    const chave = record.numeroEmpenho;
    if (!chave || chave === "N/A") return true;
    if (vistos.has(chave)) return false;
    vistos.add(chave);
    return true;
  });
};
