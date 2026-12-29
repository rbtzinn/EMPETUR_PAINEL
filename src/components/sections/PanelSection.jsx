import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import FadeIn from "../ui/FadeIn";
import {
  createDefaultFilters,
  hasActiveFilters,
  INITIAL_QUICK_TABLE_ROWS,
} from "../../constants/dashboard";
import { useProcessedData } from "../../hooks/useProcessedData";
import {
  buildFilterOptions,
  filterRows,
} from "../../utils/dashboardFilters";
import { useLanguage } from "../../contexts/LanguageContext";
import PanelFiltersCard from "./panel/PanelFiltersCard";
import PanelRecordsTable from "./panel/PanelRecordsTable";
import DataLoadErrorScreen from "../layout/painel/DataLoadErrorScreen";

// No celular cada registro ocupa três linhas: mostra menos por vez.
const PASSO =
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
    ? 12
    : INITIAL_QUICK_TABLE_ROWS;

const normalizar = (valor) =>
  String(valor || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export default function PanelSection({ id, csvUrls, lookerShareUrl }) {
  const { data: dados, loading, error, retry } = useProcessedData(csvUrls);
  const [filtros, setFiltros] = useState(createDefaultFilters);
  const [visibleRows, setVisibleRows] = useState(PASSO);
  const [busca, setBusca] = useState("");

  // A busca do topo da página chega por evento (ver Hero).
  useEffect(() => {
    const onBusca = (event) => setBusca(String(event.detail || ""));
    window.addEventListener("painel:busca", onBusca);
    return () => window.removeEventListener("painel:busca", onBusca);
  }, []);
  const { t } = useLanguage();
  const isEnglish = t.locale === "en-US";

  const filtrados = useMemo(() => {
    const porFiltro = filterRows(dados, filtros, {
      allowMacroCycle: false,
      useNormalizedMunicipio: false,
      excludeBlockedTerms: true,
    });
    const termo = normalizar(busca);
    if (!termo) return porFiltro;
    return porFiltro.filter((item) =>
      [item.artista, item.municipio, item.nomeCredor].some((campo) =>
        normalizar(campo).includes(termo)
      )
    );
  }, [dados, filtros, busca]);

  const opcoes = useMemo(
    () =>
      buildFilterOptions(dados, filtros, {
        allowMacroCycle: false,
        useNormalizedMunicipio: false,
        excludeBlockedTerms: true,
      }),
    [dados, filtros]
  );

  const temFiltroAtivo = useMemo(
    () => hasActiveFilters(filtros) || Boolean(busca),
    [filtros, busca]
  );

  useEffect(() => {
    setVisibleRows(PASSO);
  }, [filtrados]);

  const dadosExibidos = useMemo(
    () => filtrados.slice(0, visibleRows),
    [filtrados, visibleRows]
  );
  const aindaTemMaisResultados = filtrados.length > visibleRows;

  if (loading) {
    return (
      <div id={id} className="flex min-h-svh flex-col items-center justify-center bg-white py-32">
        <div className="mb-5 h-10 w-10 animate-spin rounded-full border-[3px] border-[#0B2341]/15 border-t-[#FFC20E]" />
        <p className="hc-text-destaque text-sm font-medium text-[#0B2341]">
          {t.panelSection.loading}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <section id={id}>
        <DataLoadErrorScreen onRetry={retry} compact />
      </section>
    );
  }

  return (
    <section id={id} className="l-secao l-consulta">
      <style>{`
        body.contraste-negativo .hc-tabela-card { background-color: #000 !important; border: 2px solid #ffea00 !important; box-shadow: none !important; }
        body.contraste-negativo .hc-tabela-header th { background-color: #111 !important; color: #ffea00 !important; border-bottom: 2px solid #ffea00 !important; }
        body.contraste-negativo .hc-tabela-linha:hover { background-color: #111 !important; }
        body.contraste-negativo .hc-text-destaque { color: #ffea00 !important; }
        body.contraste-negativo .hc-pilula { background-color: transparent !important; color: #ffea00 !important; border: 1px solid #ffea00 !important; }
        body.contraste-negativo .hc-valor { color: #00ff00 !important; }
        body.contraste-negativo .hc-tabela-header th .lucide,
        body.contraste-negativo .hc-tabela-linha .lucide {
          color: #ffea00 !important;
        }
      `}</style>

      <div className="l-caixa">
        <header className="l-consulta-topo">
          <h2 className="letreiro l-titulo hc-text-destaque">{t.banner.title}</h2>
          <p className="l-apoio">{t.banner.description}</p>
        </header>
        <div className="l-consulta-guia">
          <h3 className="letreiro hc-text-destaque">{t.panelSection.title}</h3>
          <p>{t.panelSection.description}</p>
        </div>

        {busca && (
          <div className="mb-4 flex flex-wrap items-center gap-3 border-l-0 bg-[#0B2341] px-4 py-3 text-white">
            <span className="text-sm text-[#D6E8F4]">
              {t.hero.search.label}:
            </span>
            <span className="font-semibold">“{busca}”</span>
            <button
              type="button"
              onClick={() => setBusca("")}
              className="ml-auto inline-flex items-center gap-1.5 rounded-[3px] border-2 border-white/30 px-3 py-1.5 text-sm font-semibold hover:border-[#FFC20E] hover:bg-[#FFC20E] hover:text-[#0B2341]"
            >
              <X size={16} strokeWidth={2.5} aria-hidden="true" />
              {t.common.clear}
            </button>
          </div>
        )}

        <FadeIn delay={0.08} className="relative z-30 mb-6">
          <PanelFiltersCard
            fields={t.panelSection.filters}
            filtros={filtros}
            setFiltros={setFiltros}
            getOpcoes={(field) => opcoes[field] || []}
            onClear={() => {
              setFiltros(createDefaultFilters());
              setBusca("");
            }}
            lookerShareUrl={lookerShareUrl}
            clearLabel={t.panelSection.clear}
            advancedPanelLabel={t.panelSection.advancedPanel}
          />
        </FadeIn>

        <FadeIn delay={0.14}>
          <PanelRecordsTable
            dadosExibidos={dadosExibidos}
            filtrados={filtrados}
            filtros={filtros}
            temFiltroAtivo={temFiltroAtivo}
            setFiltros={setFiltros}
            t={t}
            isEnglish={isEnglish}
            aindaTemMaisResultados={aindaTemMaisResultados}
            onShowMore={() =>
              setVisibleRows((current) => current + PASSO)
            }
          />
        </FadeIn>
      </div>
    </section>
  );
}
