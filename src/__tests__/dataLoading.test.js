import { afterEach, describe, expect, it, vi } from "vitest";
import { loadDashboardData } from "../utils/DataProcessor";
import { requestCache } from "../utils/dataProcessor/requests";
import { getDashboardLastUpdateDate } from "../utils/dashboardUpdateDate";
import { linhaBase } from "./fixtures";

const toCsv = (rows) => {
  const headers = Object.keys(rows[0]);
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return [
    headers.map(esc).join(","),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(",")),
  ].join("\n");
};

const mockFetch = (responses) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url) => {
      const r = responses[url];
      return { ok: r.status === 200, status: r.status, text: async () => r.body };
    })
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
  requestCache.clear();
});

describe("loadDashboardData", () => {
  it("junta as bases e remove empenho repetido entre elas", async () => {
    const csv = toCsv([linhaBase()]);
    mockFetch({ a: { status: 200, body: csv }, b: { status: 200, body: csv } });
    await expect(loadDashboardData(["a", "b"])).resolves.toHaveLength(1);
  });

  it("falha se uma base responder com erro HTTP", async () => {
    mockFetch({
      a: { status: 200, body: toCsv([linhaBase()]) },
      b: { status: 500, body: "" },
    });
    await expect(loadDashboardData(["a", "b"])).rejects.toThrow(/Base 2/);
  });

  it("falha se o Google devolver página HTML em vez de CSV", async () => {
    mockFetch({ a: { status: 200, body: "<!DOCTYPE html><html>login</html>" } });
    await expect(loadDashboardData(["a"])).rejects.toThrow(/não é CSV/);
  });

  it("falha se faltar coluna obrigatória", async () => {
    mockFetch({ a: { status: 200, body: "Coluna A,Coluna B\n1,2" } });
    await expect(loadDashboardData(["a"])).rejects.toThrow(/colunas ausentes/);
  });

  it("tenta de novo antes de desistir", async () => {
    const csv = toCsv([linhaBase()]);
    let chamadas = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        chamadas += 1;
        if (chamadas === 1) throw new TypeError("rede");
        return { ok: true, status: 200, text: async () => csv };
      })
    );
    await expect(loadDashboardData(["a"])).resolves.toHaveLength(1);
    expect(chamadas).toBe(2);
  });
});

describe("getDashboardLastUpdateDate", () => {
  it("não inventa data quando a fonte não informa", () => {
    expect(getDashboardLastUpdateDate([{ dataEmpenho: "05/02/2026" }])).toBe("---");
  });

  it("usa a data de atualização informada na base", () => {
    expect(
      getDashboardLastUpdateDate([{ "Data de Atualização": "07/05/2026" }])
    ).toBe("07/05/2026");
  });
});

describe("índice de anos (ANOS_PUBLICADOS)", () => {
  const indice = (linhas) =>
    ["Ano ,Publicado ,Link CSV", ...linhas.map(([ano, pub, url]) => `${ano},${pub},${url}`)].join("\n");
  const fonte = {
    indice: "idx",
    prefixo: "https://p/",
    reserva: [{ ano: "2026", url: "https://p/?gid=1" }],
  };

  it("ignora ano novo cuja aba não responde, sem derrubar o painel", async () => {
    mockFetch({
      idx: { status: 200, body: indice([["2026", "SIM", "https://p/?gid=1"], ["2027", "SIM", "https://p/?gid=2"]]) },
      "https://p/?gid=1": { status: 200, body: toCsv([linhaBase()]) },
      "https://p/?gid=2": { status: 400, body: "<html>erro</html>" },
    });
    await expect(loadDashboardData(fonte)).resolves.toHaveLength(1);
  });

  it("continua falhando se um ano obrigatório não responde", async () => {
    mockFetch({
      idx: { status: 200, body: indice([["2026", "SIM", "https://p/?gid=1"]]) },
      "https://p/?gid=1": { status: 500, body: "" },
    });
    await expect(loadDashboardData(fonte)).rejects.toThrow(/HTTP 500/);
  });

  it("ignora anos marcados como NÃO e links de fora da planilha", async () => {
    mockFetch({
      idx: {
        status: 200,
        body: indice([
          ["2026", "SIM", "https://p/?gid=1"],
          ["2025", "NÃO", "https://p/?gid=3"],
          ["2024", "SIM", "https://outro.site/?gid=4"],
        ]),
      },
      "https://p/?gid=1": { status: 200, body: toCsv([linhaBase()]) },
    });
    const dados = await loadDashboardData(fonte);
    expect(dados).toHaveLength(1);
  });
});
