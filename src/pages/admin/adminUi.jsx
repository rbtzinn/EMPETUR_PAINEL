import React from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";

// Vocabulário visual da área /admin. Superfície de operação: controles
// padrão, uma família tipográfica (IBM Plex Sans, a do site), números
// tabulares e cor só onde carrega estado ou dado.

export const numero = (valor) => Number(valor || 0).toLocaleString("pt-BR");
export const moeda = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const ESTILO_ADMIN = `
  .adm { --adm-ink:#0B2341; --adm-ink-2:#43546D; --adm-ink-3:#5F6F86; --adm-line:#DCE3EC;
         --adm-ground:#F2F5F9; --adm-panel:#FFFFFF; --adm-accent:#00AEEF; --adm-accent-ink:#0074A3;
         color: var(--adm-ink); background: var(--adm-ground); font-family: "IBM Plex Sans", sans-serif; }
  .adm ::selection { background: rgba(0,174,239,.22); color: #0B2341; }
  .adm .num { font-variant-numeric: tabular-nums; }
  .adm :focus-visible { outline: 2px solid var(--adm-accent); outline-offset: 2px; border-radius: 6px; }
  .adm input::placeholder { color: #66768C; }
  .adm .adm-scroll::-webkit-scrollbar { height: 8px; width: 8px; }
  .adm .adm-scroll::-webkit-scrollbar-thumb { background: #C7D2DF; border-radius: 8px; }
  @keyframes adm-pulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
  .adm .adm-skeleton { background: #E6ECF3; border-radius: 6px; animation: adm-pulse 1.4s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .adm .adm-skeleton { animation: none } }
`;

export function Painel({ titulo, descricao, acao, children, className = "" }) {
  return (
    <section className={`min-w-0 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-panel)] ${className}`}>
      {(titulo || acao) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--adm-line)] px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--adm-ink)]">{titulo}</h2>
            {descricao && <p className="mt-0.5 text-[13px] text-[var(--adm-ink-3)]">{descricao}</p>}
          </div>
          {acao}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

const BOTAO = {
  primario:
    "bg-[#0B2341] text-white hover:bg-[#13365F] active:bg-[#081A31] disabled:bg-[#B9C4D2] disabled:text-white",
  secundario:
    "border border-[var(--adm-line)] bg-white text-[var(--adm-ink)] hover:border-[#B9C6D6] hover:bg-[#F7F9FC] disabled:text-[#9AA7B8]",
  perigo: "bg-[#C92A2A] text-white hover:bg-[#A61E1E] disabled:bg-[#E9B3B3]",
  discreto: "text-[var(--adm-ink-2)] hover:bg-[#EAF0F6] hover:text-[var(--adm-ink)]",
};

export function Botao({ variante = "secundario", carregando = false, className = "", children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || carregando}
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed ${BOTAO[variante]} ${className}`}
    >
      {carregando && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

const AVISO = {
  info: { classe: "bg-[#EAF6FC] text-[#0B4A6B]", Icone: Info },
  alerta: { classe: "bg-[#FFF6E0] text-[#6B4A00]", Icone: AlertTriangle },
  erro: { classe: "bg-[#FDECEC] text-[#8A1C1C]", Icone: XCircle },
  ok: { classe: "bg-[#E8F7EF] text-[#155C3A]", Icone: CheckCircle2 },
};

export function Aviso({ tipo = "info", children }) {
  const { classe, Icone } = AVISO[tipo];
  return (
    <div role={tipo === "erro" ? "alert" : undefined} className={`flex gap-2.5 rounded-lg px-3.5 py-3 text-[13px] leading-relaxed ${classe}`}>
      <Icone className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 space-y-1">{children}</div>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`adm-skeleton ${className}`} aria-hidden="true" />;
}

// Cores fixas por categoria, para a mesma categoria ter sempre a mesma cor.
const CORES_CATEGORIA = [
  [/carnaval/i, "#00AEEF"],
  [/s[ãa]o jo[ãa]o/i, "#F2A900"],
  [/meu pa[ií]s/i, "#7048E8"],
  [/apoio.*empetur/i, "#0B7A5C"],
  [/apoio/i, "#12B886"],
  [/sem categoria/i, "#E03131"],
];

export const corDaCategoria = (nome) =>
  CORES_CATEGORIA.find(([padrao]) => padrao.test(nome))?.[1] || "#8795A9";

// Barra de composição: quanto de cada categoria há no exercício.
export function Composicao({ categorias = {}, altura = "h-2.5", legenda = false }) {
  const itens = Object.entries(categorias).filter(([, qtd]) => qtd > 0);
  const total = itens.reduce((s, [, qtd]) => s + qtd, 0);
  if (!total) return <div className={`${altura} w-full rounded-full bg-[#E6ECF3]`} />;

  return (
    <div className="w-full">
      <div className={`flex ${altura} w-full overflow-hidden rounded-full bg-[#E6ECF3]`}>
        {itens.map(([nome, qtd]) => (
          <span
            key={nome}
            title={`${nome}: ${numero(qtd)} linhas`}
            style={{ width: `${(qtd / total) * 100}%`, backgroundColor: corDaCategoria(nome) }}
            className="h-full border-r border-white/70 last:border-r-0"
          />
        ))}
      </div>
      {legenda && (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--adm-ink-2)]">
          {itens.map(([nome, qtd]) => (
            <li key={nome} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: corDaCategoria(nome) }} />
              {nome} <span className="num text-[var(--adm-ink-3)]">{numero(qtd)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
