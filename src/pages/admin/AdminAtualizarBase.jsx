import React, { useMemo, useState } from "react";
import { FileSpreadsheet, UploadCloud, X } from "lucide-react";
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
import { Aviso, Botao, Composicao, Painel, Skeleton, moeda, numero } from "./adminUi";

// Queda maior que isso nas apresentações de uma categoria exige confirmação.
const QUEDA_SUSPEITA = 0.1;
const SEM_CATEGORIA = "(sem categoria)";

const carregarAbaPublicada = async (ano) => {
  const bases = await resolverBases(FONTE_PADRAO);
  const base = bases.find((b) => String(b.ano) === String(ano));
  return base ? fetchWithRetry(base.url, 0) : [];
};

function SeletorAno({ anos, valor, onChange, desabilitado }) {
  return (
    <div role="radiogroup" aria-label="Exercício" className="inline-flex flex-wrap gap-1 rounded-lg bg-[#E8EEF5] p-1">
      {anos.map((a) => {
        const ativo = a.ano === valor;
        return (
          <button
            key={a.ano}
            type="button"
            role="radio"
            aria-checked={ativo}
            disabled={desabilitado}
            onClick={() => onChange(a.ano)}
            className={`num h-8 min-w-[72px] rounded-md px-3 text-[13px] font-semibold transition-colors duration-150 ${
              ativo
                ? "bg-white text-[var(--adm-ink)] shadow-[0_1px_2px_rgba(11,35,65,0.12),0_2px_6px_-2px_rgba(11,35,65,0.12)]"
                : "text-[var(--adm-ink-2)] hover:text-[var(--adm-ink)]"
            }`}
          >
            {a.ano}
          </button>
        );
      })}
    </div>
  );
}

function Variacao({ antes, depois, formatar = numero }) {
  const diferenca = depois - antes;
  return (
    <span className="num whitespace-nowrap">
      <span className="text-[var(--adm-ink-3)]">{formatar(antes)}</span>
      <span className="mx-1.5 text-[var(--adm-ink-3)]">→</span>
      <span className="font-semibold">{formatar(depois)}</span>
      {diferenca !== 0 && formatar === numero && (
        <span className={`ml-1.5 text-[12px] ${diferenca > 0 ? "text-[#155C3A]" : "text-[#8A1C1C]"}`}>
          {diferenca > 0 ? "+" : ""}
          {numero(diferenca)}
        </span>
      )}
    </span>
  );
}

const confirmacaoClasse =
  "flex cursor-pointer items-start gap-2.5 rounded-lg bg-[#FFF6E0] px-3.5 py-3 text-[13px] text-[#6B4A00]";

