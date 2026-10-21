import React, { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  Database,
  History,
  Loader2,
  LockKeyhole,
  LogOut,
  RotateCcw,
  UserRound,
} from "lucide-react";
import {
  adminConfigurado,
  chamarAdmin,
  gravarSessao,
  lerSessao,
} from "../../utils/admin/adminApi";
import AdminAtualizarBase from "./AdminAtualizarBase";

// Área interna da AECI. Só português: não é página pública.
// A senha é conferida no Apps Script da planilha; o site não guarda senha.

const numero = (valor) => Number(valor || 0).toLocaleString("pt-BR");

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

function Cartao({ titulo, icone: Icone, children, className = "" }) {
  return (
    <section
      className={`rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_24px_60px_-44px_rgba(11,35,65,0.35)] ${className}`}
    >
      {titulo && (
        <div className="mb-5 flex items-center gap-3">
          {Icone && (
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50">
              <Icone className="h-5 w-5 text-[#00AEEF]" />
            </span>
          )}
          <h2 className="text-lg font-black tracking-tight text-[#0B2341]">{titulo}</h2>
        </div>
      )}
      {children}
    </section>
  );
}

function Topo({ operador, onSair }) {
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-[#0B2341] via-[#0d2c52] to-[#0B2341] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_-20%,rgba(0,174,239,0.35),transparent_45%)]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="flex items-center gap-4">
          <img src="/images/empeturlogobranca.png" alt="EMPETUR" className="h-11 w-auto" />
          <div className="border-l border-white/15 pl-4">
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#7DD3FC]">
              Controle Interno · AECI
            </p>
            <h1 className="text-xl font-black tracking-tight md:text-2xl">Administração do Painel</h1>
          </div>
        </div>
        {operador && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
              <UserRound className="h-4 w-4 text-[#7DD3FC]" />
              {operador}
            </span>
            <button
              type="button"
              onClick={onSair}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black text-[#0B2341] transition-colors hover:bg-[#00AEEF] hover:text-white"
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

function Moldura({ operador, onSair, children }) {
  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <Topo operador={operador} onSair={onSair} />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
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
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-[#0B2341] outline-none transition-all focus:border-[#00AEEF] focus:bg-white focus:ring-4 focus:ring-[#00AEEF]/10";

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_30px_80px_-50px_rgba(11,35,65,0.5)] md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[#00AEEF] to-[#0B2341] p-10 text-white md:flex">
        <LockKeyhole className="h-10 w-10 text-white/80" />
        <div>
          <h2 className="mb-3 text-3xl font-black leading-tight">Área restrita da equipe</h2>
          <p className="text-sm leading-relaxed text-white/80">
            Atualize as bases do e-Fisco, a data exibida no painel e os exercícios publicados. Cada ação fica
            registrada com o nome de quem fez.
          </p>
        </div>
      </div>
      <form onSubmit={entrar} className="space-y-5 p-8 md:p-10">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#00AEEF]">Acesso</p>
          <h2 className="text-2xl font-black text-[#0B2341]">Entrar</h2>
        </div>
        {aviso && <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">{aviso}</p>}
        <label className="block">
          <span className="mb-2 block px-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
            Seu nome
          </span>
          <input
            value={operador}
            onChange={(e) => setOperador(e.target.value)}
            required
            maxLength={80}
            autoComplete="name"
            className={campo}
          />
        </label>
        <label className="block">
          <span className="mb-2 block px-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
            Senha da equipe
          </span>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            autoComplete="current-password"
            className={campo}
          />
        </label>
        {erro && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {erro}
          </p>
        )}
        <button
          type="submit"
          disabled={carregando}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0B2341] px-6 py-4 text-sm font-black uppercase tracking-wider text-white transition-colors hover:bg-[#00AEEF] disabled:bg-slate-300"
        >
          {carregando && <Loader2 className="h-4 w-4 animate-spin" />}
          Entrar
        </button>
        <p className="text-center text-xs text-slate-400">
          Depois de 5 tentativas erradas o acesso fica bloqueado por 15 minutos.
        </p>
      </form>
    </div>
  );
}

function Resumo({ status }) {
  const totalLinhas = status.anos.reduce((s, a) => s + a.linhas, 0);
  const ultimaAcao = status.historico.find((h) => h.acao !== "Login");
  const itens = [
    { rotulo: "Última atualização", valor: status.ultimaAtualizacao || "não informada" },
    { rotulo: "Exercícios", valor: status.anos.map((a) => a.ano).sort().join(" · ") },
    { rotulo: "Linhas nas bases", valor: numero(totalLinhas) },
    { rotulo: "Última alteração", valor: ultimaAcao ? `${ultimaAcao.operador}, ${ultimaAcao.quando.slice(0, 10)}` : "—" },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {itens.map((item) => (
        <div key={item.rotulo} className="rounded-3xl border border-slate-200/80 bg-white px-5 py-4">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">{item.rotulo}</p>
          <p className="mt-1 truncate text-lg font-black text-[#0B2341]" title={item.valor}>
            {item.valor}
          </p>
        </div>
      ))}
    </div>
  );
}

function Bases({ sessao, anos, onAlterada, onSessaoExpirada }) {
  const [confirmando, setConfirmando] = useState(null);
  const [mensagem, setMensagem] = useState("");

  const desfazer = async (ano) => {
    setMensagem("");
    try {
      const resposta = await chamarAdmin("desfazer", { token: sessao.token, ano });
      setMensagem(`Aba ${ano} restaurada (${numero(resposta.linhas)} linhas).`);
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem(e.message);
    } finally {
      setConfirmando(null);
    }
  };

  return (
    <Cartao titulo="Bases por exercício" icone={Database}>
      <ul className="space-y-4">
        {anos.map((a) => (
          <li key={a.ano} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black text-[#0B2341]">{a.ano}</span>
                <span className="text-xs font-bold text-slate-400">{numero(a.linhas)} linhas</span>
              </div>
              {!a.publicado && (
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase text-amber-800">
                  fora do painel
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Object.entries(a.categorias || {}).map(([nome, qtd]) => (
                <span
                  key={nome}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    nome === "(sem categoria)" ? "bg-amber-50 text-amber-800" : "bg-white text-slate-600"
                  }`}
                >
                  {nome} · {numero(qtd)}
                </span>
              ))}
            </div>
            {a.backups > 0 && (
              <div className="mt-3 border-t border-slate-200/70 pt-3">
                {confirmando === a.ano ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-600">Voltar a aba {a.ano} para a versão anterior?</span>
                    <button
                      type="button"
                      onClick={() => desfazer(a.ano)}
                      className="rounded-full bg-red-600 px-3 py-1.5 font-black text-white"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmando(null)}
                      className="rounded-full bg-white px-3 py-1.5 font-bold text-slate-600"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmando(a.ano)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0B2341]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Desfazer última atualização ({a.backups} versão(ões) guardada(s))
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {mensagem && <p className="mt-4 text-sm text-slate-600">{mensagem}</p>}
    </Cartao>
  );
}

function NovoAno({ sessao, anos, onAlterada, onSessaoExpirada }) {
  const proximo = String(Math.max(...anos.map((a) => Number(a.ano))) + 1);
  const [confirmando, setConfirmando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [criando, setCriando] = useState(false);

  const criar = async () => {
    setCriando(true);
    setMensagem("");
    try {
      await chamarAdmin("criarAno", { token: sessao.token, ano: proximo });
      setMensagem(`Aba ${proximo} criada e incluída no painel. Agora é só atualizar as categorias dela.`);
      onAlterada();
    } catch (e) {
      if (e.codigo === "sessao") return onSessaoExpirada();
      setMensagem(e.message);
    } finally {
      setCriando(false);
      setConfirmando(false);
    }
  };

  return (
    <Cartao titulo="Novo exercício" icone={CalendarPlus}>
      <p className="mb-4 text-sm text-slate-500">
        Cria a aba <strong>{proximo}</strong> com o mesmo cabeçalho das outras e a inclui no painel. Use quando
        sair o primeiro empenho do ano.
      </p>
      {confirmando ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={criar}
            disabled={criando}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0B2341] px-5 py-3 text-sm font-black text-white hover:bg-[#00AEEF]"
          >
            {criando && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar {proximo}
          </button>
          <button
            type="button"
            onClick={() => setConfirmando(false)}
            className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-600"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-[#0B2341] hover:bg-slate-200"
        >
          Criar exercício {proximo}
        </button>
      )}
      {mensagem && <p className="mt-4 text-sm text-slate-600">{mensagem}</p>}
    </Cartao>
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
    <Cartao titulo="Data exibida no painel" icone={CalendarDays}>
      <p className="mb-4 text-sm text-slate-500">
        No ar: <strong className="text-[#0B2341]">{atual || "não informada"}</strong>. Ela muda sozinha ao
        atualizar uma categoria; use este campo só para corrigir.
      </p>
      <form onSubmit={salvar} className="flex gap-2">
        <input
          value={data}
          onChange={(e) => setData(e.target.value)}
          placeholder="dd/mm/aaaa"
          pattern="\d{2}/\d{2}/\d{4}"
          required
          className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#00AEEF] focus:bg-white"
        />
        <button
          type="submit"
          disabled={salvando}
          className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-[#0B2341] hover:bg-slate-200"
        >
          Gravar
        </button>
      </form>
      {mensagem && <p className="mt-3 text-sm text-slate-600">{mensagem}</p>}
    </Cartao>
  );
}

function Historico({ itens }) {
  return (
    <Cartao titulo="Histórico" icone={History}>
      {!itens?.length ? (
        <p className="text-sm text-slate-400">Nenhuma ação registrada ainda.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
              <tr>
                <th className="py-2 pr-4">Quando</th>
                <th className="py-2 pr-4">Quem</th>
                <th className="py-2 pr-4">O quê</th>
                <th className="py-2 pr-4">Aba</th>
                <th className="py-2">Detalhe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {itens.map((item, i) => (
                <tr key={i} className="align-top">
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-400">{item.quando}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#0B2341]">{item.operador}</td>
                  <td className="py-2.5 pr-4">
                    {item.acao}
                    {item.categorias ? <span className="text-slate-500"> ({item.categorias})</span> : null}
                  </td>
                  <td className="py-2.5 pr-4">{item.aba}</td>
                  <td className="py-2.5 text-xs text-slate-500">{item.detalhe}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Cartao>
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
        <Cartao>
          <p className="text-sm text-slate-600">
            A área administrativa ainda não foi configurada. Veja docs/ADMIN.md.
          </p>
        </Cartao>
      </Moldura>
    );
  }

  if (!sessao) {
    return (
      <Moldura>
        <Login
          aviso={erro}
          onEntrar={(nova) => {
            gravarSessao(nova);
            setErro("");
            setSessao(nova);
          }}
        />
      </Moldura>
    );
  }

  const expirou = () => sair(true);

  return (
    <Moldura operador={sessao.operador} onSair={() => sair(false)}>
      {erro && <p className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{erro}</p>}

      {!status ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-[#00AEEF]" />
        </div>
      ) : (
        <div className="space-y-6">
          <Resumo status={status} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0 space-y-6">
              <AdminAtualizarBase
                sessao={sessao}
                anos={status.anos}
                onConcluido={carregarStatus}
                onSessaoExpirada={expirou}
              />
              <Historico itens={status.historico} />
            </div>
            <div className="space-y-6">
              <Bases sessao={sessao} anos={status.anos} onAlterada={carregarStatus} onSessaoExpirada={expirou} />
              <DataAtualizacao
                sessao={sessao}
                atual={status.ultimaAtualizacao}
                onAlterada={carregarStatus}
                onSessaoExpirada={expirou}
              />
              <NovoAno sessao={sessao} anos={status.anos} onAlterada={carregarStatus} onSessaoExpirada={expirou} />
            </div>
          </div>
        </div>
      )}
    </Moldura>
  );
}
