import { describe, expect, it } from "vitest";
import {
  mascararDocumento,
  normalizarLinhas,
  paraRegistrosCsv,
  resumirParaPainel,
  validarCabecalho,
} from "../utils/admin/importarBase";
import { linhaBase } from "./fixtures";

describe("mascararDocumento", () => {
  it("mascara CPF", () => {
    expect(mascararDocumento("123.456.789-01")).toBe("***.456.789-**");
    expect(mascararDocumento("12345678901")).toBe("***.456.789-**");
  });

  it("mantém CNPJ e CPF já mascarado", () => {
    expect(mascararDocumento("12.345.678/0001-90")).toBe("12.345.678/0001-90");
    expect(mascararDocumento("***.456.789-**")).toBe("***.456.789-**");
  });
});

describe("normalizarLinhas", () => {
  const cabecalho = ["Número do Empenho", "Data do Empenho", "Total Liquidado", "CPF, CNPJ, IG ou UG/Gestão do Credor"];

  it("converte data, valor e documento para o formato gravado", () => {
    const [linha] = normalizarLinhas(cabecalho, [
      [" 2026NE000001 ", new Date(Date.UTC(2026, 0, 5)), "25.000,00", "123.456.789-01"],
    ]);
    expect(linha).toEqual(["2026NE000001", "05/01/2026", 25000, "***.456.789-**"]);
  });

  it("descarta linhas vazias", () => {
    expect(normalizarLinhas(cabecalho, [["", "", "", ""], []])).toHaveLength(0);
  });
});

describe("validarCabecalho", () => {
  it("aponta colunas ausentes em relação à aba", () => {
    const r = validarCabecalho(["Número do Empenho"], ["Número do Empenho", "Total Liquidado"]);
    expect(r.ok).toBe(false);
    expect(r.faltando).toEqual(["Total Liquidado"]);
  });

  it("ignora espaços extras nos nomes", () => {
    const atual = Object.keys(linhaBase());
    const recebido = atual.map((c) => ` ${c}  `.replace("de", "de "));
    expect(validarCabecalho(recebido, atual).ok).toBe(true);
  });
});

describe("prévia com o filtro do painel", () => {
  it("conta a apresentação e o total liquidado", () => {
    const base = linhaBase();
    const cabecalho = Object.keys(base);
    const linhas = normalizarLinhas(cabecalho, [Object.values(base)]);
    const resumo = resumirParaPainel(paraRegistrosCsv(cabecalho, linhas));
    expect(resumo.apresentacoes).toBe(1);
    expect(resumo.totalLiquidado).toBe(50000);
  });
});
