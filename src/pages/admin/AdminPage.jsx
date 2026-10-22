import React, { useCallback, useEffect, useState } from "react";
import { History, Layers, LogOut, UploadCloud } from "lucide-react";
import {
  adminConfigurado,
  chamarAdmin,
  gravarSessao,
  lerSessao,
} from "../../utils/admin/adminApi";
import AdminAtualizarBase from "./AdminAtualizarBase";
import AdminExercicios from "./AdminExercicios";
import { Aviso, Botao, ESTILO_ADMIN, Painel, Skeleton } from "./adminUi";

// Área interna da AECI. Só português: não é página pública.
// A senha é conferida no Apps Script da planilha; o site não guarda senha.

const VISOES = [
  { id: "atualizar", rotulo: "Atualizar", Icone: UploadCloud },
  { id: "exercicios", rotulo: "Exercícios", Icone: Layers },
  { id: "historico", rotulo: "Histórico", Icone: History },
];

function useSemIndexacao() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    document.title = "Administração · Painel EMPETUR";
    return () => meta.remove();
  }, []);
}

function Marca({ compacta = false }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/images/empeturlogobranca.png" alt="EMPETUR" className={compacta ? "h-7 w-auto" : "h-8 w-auto"} />
      <span className="border-l border-white/20 pl-3 text-[13px] font-medium leading-tight text-[#C9D6E6]">
        Painel de
        <br />
        Contratações
      </span>
    </div>
  );
}

function Navegacao({ visao, onVisao, vertical }) {
  return (
    <nav aria-label="Seções" className={vertical ? "space-y-1" : "flex gap-1 overflow-x-auto"}>
      {VISOES.map(({ id, rotulo, Icone }) => {
        const ativa = visao === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={ativa ? "page" : undefined}
            onClick={() => onVisao(id)}
            className={`flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 ${
              vertical ? "w-full" : ""
            } ${ativa ? "bg-white/12 text-white" : "text-[#AFC1D6] hover:bg-white/6 hover:text-white"}`}
          >
            <Icone className={`h-4 w-4 ${ativa ? "text-[#4CC9F5]" : ""}`} />
            {rotulo}
          </button>
        );
      })}
    </nav>
  );
}

function Concha({ operador, visao, onVisao, onSair, children }) {
  return (
    <div className="adm min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <style>{ESTILO_ADMIN}</style>

      {/* Barra lateral (desktop) */}
      <aside className="hidden bg-[#0B2341] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:px-4 lg:py-6">
        <div className="space-y-8">
          <div className="px-2"><Marca /></div>
          {operador && <Navegacao visao={visao} onVisao={onVisao} vertical />}
        </div>
        {operador && (
          <div className="space-y-2 border-t border-white/10 px-2 pt-4">
            <p className="truncate text-[13px] text-[#C9D6E6]" title={operador}>{operador}</p>
            <button
              type="button"
              onClick={onSair}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#AFC1D6] hover:text-white"
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          </div>
        )}
      </aside>

      {/* Topo (celular e tablet) */}
      <header className="bg-[#0B2341] px-4 pb-2 pt-4 lg:hidden">
        <div className="mb-3 flex items-center justify-between">
          <Marca compacta />
          {operador && (
            <button type="button" onClick={onSair} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#AFC1D6]">
              <LogOut className="h-4 w-4" /> Sair
            </button>
          )}
        </div>
        {operador && <Navegacao visao={visao} onVisao={onVisao} />}
      </header>

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  );
}

function Cabecalho({ titulo, descricao, status }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.01em]">{titulo}</h1>
        <p className="mt-1 text-[14px] text-[var(--adm-ink-2)]">{descricao}</p>
      </div>
      {status && (
        <p className="text-[13px] text-[var(--adm-ink-2)]">
          Última atualização no painel:{" "}
          <strong className="num text-[var(--adm-ink)]">{status.ultimaAtualizacao || "não informada"}</strong>
        </p>
      )}
    </div>
  );
}

