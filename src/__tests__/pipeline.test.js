import { describe, expect, it } from "vitest";
import { extrairValor } from "../utils/stringUtils";
import { obterValoresFinanceiros } from "../utils/dataProcessor/transformers";
import { dedupeAcrossSources, processDashboardRows } from "../utils/dataProcessor/pipeline";
import { linhaBase } from "./fixtures";

const naoLiquidado = { "Total Liquidado": "0,00", "Total Pago": "0,00" };
const anulado = {
  "Valor Total Anulado": "50.000,00",
  "Valor Empenhado Atual": "0,00",
  ...naoLiquidado,
};

describe("extrairValor", () => {
  it("converte formato brasileiro", () => {
    expect(extrairValor("1.234,56")).toBe(1234.56);
    expect(extrairValor("R$ 25.000,00")).toBe(25000);
  });

  it("preserva sinal negativo", () => {
    expect(extrairValor("-1.000,00")).toBe(-1000);
    expect(extrairValor("(1.000,00)")).toBe(-1000);
  });

  it("trata vazio como zero", () => {
    expect(extrairValor("")).toBe(0);
    expect(extrairValor(undefined)).toBe(0);
  });
});

describe("obterValoresFinanceiros", () => {
  it("usa o liquidado como valor oficial", () => {
    const f = obterValoresFinanceiros(linhaBase({ "Total Liquidado": "30.000,00" }));
    expect(f.valor).toBe(30000);
    expect(f.liquidado).toBe(true);
  });

  it("não usa o empenhado quando nada foi liquidado", () => {
    const f = obterValoresFinanceiros(linhaBase(naoLiquidado));
    expect(f.valor).toBe(0);
    expect(f.liquidado).toBe(false);
  });
});

describe("processDashboardRows", () => {
  it("processa uma apresentação válida", () => {
    const [registro] = processDashboardRows([linhaBase()]);
    expect(registro).toBeDefined();
    expect(registro.numeroEmpenho).toBe("2026NE000001");
    expect(registro.valor).toBe(50000);
  });

  it("descarta empenho ainda não liquidado (fica só na Base Bruta)", () => {
    expect(processDashboardRows([linhaBase(naoLiquidado)])).toHaveLength(0);
  });

  it("descarta empenho totalmente anulado", () => {
    expect(processDashboardRows([linhaBase(anulado)])).toHaveLength(0);
  });

  it("descarta serviço-meio (ex.: locação)", () => {
    const registros = processDashboardRows([
      linhaBase({ "Observação do Empenho": "LOCAÇÃO DE GERADOR PARA O CARNAVAL DE OLINDA" }),
    ]);
    expect(registros).toHaveLength(0);
  });

  it("descarta linha sem número de empenho", () => {
    expect(processDashboardRows([linhaBase({ "Número do Empenho": "" })])).toHaveLength(0);
  });

  it.each([
    "APOIO AO PROJETO COPA PERNAMBUCO DE HIPISMO, NO DIA 21/03/2025, NO MUNICÍPIO DE RECIFE/PE TF 005/2025",
    "DEPÓSITO JUDICIAL REFERENTE AO PROCESSO Nº 0004589-67.2025, RELATIVO À APRESENTAÇÃO ARTÍSTICA NA CIDADE DE FLORESTA/PE",
    "CUSTAS JUDICIAIS REFERENTES AO PROCESSO Nº 0016540-58.2025, ENTRE VF SHOWS PRODUÇÕES LTDA E EMPETUR",
  ])("descarta repasse que não é apresentação: %s", (obs) => {
    expect(processDashboardRows([linhaBase({ "Observação do Empenho": obs })])).toHaveLength(0);
  });

  it.each([
    "APRESENTAÇÃO ARTÍSTICA DE MAESTRO SPOK, NO EVENTO AÇÃO PROMOCIONAL SÃO JOÃO DE PERNAMBUCO, NA CIDADE DE SÃO PAULO/SP, NO DIA 19/09/2024",
    "APRESENTAÇÃO ARTÍSTICA DE BALÉ CULTURAL DE PERNAMBUCO, NA CIDADE DE LISBOA/PORTUGAL, NO DIA 05/09/2024",
    "APRESENTAÇÃO ARTÍSTICA DE JOÃO GOMES, NA CIDADE DE FORTALEZA/CE, DIA 04.06.2026",
  ])("descarta apresentação fora de Pernambuco: %s", (obs) => {
    expect(processDashboardRows([linhaBase({ "Observação do Empenho": obs })])).toHaveLength(0);
  });

  it("mantém show em PE cujo evento cita outro país", () => {
    const registros = processDashboardRows([
      linhaBase({
        "Observação do Empenho":
          "APRESENTAÇÃO ARTÍSTICA DE GUSTAVO TRAVASSOS, NO DIA DE PORTUGAL, DE CAMÕES E DAS COMUNIDADES PORTUGUESAS, NA CIDADE DE RECIFE/PE, NO DIA 10/06/2024",
      }),
    ]);
    expect(registros).toHaveLength(1);
  });

  it("reconhece município com preposição colada (DERECIFE)", () => {
    const [registro] = processDashboardRows([
      linhaBase({
        "Observação do Empenho":
          "APRESENTAÇÃO ARTÍSTICA DE CARLINHOS BALA, NA BLOCO CABEÇA DE TOURO, NA CIDADE DERECIFE/PE, NO DIA 07/02/2026",
      }),
    ]);
    expect(registro?.municipio).toBe("RECIFE");
  });

  it("completa ano digitado incompleto com o ano do empenho", () => {
    const [registro] = processDashboardRows([
      linhaBase({
        "Data do Empenho": "29/01/2026",
        "Observação do Empenho":
          "APRESENTAÇÃO ARTÍSTICA DE LUIZA KETILYN NA FESTA DE SÃO SEBASTIÃO NA CIDADE DE JOÃO ALFREDO/PE NO DIA 31/01/202 - PROCESSO 0138.2026",
      }),
    ]);
    expect(registro?.dataEvento).toBe("31/01/2026");
  });

  it("gera ids distintos para bases diferentes", () => {
    const [a] = processDashboardRows([linhaBase()], { sourceIndex: 0 });
    const [b] = processDashboardRows([linhaBase()], { sourceIndex: 1 });
    expect(a.id).not.toBe(b.id);
  });
});

describe("dedupeAcrossSources", () => {
  it("conta cada empenho uma vez entre bases", () => {
    const a = processDashboardRows([linhaBase()], { sourceIndex: 0 });
    const b = processDashboardRows([linhaBase()], { sourceIndex: 1 });
    expect(dedupeAcrossSources([...a, ...b])).toHaveLength(1);
  });

  it("não junta registros sem número de empenho", () => {
    const registros = [
      { numeroEmpenho: "N/A", id: "1" },
      { numeroEmpenho: "N/A", id: "2" },
    ];
    expect(dedupeAcrossSources(registros)).toHaveLength(2);
  });
});
