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
