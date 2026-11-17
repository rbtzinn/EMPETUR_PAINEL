import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, Database, X } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext";
import LanguageSwitcher from "../../ui/LanguageSwitcher";
import ViewModeToggle from "../../ui/ViewModeToggle";
import PainelFilterFields from "./PainelFilterFields";
import CreditosPainel from "../../ui/CreditosPainel";
import "./painelShell.css";

/*
 * Moldura do modo normal do /dashboard no desktop: navbar azul no topo,
 * sidebar azul à esquerda e as duas unidas por uma curva suave no canto
 * interno. O espaço que sobra é todo do painel. O modo BI não usa isto.
 */

export const SECOES_PAINEL = [
  { id: "painel-resumo", chave: "summary" },
  { id: "painel-mapa", chave: "map" },
  { id: "painel-ranking", chave: "ranking" },
  { id: "painel-mes", chave: "month" },
  { id: "painel-ano", chave: "year" },
  { id: "painel-ciclo", chave: "cycle" },
  { id: "painel-credor", chave: "creditor" },
  { id: "painel-artistas", chave: "artists" },
  { id: "painel-tabela", chave: "table" },
];

function useSecaoAtiva(ids) {
  const [ativa, setAtiva] = useState(ids[0]);

  useEffect(() => {
    const alvos = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!alvos.length || !("IntersectionObserver" in window)) return undefined;

    const visiveis = new Map();
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => visiveis.set(e.target.id, e.isIntersecting));
        const primeira = ids.find((id) => visiveis.get(id));
        if (primeira) setAtiva(primeira);
      },
      // a "linha de leitura" fica logo abaixo da navbar
      { rootMargin: "-96px 0px -55% 0px" }
    );
    alvos.forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, [ids]);

  return ativa;
}

export default function PainelShell({
  filtros,
  setFiltros,
  getOpcoes,
  limparFiltros,
  temFiltroAtivo,
  dataUltimaAtualizacao,
  children,
}) {
  const { t } = useLanguage();
  const textos = t.dashboard.shell;
  const ids = useMemo(() => SECOES_PAINEL.map((s) => s.id), []);
  const ativa = useSecaoAtiva(ids);

  const totalAtivos = Object.values(filtros).filter((valor) => valor !== "").length;

  const irPara = (evento, id) => {
    evento.preventDefault();
    const alvo = document.getElementById(id);
    if (!alvo) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    alvo.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    alvo.focus({ preventScroll: true });
  };

  return (
    <div className="painel-shell">
      <a href="#painel-conteudo" className="painel-shell-pular">
        {textos.skipToContent}
      </a>

      <header className="painel-shell-nav">
        <Link to="/" className="painel-shell-marca" aria-label={t.dashboard.backToSite}>
          <img
            src="/images/otimizadas/empeturlogo-120.webp"
            alt="EMPETUR"
            className="painel-shell-logo"
            width="52"
            height="36"
          />
        </Link>

        <span className="painel-shell-divisor" aria-hidden="true" />

        <p className="painel-shell-titulo">{textos.navTitle}</p>

        <div className="painel-shell-nav-direita">
          <p className="painel-shell-meta">
            <Database aria-hidden="true" size={14} strokeWidth={2.25} />
            <span>e-Fisco PE</span>
            <span className="painel-shell-meta-sep" aria-hidden="true" />
            <CalendarDays aria-hidden="true" size={14} strokeWidth={2.25} />
            <span>
              {t.dashboard.header.lastUpdate}: <strong>{dataUltimaAtualizacao}</strong>
            </span>
          </p>

          <div data-tour="view-mode-toggle" className="painel-shell-toggle">
            <ViewModeToggle />
          </div>

          <LanguageSwitcher theme="dark" />

          <Link to="/" className="painel-shell-voltar">
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={2.25} />
            {t.dashboard.backToSite}
          </Link>
        </div>
      </header>

      <aside className="painel-shell-lateral" aria-label={textos.sidebarAria}>
        <section data-tour="filters-desktop" className="painel-shell-filtros" aria-labelledby="painel-filtros-titulo">
          <div className="painel-shell-filtros-topo">
            <h2 id="painel-filtros-titulo" className="painel-shell-h2">
              {t.dashboard.topbar.title}
            </h2>
            {totalAtivos > 0 && (
              <span className="painel-shell-contador">
                {textos.activeCount.replace("{n}", totalAtivos)}
              </span>
            )}
          </div>

          <PainelFilterFields
            fields={t.dashboard.topbar.fields}
            filtros={filtros}
            setFiltros={setFiltros}
            getOpcoes={getOpcoes}
            className="painel-shell-campos"
            variant="lateral"
          />

          <button
            type="button"
            onClick={limparFiltros}
            disabled={!temFiltroAtivo}
            className="painel-shell-limpar"
          >
            <X aria-hidden="true" size={15} strokeWidth={2.5} />
            {t.dashboard.topbar.clear}
          </button>
        </section>

        <nav className="painel-shell-secoes" aria-labelledby="painel-secoes-titulo">
          <h2 id="painel-secoes-titulo" className="painel-shell-h2">
            {textos.onThisPage}
          </h2>
          <ol>
            {SECOES_PAINEL.map(({ id, chave }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(evento) => irPara(evento, id)}
                  aria-current={ativa === id ? "location" : undefined}
                >
                  {textos.sections[chave]}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <CreditosPainel className="painel-shell-creditos" />
      </aside>

      {/* canto interno: a curva que une a navbar e a sidebar */}
      <span className="painel-shell-curva" aria-hidden="true" />

      <main id="painel-conteudo" tabIndex={-1} className="painel-shell-conteudo">
        {children}
      </main>
    </div>
  );
}
