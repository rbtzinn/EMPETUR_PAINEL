import React, { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, FileSpreadsheet, Info, Loader2, UploadCloud } from "lucide-react";
import DropdownPesquisavel from "../../components/ui/DropdownPesquisavel";
import { chamarAdmin } from "../../utils/admin/adminApi";
import {
  analisarArquivo,
  lerArquivoExportacao,
  montarPrevia,
  normalizarLinhas,
  paraRegistrosCsv,
  validarCabecalho,
} from "../../utils/admin/importarBase";
import { FONTE_PADRAO } from "../../config/dataSources";
import { fetchWithRetry, resolverBases } from "../../utils/DataProcessor";

const moeda = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const numero = (valor) => Number(valor || 0).toLocaleString("pt-BR");

// Queda maior que isso nas apresentações de uma categoria exige confirmação.
const QUEDA_SUSPEITA = 0.1;

const ETAPAS = ["Exercício", "Arquivo", "Conferir", "Gravar"];

const carregarAbaPublicada = async (ano) => {
  const bases = await resolverBases(FONTE_PADRAO);
  const base = bases.find((b) => String(b.ano) === String(ano));
  if (!base) return [];
  return fetchWithRetry(base.url, 0);
};

function Etapas({ atual }) {
  return (
    <ol className="mb-8 grid grid-cols-4 gap-2">
      {ETAPAS.map((nome, i) => {
        const estado = i < atual ? "feito" : i === atual ? "atual" : "depois";
        return (
          <li key={nome} className="flex flex-col gap-2">
            <span
              className={`h-1.5 rounded-full ${
                estado === "depois" ? "bg-slate-200" : "bg-gradient-to-r from-[#00AEEF] to-[#0B2341]"
              }`}
            />
            <span
              className={`text-[10px] font-black uppercase tracking-[0.18em] ${
                estado === "atual" ? "text-[#0B2341]" : "text-slate-400"
              }`}
            >
              {i + 1}. {nome}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Aviso({ tipo = "alerta", children }) {
  const estilos = {
    alerta: "border-amber-200 bg-amber-50 text-amber-900",
    erro: "border-red-200 bg-red-50 text-red-800",
    info: "border-sky-200 bg-sky-50 text-sky-900",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-900",
  };
  const Icone = tipo === "ok" ? CheckCircle2 : tipo === "info" ? Info : AlertTriangle;
  return (
    <div className={`flex gap-3 rounded-2xl border px-4 py-3 text-sm ${estilos[tipo]}`}>
      <Icone className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Variacao({ antes, depois, formatar = numero }) {
  const mudou = antes !== depois;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className="text-slate-400">{formatar(antes)}</span>
      <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
      <span className={`font-black ${mudou ? "text-[#0B2341]" : "text-slate-500"}`}>{formatar(depois)}</span>
    </span>
  );
}

export default function AdminAtualizarBase({ sessao, anos, onConcluido, onSessaoExpirada }) {
  const [ano, setAno] = useState(anos[0]?.ano || "");
  const [etapa, setEtapa] = useState("escolher"); // escolher | lendo | previa | gravando | feito
  const [erro, setErro] = useState("");
  const [previa, setPrevia] = useState(null);
  const [confirmacoes, setConfirmacoes] = useState({});
  const [resultado, setResultado] = useState(null);

  const reiniciar = () => {
    setEtapa("escolher");
    setErro("");
    setPrevia(null);
    setConfirmacoes({});
    setResultado(null);
  };

  const lerArquivo = async (arquivo) => {
    if (!arquivo || !ano) return;
    setErro("");
    setEtapa("lendo");
    try {
      const { cabecalho, linhas } = await lerArquivoExportacao(arquivo);
      const cabecalhoAtual = anos.find((a) => a.ano === ano)?.cabecalho || [];
      const validacao = validarCabecalho(cabecalho, cabecalhoAtual);
      const normalizadas = normalizarLinhas(cabecalho, linhas);
      const registrosNovos = paraRegistrosCsv(cabecalho, normalizadas);
      const analise = analisarArquivo(registrosNovos, ano);
      const atuais = await carregarAbaPublicada(ano);
      const comparacao = montarPrevia(atuais, registrosNovos, [...analise.categorias.keys()]);

      setPrevia({ nomeArquivo: arquivo.name, cabecalho, linhas: normalizadas, validacao, analise, comparacao });
      setEtapa("previa");
    } catch (e) {
      setErro(e.message || "Não foi possível ler o arquivo.");
      setEtapa("escolher");
    }
  };

  const quedas = (previa?.comparacao.porCategoria || []).filter(
    (c) => c.antes.apresentacoes > 0 && 1 - c.depois.apresentacoes / c.antes.apresentacoes > QUEDA_SUSPEITA
  );
  const precisa = {
    outroAno: (previa?.analise.deOutroAno || 0) > 0,
    queda: quedas.length > 0,
  };
  const bloqueado =
    !previa?.validacao.ok || previa.analise.semCategoria > 0 || previa.linhas.length === 0;
  const podeGravar =
    previa &&
    !bloqueado &&
    (!precisa.outroAno || confirmacoes.outroAno) &&
    (!precisa.queda || confirmacoes.queda);

  const gravar = async () => {
    setEtapa("gravando");
    setErro("");
    try {
      const resposta = await chamarAdmin("substituirCategorias", {
        token: sessao.token,
        ano,
        cabecalho: previa.cabecalho,
        linhas: previa.linhas,
        resumo: { apresentacoes: previa.comparacao.anoDepois.apresentacoes },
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

  const indiceEtapa = { escolher: ano ? 1 : 0, lendo: 1, previa: 2, gravando: 3, feito: 4 }[etapa];
  const opcoesAno = anos.map((a) => ({ value: a.ano, label: `${a.ano} · ${numero(a.linhas)} linhas` }));

  return (
    <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-40px_rgba(11,35,65,0.35)] md:p-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#00AEEF]">
            Alimentação do painel
          </p>
          <h2 className="text-2xl font-black tracking-tight text-[#0B2341]">Atualizar categoria do e-Fisco</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Anexe a planilha gerada no e-Fisco para uma categoria (Carnaval, São João...). Só as linhas dessa
            categoria são trocadas na aba do ano; as demais ficam como estão. Nada é gravado antes da sua
            confirmação.
          </p>
        </div>
        <FileSpreadsheet className="hidden h-12 w-12 shrink-0 text-[#00AEEF]/30 md:block" />
      </div>

      <Etapas atual={indiceEtapa} />

      {(etapa === "escolher" || etapa === "lendo") && (
        <div className="grid gap-6 md:grid-cols-[minmax(0,280px)_1fr]">
          <DropdownPesquisavel
            label="Exercício (aba)"
            value={ano}
            onChange={setAno}
            options={opcoesAno}
          />

          <label
            className={`group flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              ano
                ? "cursor-pointer border-slate-300 bg-slate-50/60 hover:border-[#00AEEF] hover:bg-sky-50/40"
                : "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
            }`}
          >
            {etapa === "lendo" ? (
              <Loader2 className="h-10 w-10 animate-spin text-[#00AEEF]" />
            ) : (
              <UploadCloud className="h-10 w-10 text-[#00AEEF] transition-transform group-hover:-translate-y-0.5" />
            )}
            <span className="text-base font-black text-[#0B2341]">
              {etapa === "lendo"
                ? "Lendo e conferindo o arquivo..."
                : ano
                  ? `Escolher a planilha do e-Fisco para ${ano}`
                  : "Escolha o exercício primeiro"}
            </span>
            <span className="text-xs text-slate-500">Arquivo .xlsx ou .csv, do jeito que sai do e-Fisco</span>
            <input
              type="file"
              accept=".xlsx,.csv"
              className="hidden"
              disabled={!ano || etapa === "lendo"}
              onChange={(e) => {
                lerArquivo(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      )}

      {erro && (
        <div className="mt-6">
          <Aviso tipo="erro">{erro}</Aviso>
        </div>
      )}

      {(etapa === "previa" || etapa === "gravando") && previa && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-bold">{previa.nomeArquivo}</span>
            <ArrowRight className="h-4 w-4 text-slate-300" />
            <span className="rounded-full bg-[#0B2341] px-3 py-1 font-black text-white">aba {ano}</span>
            {[...previa.analise.categorias.keys()].map((nome) => (
              <span key={nome} className="rounded-full bg-sky-50 px-3 py-1 font-bold text-[#0B2341]">
                {nome}
              </span>
            ))}
          </div>

          {!previa.validacao.ok && (
            <Aviso tipo="erro">
              <p className="font-black">O cabeçalho não confere com a aba {ano}. Nada será gravado.</p>
              {previa.validacao.faltando.length > 0 && (
                <p>Colunas ausentes: {previa.validacao.faltando.join(", ")}</p>
              )}
            </Aviso>
          )}
          {previa.analise.semCategoria > 0 && (
            <Aviso tipo="erro">
              {numero(previa.analise.semCategoria)} linha(s) sem "Detalhamento da Despesa Gerencial". Gere a
              planilha de novo no e-Fisco; nada será gravado.
            </Aviso>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-slate-50 text-left text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                <tr>
                  <th className="px-4 py-3">Categoria</th>
                  <th className="px-4 py-3">Linhas</th>
                  <th className="px-4 py-3">Apresentações</th>
                  <th className="px-4 py-3">Liquidado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previa.comparacao.porCategoria.map((c) => (
                  <tr key={c.nome}>
                    <td className="px-4 py-3 font-black text-[#0B2341]">{c.nome}</td>
                    <td className="px-4 py-3"><Variacao antes={c.antes.linhas} depois={c.depois.linhas} /></td>
                    <td className="px-4 py-3"><Variacao antes={c.antes.apresentacoes} depois={c.depois.apresentacoes} /></td>
                    <td className="px-4 py-3"><Variacao antes={c.antes.totalLiquidado} depois={c.depois.totalLiquidado} formatar={moeda} /></td>
                  </tr>
                ))}
                <tr className="bg-[#0B2341]/[0.03]">
                  <td className="px-4 py-3 font-black text-[#0B2341]">Ano {ano} inteiro</td>
                  <td className="px-4 py-3"><Variacao antes={previa.comparacao.anoAntes.linhas} depois={previa.comparacao.anoDepois.linhas} /></td>
                  <td className="px-4 py-3"><Variacao antes={previa.comparacao.anoAntes.apresentacoes} depois={previa.comparacao.anoDepois.apresentacoes} /></td>
                  <td className="px-4 py-3"><Variacao antes={previa.comparacao.anoAntes.totalLiquidado} depois={previa.comparacao.anoDepois.totalLiquidado} formatar={moeda} /></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid gap-3">
            {previa.comparacao.lixo > 0 && (
              <Aviso tipo="info">
                {numero(previa.comparacao.lixo)} linha(s) da aba {ano} sem número de empenho e sem categoria
                (colagem repetida) serão removidas. O painel já não as contava.
              </Aviso>
            )}
            {precisa.outroAno && (
              <Aviso>
                <label className="flex cursor-pointer gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(confirmacoes.outroAno)}
                    onChange={(e) => setConfirmacoes((c) => ({ ...c, outroAno: e.target.checked }))}
                    className="mt-0.5"
                  />
                  <span>
                    {numero(previa.analise.deOutroAno)} linha(s) têm data de empenho de outro ano. Confirmo que
                    este é o arquivo do exercício {ano}.
                  </span>
                </label>
              </Aviso>
            )}
            {precisa.queda && (
              <Aviso>
                <label className="flex cursor-pointer gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(confirmacoes.queda)}
                    onChange={(e) => setConfirmacoes((c) => ({ ...c, queda: e.target.checked }))}
                    className="mt-0.5"
                  />
                  <span>
                    As apresentações caem mais de 10% em {quedas.map((c) => c.nome).join(", ")}. Confirmo que o
                    arquivo está completo.
                  </span>
                </label>
              </Aviso>
            )}
            <p className="text-xs text-slate-400">
              "Antes" é o que está publicado agora. Se houve outra gravação nos últimos minutos, ele pode ainda
              não aparecer aqui (o Google atualiza o CSV publicado em até 5 minutos).
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={reiniciar}
              disabled={etapa === "gravando"}
              className="rounded-2xl bg-slate-100 px-6 py-3.5 text-sm font-bold text-slate-600 hover:bg-slate-200"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={gravar}
              disabled={!podeGravar || etapa === "gravando"}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0B2341] px-8 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-[0_12px_30px_-12px_rgba(11,35,65,0.6)] transition-colors hover:bg-[#00AEEF] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {etapa === "gravando" && <Loader2 className="h-4 w-4 animate-spin" />}
              Gravar na planilha
            </button>
          </div>
        </div>
      )}

      {etapa === "feito" && resultado && (
        <div className="space-y-5">
          <Aviso tipo="ok">
            <p className="font-black">Aba {ano} atualizada.</p>
            <p>
              {resultado.categorias.join(", ")}: {numero(resultado.removidas)} linha(s) substituída(s) por{" "}
              {numero(resultado.inseridas)}.
              {resultado.lixoRemovido > 0 && ` ${numero(resultado.lixoRemovido)} linha(s) sem empenho removida(s).`}
            </p>
            <p>
              Data de atualização registrada: {resultado.dataAtualizacao}. O painel público mostra os dados novos em
              até 5 minutos. Se algo estiver errado, use "Desfazer" na lista de bases.
            </p>
          </Aviso>
          <button
            type="button"
            onClick={reiniciar}
            className="rounded-2xl bg-slate-100 px-6 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
          >
            Atualizar outra categoria
          </button>
        </div>
      )}
    </section>
  );
}
