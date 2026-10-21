import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { chamarAdmin } from "../../utils/admin/adminApi";
import {
  lerArquivoExportacao,
  normalizarLinhas,
  paraRegistrosCsv,
  resumirParaPainel,
  validarCabecalho,
} from "../../utils/admin/importarBase";
import { BASES } from "../../config/dataSources";
import { loadDashboardData } from "../../utils/DataProcessor";
import { isDisplayableCulturalRow } from "../../utils/dashboardFilters";

const moeda = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const numero = (valor) => Number(valor || 0).toLocaleString("pt-BR");

// Queda maior que isso no número de apresentações exige confirmação extra.
const QUEDA_SUSPEITA = 0.1;

const resumoPublicado = async (ano) => {
  const base = BASES.find((b) => b.ano === ano);
  if (!base) return null;
  const registros = (await loadDashboardData([base.url])).filter(isDisplayableCulturalRow);
  return {
    apresentacoes: registros.length,
    totalLiquidado: registros.reduce((s, r) => s + r.valorLiquidado, 0),
  };
};

export default function AdminAtualizarBase({ sessao, anos, onConcluido, onSessaoExpirada }) {
  const [ano, setAno] = useState(anos[0]?.ano || "");
  const [etapa, setEtapa] = useState("escolher"); // escolher | lendo | previa | gravando | feito
  const [erro, setErro] = useState("");
  const [previa, setPrevia] = useState(null);
  const [cienteQueda, setCienteQueda] = useState(false);
  const [resultado, setResultado] = useState(null);

  const reiniciar = () => {
    setEtapa("escolher");
    setErro("");
    setPrevia(null);
    setCienteQueda(false);
    setResultado(null);
  };

  const lerArquivo = async (arquivo) => {
    if (!arquivo) return;
    setErro("");
    setEtapa("lendo");
    try {
      const { cabecalho, linhas } = await lerArquivoExportacao(arquivo);
      const cabecalhoAtual = anos.find((a) => a.ano === ano)?.cabecalho || [];
      const validacao = validarCabecalho(cabecalho, cabecalhoAtual);
      const normalizadas = normalizarLinhas(cabecalho, linhas);
      const novo = resumirParaPainel(paraRegistrosCsv(cabecalho, normalizadas));
      const atual = await resumoPublicado(ano).catch(() => null);

      setPrevia({ nomeArquivo: arquivo.name, cabecalho, linhas: normalizadas, validacao, novo, atual });
      setEtapa("previa");
    } catch (e) {
      setErro(e.message || "Não foi possível ler o arquivo.");
      setEtapa("escolher");
    }
  };

  const queda =
    previa?.atual?.apresentacoes > 0
      ? 1 - previa.novo.apresentacoes / previa.atual.apresentacoes
      : 0;
  const quedaSuspeita = queda > QUEDA_SUSPEITA;
  const podeGravar =
    previa?.validacao.ok && previa.novo.linhas > 0 && (!quedaSuspeita || cienteQueda);

  const gravar = async () => {
    setEtapa("gravando");
    setErro("");
    try {
      const resposta = await chamarAdmin("substituirBase", {
        token: sessao.token,
        ano,
        cabecalho: previa.cabecalho,
        linhas: previa.linhas,
        resumo: {
          apresentacoes: previa.novo.apresentacoes,
          totalLiquidado: Math.round(previa.novo.totalLiquidado * 100) / 100,
        },
      });
      setResultado(resposta);
      setEtapa("feito");
      onConcluido?.();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setErro(e.message);
      setEtapa("previa");
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="mb-1 text-xl font-black text-[#0B2341]">Atualizar base do e-Fisco</h2>
      <p className="mb-6 text-sm text-slate-500">
        Envie a exportação do e-Fisco do exercício. Nada é gravado antes da sua confirmação.
      </p>

      {(etapa === "escolher" || etapa === "lendo") && (
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500">
              Exercício (aba)
            </span>
            <select
              value={ano}
              onChange={(e) => setAno(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            >
              {anos.map((a) => (
                <option key={a.ano} value={a.ano}>
                  {a.ano} ({numero(a.linhas)} linhas hoje)
                </option>
              ))}
            </select>
          </label>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center hover:border-[#00AEEF]">
            {etapa === "lendo" ? (
              <Loader2 className="h-8 w-8 animate-spin text-[#00AEEF]" />
            ) : (
              <FileUp className="h-8 w-8 text-[#00AEEF]" />
            )}
            <span className="text-sm font-bold text-[#0B2341]">
              {etapa === "lendo" ? "Lendo e conferindo o arquivo..." : "Escolher arquivo .xlsx ou .csv"}
            </span>
            <input
              type="file"
              accept=".xlsx,.csv"
              className="hidden"
              disabled={etapa === "lendo"}
              onChange={(e) => lerArquivo(e.target.files?.[0])}
            />
          </label>
        </div>
      )}

      {erro && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {erro}
        </p>
      )}

      {(etapa === "previa" || etapa === "gravando") && previa && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600">
            Arquivo <strong>{previa.nomeArquivo}</strong> para a aba <strong>{ano}</strong>.
          </p>

          {!previa.validacao.ok && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <p className="font-black">O cabeçalho não confere com a aba {ano}. Nada será gravado.</p>
              {previa.validacao.faltando.length > 0 && (
                <p className="mt-1">Colunas ausentes: {previa.validacao.faltando.join(", ")}</p>
              )}
            </div>
          )}

          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                <th className="py-2" />
                <th className="py-2">No ar hoje</th>
                <th className="py-2">Com este arquivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 font-bold">Apresentações no painel</td>
                <td>{previa.atual ? numero(previa.atual.apresentacoes) : "—"}</td>
                <td className="font-black">{numero(previa.novo.apresentacoes)}</td>
              </tr>
              <tr>
                <td className="py-2 font-bold">Total liquidado</td>
                <td>{previa.atual ? moeda(previa.atual.totalLiquidado) : "—"}</td>
                <td className="font-black">{moeda(previa.novo.totalLiquidado)}</td>
              </tr>
              <tr>
                <td className="py-2 font-bold">Linhas no arquivo</td>
                <td>—</td>
                <td>{numero(previa.novo.linhas)}</td>
              </tr>
              <tr>
                <td className="py-2 font-bold">CPFs mascarados</td>
                <td>—</td>
                <td>{numero(previa.novo.cpfsMascarados)}</td>
              </tr>
            </tbody>
          </table>

          {previa.novo.semEmpenho > 0 && (
            <p className="flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              {numero(previa.novo.semEmpenho)} linha(s) sem número de empenho. Elas vão para a planilha,
              mas o painel ignora. Confira se a exportação não veio com linhas repetidas.
            </p>
          )}

          {quedaSuspeita && (
            <label className="flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <input
                type="checkbox"
                checked={cienteQueda}
                onChange={(e) => setCienteQueda(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                O número de apresentações cai {Math.round(queda * 100)}% em relação ao que está no ar.
                Confirmo que o arquivo está completo e é do exercício {ano}.
              </span>
            </label>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={reiniciar}
              disabled={etapa === "gravando"}
              className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={gravar}
              disabled={!podeGravar || etapa === "gravando"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2341] px-6 py-3 text-sm font-black uppercase tracking-wider text-white hover:bg-[#00AEEF] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {etapa === "gravando" && <Loader2 className="h-4 w-4 animate-spin" />}
              Gravar na planilha
            </button>
          </div>
        </div>
      )}

      {etapa === "feito" && resultado && (
        <div className="space-y-4">
          <p className="flex gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Aba {ano} atualizada com {numero(resultado.linhas)} linhas. Data de atualização registrada:{" "}
              {resultado.dataAtualizacao}. O painel público reflete a mudança em até 5 minutos.
              A versão anterior foi guardada e pode ser restaurada em "Desfazer".
            </span>
          </p>
          <button
            type="button"
            onClick={reiniciar}
            className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200"
          >
            Atualizar outra base
          </button>
        </div>
      )}
    </section>
  );
}