function Login({ onEntrar, aviso }) {
  const [operador, setOperador] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const entrar = async (evento) => {
    evento.preventDefault();
    setCarregando(true);
    setErro("");
    try {
      const resposta = await chamarAdmin("login", { operador, senha });
      setSenha("");
      onEntrar({ token: resposta.token, operador: resposta.operador });
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  };

  const campo =
    "h-10 w-full rounded-lg border border-[var(--adm-line)] bg-white px-3 text-[14px] outline-none transition-colors focus:border-[var(--adm-accent)]";

  return (
    <div className="mx-auto mt-6 max-w-sm lg:mt-20">
      <h1 className="text-[22px] font-semibold tracking-[-0.01em]">Entrar na administração</h1>
      <p className="mb-6 mt-1 text-[14px] text-[var(--adm-ink-2)]">
        Área da equipe da AECI para alimentar o painel.
      </p>
      <form onSubmit={entrar} className="space-y-4 rounded-xl border border-[var(--adm-line)] bg-white p-6">
        {aviso && <Aviso tipo="alerta">{aviso}</Aviso>}
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-[var(--adm-ink-2)]">Seu nome</span>
          <input value={operador} onChange={(e) => setOperador(e.target.value)} required maxLength={80} autoComplete="name" className={campo} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-[var(--adm-ink-2)]">Senha da equipe</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password" className={campo} />
        </label>
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <Botao type="submit" variante="primario" carregando={carregando} className="h-10 w-full">
          Entrar
        </Botao>
      </form>
      <p className="mt-4 text-[12px] leading-relaxed text-[var(--adm-ink-3)]">
        O nome fica registrado no histórico de cada alteração. Depois de 5 senhas erradas, o acesso fica bloqueado
        por 15 minutos.
      </p>
    </div>
  );
}

function Historico({ itens }) {
  return (
    <Painel titulo="Alterações recentes" descricao="As 20 últimas ações. O registro completo fica na planilha privada da AECI.">
      {!itens?.length ? (
        <p className="text-[13px] text-[var(--adm-ink-3)]">Nenhuma ação registrada ainda.</p>
      ) : (
        <div className="adm-scroll overflow-x-auto">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead>
              <tr className="border-b border-[var(--adm-line)] text-left text-[12px] text-[var(--adm-ink-3)]">
                <th className="py-2 pr-4 font-medium">Quando</th>
                <th className="py-2 pr-4 font-medium">Quem</th>
                <th className="py-2 pr-4 font-medium">Ação</th>
                <th className="py-2 pr-4 font-medium">Exercício</th>
                <th className="py-2 font-medium">Detalhe</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, i) => (
                <tr key={i} className="border-b border-[#EDF1F6] align-top last:border-b-0">
                  <td className="num whitespace-nowrap py-2.5 pr-4 text-[var(--adm-ink-2)]">{item.quando}</td>
                  <td className="py-2.5 pr-4 font-medium">{item.operador}</td>
                  <td className="py-2.5 pr-4">
                    {item.acao}
                    {item.categorias && <span className="block text-[12px] text-[var(--adm-ink-3)]">{item.categorias}</span>}
                  </td>
                  <td className="num py-2.5 pr-4">{item.aba || "—"}</td>
                  <td className="max-w-[360px] py-2.5 text-[12px] text-[var(--adm-ink-2)]">{item.detalhe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Painel>
  );
}

function Carregando() {
  return (
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_360px]" aria-busy="true">
      <div className="space-y-3 rounded-xl border border-[var(--adm-line)] bg-white p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-20 w-full" />
      </div>
      <div className="space-y-3 rounded-xl border border-[var(--adm-line)] bg-white p-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

const TEXTOS_VISAO = {
  atualizar: ["Atualizar base", "Anexe a planilha do e-Fisco de uma categoria; o resto do exercício fica como está."],
  exercicios: ["Exercícios", "O que há em cada aba, versões guardadas e ano novo."],
  historico: ["Histórico", "Quem alterou o quê, e quando."],
};

export default function AdminPage() {
  useSemIndexacao();
  const [sessao, setSessao] = useState(lerSessao);
  const [status, setStatus] = useState(null);
  const [erro, setErro] = useState("");
  const [visao, setVisao] = useState("atualizar");

  const sair = useCallback(async (expirou = false) => {
    const atual = lerSessao();
    gravarSessao(null);
    setSessao(null);
    setStatus(null);
    setErro(expirou ? "Sessão expirada. Entre novamente." : "");
    if (atual && !expirou) chamarAdmin("logout", { token: atual.token }).catch(() => {});
  }, []);

  const carregarStatus = useCallback(async () => {
    if (!sessao) return;
    try {
      const resposta = await chamarAdmin("status", { token: sessao.token });
      resposta.anos.sort((a, b) => b.ano.localeCompare(a.ano));
      setStatus(resposta);
      setErro("");
    } catch (e) {
      if (e.codigo === "sessao") return sair(true);
      setErro(e.message);
    }
  }, [sessao, sair]);

  useEffect(() => {
    carregarStatus();
  }, [carregarStatus]);

  if (!adminConfigurado()) {
    return (
      <Concha>
        <div className="mx-auto mt-20 max-w-md">
          <h1 className="sr-only">Administração do Painel</h1>
          <Aviso tipo="alerta">A área administrativa ainda não foi configurada. Veja docs/ADMIN.md.</Aviso>
        </div>
      </Concha>
    );
  }

  if (!sessao) {
    return (
      <Concha>
        <Login
          aviso={erro}
          onEntrar={(nova) => {
            gravarSessao(nova);
            setErro("");
            setSessao(nova);
          }}
        />
      </Concha>
    );
  }

  const expirou = () => sair(true);
  const [titulo, descricao] = TEXTOS_VISAO[visao];

  return (
    <Concha operador={sessao.operador} visao={visao} onVisao={setVisao} onSair={() => sair(false)}>
      <div className="mx-auto max-w-[1280px]">
        <Cabecalho titulo={titulo} descricao={descricao} status={status} />
        {erro && (
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Aviso tipo="erro">{erro}</Aviso>
            <Botao onClick={carregarStatus}>Tentar de novo</Botao>
          </div>
        )}
        {!status ? (
          !erro && <Carregando />
        ) : visao === "atualizar" ? (
          <AdminAtualizarBase sessao={sessao} anos={status.anos} onConcluido={carregarStatus} onSessaoExpirada={expirou} />
        ) : visao === "exercicios" ? (
          <AdminExercicios sessao={sessao} status={status} onAlterada={carregarStatus} onSessaoExpirada={expirou} />
        ) : (
          <Historico itens={status.historico} />
        )}
      </div>
    </Concha>
  );
}