export default function AdminAtualizarBase({ sessao, anos, onConcluido, onSessaoExpirada }) {
  const [ano, setAno] = useState(anos[0]?.ano || "");
  const [etapa, setEtapa] = useState("escolher"); // escolher | lendo | previa | gravando | feito
  const [erro, setErro] = useState("");
  const [previa, setPrevia] = useState(null);
  const [confirmacoes, setConfirmacoes] = useState({});
  const [resultado, setResultado] = useState(null);
  const [arrastando, setArrastando] = useState(false);

  const anoAtual = anos.find((a) => a.ano === ano);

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
      const validacao = validarCabecalho(cabecalho, anoAtual?.cabecalho || []);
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

  // Composição do ano hoje e como fica depois de gravar.
  const composicaoDepois = useMemo(() => {
    if (!previa || !anoAtual) return null;
    const depois = { ...anoAtual.categorias };
    delete depois[SEM_CATEGORIA];
    previa.analise.categorias.forEach((qtd, nome) => {
      depois[nome] = qtd;
    });
    return depois;
  }, [previa, anoAtual]);

  const quedas = (previa?.comparacao.porCategoria || []).filter(
    (c) => c.antes.apresentacoes > 0 && 1 - c.depois.apresentacoes / c.antes.apresentacoes > QUEDA_SUSPEITA
  );
  const precisaOutroAno = (previa?.analise.deOutroAno || 0) > 0;
  const bloqueado = !previa?.validacao.ok || previa.analise.semCategoria > 0 || previa.linhas.length === 0;
  const podeGravar =
    previa &&
    !bloqueado &&
    (!precisaOutroAno || confirmacoes.outroAno) &&
    (!quedas.length || confirmacoes.queda);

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

  const escolhendo = etapa === "escolher" || etapa === "lendo";

  return (
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_360px]">
      <Painel
        titulo="Atualizar categoria"
        descricao="Troca, na aba do exercício, só as linhas da categoria que vier no arquivo do e-Fisco."
      >
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-[13px] font-medium text-[var(--adm-ink-2)]">Exercício</p>
            <SeletorAno
              anos={anos}
              valor={ano}
              desabilitado={!escolhendo}
              onChange={(novo) => {
                setAno(novo);
                setErro("");
              }}
            />
          </div>

          {escolhendo && (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastando(false);
                lerArquivo(e.dataTransfer.files?.[0]);
              }}
              className={`flex cursor-pointer items-center gap-4 rounded-lg border border-dashed px-5 py-6 transition-colors duration-150 ${
                arrastando ? "border-[var(--adm-accent)] bg-[#EAF6FC]" : "border-[#B9C6D6] bg-[#F7F9FC] hover:border-[var(--adm-accent)]"
              }`}
            >
              <UploadCloud className="h-7 w-7 shrink-0 text-[var(--adm-accent-ink)]" />
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold">
                  {etapa === "lendo" ? "Lendo e conferindo o arquivo..." : `Planilha do e-Fisco para ${ano}`}
                </span>
                <span className="block text-[13px] text-[var(--adm-ink-3)]">
                  Arraste aqui ou clique para escolher. Arquivo .xls (como sai do e-Fisco), .xlsx ou .csv.
                </span>
              </span>
              <input
                type="file"
                accept=".xls,.xlsx,.csv"
                className="sr-only"
                disabled={etapa === "lendo"}
                onChange={(e) => {
                  lerArquivo(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}

          {etapa === "lendo" && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-24 w-full" />
            </div>
          )}

          {erro && <Aviso tipo="erro">{erro}</Aviso>}

          {(etapa === "previa" || etapa === "gravando") && previa && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F7F9FC] px-4 py-3">
                <span className="inline-flex min-w-0 items-center gap-2 text-[13px]">
                  <FileSpreadsheet className="h-4 w-4 shrink-0 text-[var(--adm-accent-ink)]" />
                  <span className="truncate font-semibold">{previa.nomeArquivo}</span>
                  <span className="num text-[var(--adm-ink-3)]">{numero(previa.linhas.length)} linhas</span>
                </span>
                <Botao variante="discreto" onClick={reiniciar} disabled={etapa === "gravando"}>
                  <X className="h-4 w-4" /> Trocar arquivo
                </Botao>
              </div>

              {!previa.validacao.ok && (
                <Aviso tipo="erro">
                  <p className="font-semibold">O cabeçalho não confere com a aba {ano}. Nada será gravado.</p>
                  {previa.validacao.faltando.length > 0 && <p>Colunas ausentes: {previa.validacao.faltando.join(", ")}.</p>}
                </Aviso>
              )}
              {previa.analise.semCategoria > 0 && (
                <Aviso tipo="erro">
                  {numero(previa.analise.semCategoria)} linha(s) sem "Detalhamento da Despesa Gerencial". Gere a
                  planilha de novo no e-Fisco; nada será gravado.
                </Aviso>
              )}

              <div className="adm-scroll overflow-x-auto">
                <table className="w-full min-w-[620px] text-[13px]">
                  <thead>
                    <tr className="border-b border-[var(--adm-line)] text-left text-[12px] font-medium text-[var(--adm-ink-3)]">
                      <th className="py-2 pr-4 font-medium">Categoria</th>
                      <th className="py-2 pr-4 font-medium">Linhas</th>
                      <th className="py-2 pr-4 font-medium">Apresentações</th>
                      <th className="py-2 font-medium">Liquidado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previa.comparacao.porCategoria.map((c) => (
                      <tr key={c.nome} className="border-b border-[#EDF1F6]">
                        <td className="py-2.5 pr-4 font-semibold">{c.nome}</td>
                        <td className="py-2.5 pr-4"><Variacao antes={c.antes.linhas} depois={c.depois.linhas} /></td>
                        <td className="py-2.5 pr-4"><Variacao antes={c.antes.apresentacoes} depois={c.depois.apresentacoes} /></td>
                        <td className="py-2.5"><Variacao antes={c.antes.totalLiquidado} depois={c.depois.totalLiquidado} formatar={moeda} /></td>
                      </tr>
                    ))}
                    <tr>
                      <td className="py-2.5 pr-4 font-semibold">Exercício {ano}</td>
                      <td className="py-2.5 pr-4"><Variacao antes={previa.comparacao.anoAntes.linhas} depois={previa.comparacao.anoDepois.linhas} /></td>
                      <td className="py-2.5 pr-4"><Variacao antes={previa.comparacao.anoAntes.apresentacoes} depois={previa.comparacao.anoDepois.apresentacoes} /></td>
                      <td className="py-2.5"><Variacao antes={previa.comparacao.anoAntes.totalLiquidado} depois={previa.comparacao.anoDepois.totalLiquidado} formatar={moeda} /></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {previa.comparacao.lixo > 0 && (
                <Aviso tipo="info">
                  {numero(previa.comparacao.lixo)} linha(s) sem número de empenho e sem categoria (colagem repetida)
                  saem da aba. O painel já não as contava.
                </Aviso>
              )}
              {precisaOutroAno && (
                <label className={confirmacaoClasse}>
                  <input
                    type="checkbox"
                    checked={Boolean(confirmacoes.outroAno)}
                    onChange={(e) => setConfirmacoes((c) => ({ ...c, outroAno: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 accent-[#0B2341]"
                  />
                  <span>
                    {numero(previa.analise.deOutroAno)} linha(s) com data de empenho de outro ano. Confirmo que este é
                    o arquivo do exercício {ano}.
                  </span>
                </label>
              )}
              {quedas.length > 0 && (
                <label className={confirmacaoClasse}>
                  <input
                    type="checkbox"
                    checked={Boolean(confirmacoes.queda)}
                    onChange={(e) => setConfirmacoes((c) => ({ ...c, queda: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 accent-[#0B2341]"
                  />
                  <span>
                    As apresentações caem mais de 10% em {quedas.map((c) => c.nome).join(", ")}. Confirmo que o arquivo
                    está completo.
                  </span>
                </label>
              )}

              {etapa === "gravando" && (
                <Aviso tipo="info">
                  <p className="font-semibold">Gravando na planilha. Costuma levar de 20 segundos a 1 minuto.</p>
                  <p>
                    A gravação continua no Google mesmo se você sair desta página; depois confira em Histórico. Gravar
                    o mesmo arquivo de novo é seguro: a categoria só é trocada, nunca duplicada.
                  </p>
                </Aviso>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--adm-line)] pt-4">
                <p className="text-[12px] text-[var(--adm-ink-3)]">
                  "Antes" é o que está publicado; uma gravação feita há menos de 5 minutos pode não aparecer ainda.
                </p>
                <div className="flex gap-2">
                  <Botao onClick={reiniciar} disabled={etapa === "gravando"}>Cancelar</Botao>
                  <Botao variante="primario" onClick={gravar} disabled={!podeGravar} carregando={etapa === "gravando"}>
                    Gravar na planilha
                  </Botao>
                </div>
              </div>
            </div>
          )}

          {etapa === "feito" && resultado && (
            <div className="space-y-4">
              <Aviso tipo="ok">
                <p className="font-semibold">Exercício {ano} atualizado.</p>
                <p>
                  {resultado.categorias.join(", ")}: {numero(resultado.removidas)} linha(s) substituída(s) por{" "}
                  {numero(resultado.inseridas)}.
                  {resultado.lixoRemovido > 0 && ` ${numero(resultado.lixoRemovido)} linha(s) sem empenho removida(s).`}
                </p>
                <p>
                  Data de atualização: {resultado.dataAtualizacao}. O painel público mostra os dados novos em até 5
                  minutos. Se algo estiver errado, desfaça em Exercícios.
                </p>
              </Aviso>
              <Botao onClick={reiniciar}>Atualizar outra categoria</Botao>
            </div>
          )}
        </div>
      </Painel>

      <Painel titulo={`Composição de ${ano}`} descricao="Linhas por categoria na aba do exercício.">
        {anoAtual ? (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-[12px] font-medium text-[var(--adm-ink-3)]">Hoje</p>
              <Composicao categorias={anoAtual.categorias} legenda />
            </div>
            {composicaoDepois && (
              <div>
                <p className="mb-2 text-[12px] font-medium text-[var(--adm-ink-3)]">Depois de gravar</p>
                <Composicao categorias={composicaoDepois} legenda />
              </div>
            )}
            {!composicaoDepois && (
              <p className="text-[13px] leading-relaxed text-[var(--adm-ink-2)]">
                Ao anexar o arquivo, aparece aqui como a aba fica depois da troca. As categorias que não vierem no
                arquivo não mudam.
              </p>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-[var(--adm-ink-3)]">Escolha um exercício.</p>
        )}
      </Painel>
    </div>
  );
}
