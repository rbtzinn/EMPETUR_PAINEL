import React, { useCallback, useEffect, useState } from "react";
import { Loader2, LockKeyhole, LogOut, RotateCcw } from "lucide-react";
import {
  adminConfigurado,
  chamarAdmin,
  gravarSessao,
  lerSessao,
} from "../../utils/admin/adminApi";
import AdminAtualizarBase from "./AdminAtualizarBase";

// Área interna da AECI. Só português: não é página pública.
// A senha é conferida no Apps Script da planilha; o site não guarda senha.

function useSemIndexacao() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    document.title = "Administração - Painel EMPETUR";
    return () => meta.remove();
  }, []);
}

function Moldura({ children }) {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 flex items-center gap-3">
          <img src="/images/empeturlogo.png" alt="EMPETUR" className="h-10 w-auto" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#00AEEF]">
              Controle Interno
            </p>
            <h1 className="text-lg font-black text-[#0B2341]">Administração do Painel</h1>
          </div>
        </div>
        {children}
      </div>
    </main>
  );
}

function Login({ onEntrar }) {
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

  return (
    <form
      onSubmit={entrar}
      className="mx-auto max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
    >
      <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50">
        <LockKeyhole className="h-7 w-7 text-[#00AEEF]" />
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500">
          Seu nome
        </span>
        <input
          value={operador}
          onChange={(e) => setOperador(e.target.value)}
          required
          maxLength={80}
          autoComplete="name"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-black uppercase tracking-widest text-slate-500">
          Senha
        </span>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
        />
      </label>
      {erro && (
        <p role="alert" className="text-sm font-bold text-red-700">
          {erro}
        </p>
      )}
      <button
        type="submit"
        disabled={carregando}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B2341] px-6 py-3 text-sm font-black uppercase tracking-wider text-white hover:bg-[#00AEEF] disabled:bg-slate-300"
      >
        {carregando && <Loader2 className="h-4 w-4 animate-spin" />}
        Entrar
      </button>
      <p className="text-center text-xs text-slate-400">
        O nome fica registrado no histórico de cada alteração.
      </p>
    </form>
  );
}

function DataAtualizacao({ sessao, atual, onAlterada, onSessaoExpirada }) {
  const [data, setData] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  const salvar = async (evento) => {
    evento.preventDefault();
    setSalvando(true);
    setMensagem("");
    try {
      const resposta = await chamarAdmin("definirData", { token: sessao.token, data });
      setMensagem(`Data gravada: ${resposta.dataAtualizacao}`);
      setData("");
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem(e.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-black text-[#0B2341]">Data de atualização</h2>
      <p className="mb-4 text-sm text-slate-500">
        No ar: <strong>{atual || "não informada"}</strong>. Ela é gravada sozinha ao atualizar uma base;
        use o campo abaixo só para corrigir.
      </p>
      <form onSubmit={salvar} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={data}
          onChange={(e) => setData(e.target.value)}
          placeholder="dd/mm/aaaa"
          pattern="\d{2}/\d{2}/\d{4}"
          required
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={salvando}
          className="rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
        >
          Gravar data
        </button>
      </form>
      {mensagem && <p className="mt-3 text-sm text-slate-600">{mensagem}</p>}
    </section>
  );
}

function Bases({ sessao, anos, onAlterada, onSessaoExpirada }) {
  const [confirmando, setConfirmando] = useState(null);
  const [mensagem, setMensagem] = useState("");

  const desfazer = async (ano) => {
    setMensagem("");
    try {
      const resposta = await chamarAdmin("desfazer", { token: sessao.token, ano });
      setMensagem(`Aba ${ano} restaurada (${resposta.linhas} linhas).`);
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem(e.message);
    } finally {
      setConfirmando(null);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-black text-[#0B2341]">Bases na planilha</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
            <th className="py-2">Aba</th>
            <th className="py-2">Linhas</th>
            <th className="py-2">Versões guardadas</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {anos.map((a) => (
            <tr key={a.ano}>
              <td className="py-3 font-black">{a.ano}</td>
              <td>{a.linhas.toLocaleString("pt-BR")}</td>
              <td>{a.backups}</td>
              <td className="text-right">
                {a.backups > 0 &&
                  (confirmando === a.ano ? (
                    <span className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => desfazer(a.ano)}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-black text-white"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmando(null)}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold"
                      >
                        Cancelar
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmando(a.ano)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Desfazer última atualização
                    </button>
                  ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {mensagem && <p className="mt-3 text-sm text-slate-600">{mensagem}</p>}
    </section>
  );
}

function Historico({ itens }) {
  if (!itens?.length) return null;
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-black text-[#0B2341]">Histórico recente</h2>
      <ul className="divide-y divide-slate-100 text-sm">
        {itens.map((item, i) => (
          <li key={i} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
            <span className="shrink-0 font-mono text-xs text-slate-400">{item.quando}</span>
            <span>
              <strong>{item.operador}</strong>: {item.acao}
              {item.aba ? ` (aba ${item.aba})` : ""}
              {item.detalhe ? `, ${item.detalhe}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminPage() {
  useSemIndexacao();
  const [sessao, setSessao] = useState(lerSessao);
  const [status, setStatus] = useState(null);
  const [erro, setErro] = useState("");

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
      <Moldura>
        <p className="rounded-3xl border border-amber-200 bg-white p-8 text-sm text-slate-600">
          A área administrativa ainda não foi configurada. Veja docs/ADMIN.md.
        </p>
      </Moldura>
    );
  }

  if (!sessao) {
    return (
      <Moldura>
        {erro && <p className="mx-auto mb-4 max-w-md text-sm font-bold text-amber-700">{erro}</p>}
        <Login
          onEntrar={(nova) => {
            gravarSessao(nova);
            setErro("");
            setSessao(nova);
          }}
        />
      </Moldura>
    );
  }

  return (
    <Moldura>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Conectado como <strong className="text-[#0B2341]">{sessao.operador}</strong>
        </p>
        <button
          type="button"
          onClick={() => sair(false)}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </div>

      {erro && <p className="mb-4 text-sm font-bold text-red-700">{erro}</p>}

      {!status ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#00AEEF]" />
        </div>
      ) : (
        <div className="space-y-6">
          <AdminAtualizarBase
            sessao={sessao}
            anos={status.anos}
            onConcluido={carregarStatus}
            onSessaoExpirada={() => sair(true)}
          />
          <Bases
            sessao={sessao}
            anos={status.anos}
            onAlterada={carregarStatus}
            onSessaoExpirada={() => sair(true)}
          />
          <DataAtualizacao
            sessao={sessao}
            atual={status.ultimaAtualizacao}
            onAlterada={carregarStatus}
            onSessaoExpirada={() => sair(true)}
          />
          <Historico itens={status.historico} />
        </div>
      )}
    </Moldura>
  );
}
