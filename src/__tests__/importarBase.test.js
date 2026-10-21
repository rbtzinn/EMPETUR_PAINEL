import { describe, expect, it } from "vitest";
import {
  analisarArquivo,
  mascararDocumento,
  montarPrevia,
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

describe("atualização por categoria", () => {
  const registro = (empenho, categoria, liquidado = "10.000,00") => ({
    ...linhaBase({ "Número do Empenho": empenho, "Total Liquidado": liquidado }),
    "Detalhamento da Despesa Gerencial": categoria,
  });

  it("identifica categorias, linhas sem categoria e de outro ano", () => {
    const a = analisarArquivo(
      [
        registro("2026NE1", "São João"),
        { ...registro("2026NE2", ""), "Data do Empenho": "05/02/2025" },
      ],
      "2026"
    );
    expect([...a.categorias.keys()]).toEqual(["São João"]);
    expect(a.semCategoria).toBe(1);
    expect(a.deOutroAno).toBe(1);
  });

  it("troca só a categoria do arquivo e descarta linhas lixo", () => {
    const atuais = [
      registro("2026NE1", "Carnaval"),
      registro("2026NE2", "São João"),
      registro("2026NE3", "São João"),
      registro("", ""),
    ];
    const novos = [registro("2026NE2", "São João", "12.000,00")];
    const p = montarPrevia(atuais, novos, ["São João"]);
    expect(p.removidas).toBe(2);
    expect(p.inseridas).toBe(1);
    expect(p.lixo).toBe(1);
    expect(p.anoDepois.linhas).toBe(2);
    expect(p.porCategoria[0]).toMatchObject({
      nome: "São João",
      antes: { linhas: 2 },
      depois: { linhas: 1, totalLiquidado: 12000 },
    });
  });
});
