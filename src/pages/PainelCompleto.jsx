import React, { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useDashboardData } from "../hooks/useDashboardData";
import {
  canonizarMunicipio,
  normalizarMunicipio,
} from "../utils/pernambucoUtils";
import { createDefaultFilters } from "../constants/dashboard";
import { useLanguage } from "../contexts/LanguageContext";
import { useViewMode } from "../contexts/ViewModeContext";

import { motion, AnimatePresence } from "framer-motion";
import TopbarPainel from "../components/layout/TopbarPainel";
import BIDashboardHeader from "../components/layout/BIDashboardHeader";
import MapaPernambuco from "../components/layout/MapaPernambuco";
import TabelaHistorico from "../components/ui/TabelaHistorico";
import GraficoBarrasNativo from "../components/charts/GraficoBarrasNativo";
import GraficoLinhaNativo from "../components/charts/GraficoLinhaNativo";
import TopArtistasCard from "../components/charts/TopArtistasCard";
import PerguntasCidadaoCard from "../components/charts/PerguntasCidadaoCard";
import MobileDashboardFilterBar from "../components/layout/painel/MobileDashboardFilterBar";
import DataLoadErrorScreen from "../components/layout/painel/DataLoadErrorScreen";
import PainelShell from "../components/layout/painel/PainelShell";
import PainelPadraoLayout from "../components/layout/painel/PainelPadraoLayout";
import DashboardTutorialOverlay from "../components/ui/DashboardTutorialOverlay";

const IndicadoresKPI = lazy(() => import("../components/charts/IndicadoresKPI"));
const TopMunicipiosChart = lazy(() => import("../components/charts/TopMunicipiosChart"));
const DashboardChartCard = lazy(() => import("../components/layout/painel/DashboardChartCard"));
const ModalExportarBIPDF = lazy(() => import("../components/ui/ModalExportarBIPDF"));

const DASHBOARD_TUTORIAL_STORAGE_KEY_STD = "empetur-dashboard-tour-std-v3";
const DASHBOARD_TUTORIAL_STORAGE_KEY_BI = "empetur-dashboard-tour-bi-v3";
const DASHBOARD_TUTORIAL_FORCE_PARAM = "tour";
const FALLBACK_TUTORIAL_TEXTS = {
  dialogAriaLabel: "Dashboard tutorial",
  close: "Fechar",
  next: "Próximo",
  progress: "Etapa {current} de {total}",
  steps: {
    mobile: {
      filters: { title: "", description: "" },
      summary: { title: "", description: "" },
      ranking: { title: "", description: "" },
      artists: { title: "", description: "" },
      table: { title: "", description: "" },
    },
    default: {
      filters: { title: "", description: "" },
      viewMode: { title: "", description: "" },
      summary: { title: "", description: "" },
      map: { title: "", description: "" },
      table: { title: "", description: "" },
    },
    bi: {
      filters: { title: "", description: "" },
      kpis: { title: "", description: "" },
      overview: { title: "", description: "" },
      temporal: { title: "", description: "" },
      spatial: { title: "", description: "" },
      artistsTab: { title: "", description: "" },
      tableTab: { title: "", description: "" },
    },
  },
};

/* ── Tab IDs ── */
const TABS = ["overview", "temporal", "spatial", "artists", "table"];

/* ── Shared fade-in animation for tab panels ── */
const tabPanelVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: "easeOut" } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

export default function PainelCompleto({ csvUrls, updateDateUrl, emAbertura, onLoadingChange }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const { t } = useLanguage();
  const { isBIMode, isMobile } = useViewMode();

  const {
    loading,
    error,
    retry,
    filtros,
    setFiltros,
    temFiltroAtivo,
    filtrados,
    registrosPorCiclo,
    registrosPorMunicipio,
    registrosPorAno,
    dataUltimaAtualizacao: dataAtualizacaoFonte,
    getOpcoes,
  } = useDashboardData(csvUrls, updateDateUrl);
  useLayoutEffect(() => onLoadingChange(loading), [loading, onLoadingChange]);
  const dataUltimaAtualizacao =
    dataAtualizacaoFonte && dataAtualizacaoFonte !== "---"
      ? dataAtualizacaoFonte
      : t.dashboard.header.lastUpdateUnavailable;

  /* ─── Computed datasets ─────────────────────────── */
  const registrosPorMes = useMemo(() => {
    const mapa = {};
    const mesesNomes = {
      "01": "Jan", "02": "Fev", "03": "Mar", "04": "Abr",
      "05": "Mai", "06": "Jun", "07": "Jul", "08": "Ago",
      "09": "Set", "10": "Out", "11": "Nov", "12": "Dez",
    };
    filtrados.forEach((dado) => {
      if (!dado.dataEvento || dado.dataEvento === "---") return;
      const partes = dado.dataEvento.split("/");
      if (partes.length >= 2) {
        const nomeMes = mesesNomes[partes[1]];
        if (nomeMes) mapa[nomeMes] = (mapa[nomeMes] || 0) + 1;
      }
    });
    const mesesOrdem = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    return mesesOrdem.map((mes) => ({ mes, total: mapa[mes] || 0 }));
  }, [filtrados]);

  const registrosPorCredor = useMemo(() => {
    const mapa = {};
    filtrados.forEach((dado) => {
      const credor = dado.nomeCredor || "NÃO IDENTIFICADO";
      if (credor !== "NÃO IDENTIFICADO") mapa[credor] = (mapa[credor] || 0) + 1;
    });
    return Object.entries(mapa)
      .map(([credor, total]) => ({ credor, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [filtrados]);

  /* ─── Filter helpers ──────────────────────────── */
  const limparFiltros = () => setFiltros(createDefaultFilters());

  const normalizarMunicipioParaFiltro = (nome = "") => {
    if (!nome) return "";
    const canonico = canonizarMunicipio(nome);
    if (!canonico || canonico === "NÃO IDENTIFICADO") return "";
    return normalizarMunicipio(canonico);
  };

  const toggleCycleFilter = (value) =>
    setFiltros((cur) => ({ ...cur, ciclo: value === cur.ciclo ? "" : value }));

  const toggleYearFilter = (value) =>
    setFiltros((cur) => ({ ...cur, ano: value === cur.ano ? "" : value }));

  const toggleMonthFilter = (value) =>
    setFiltros((cur) => ({ ...cur, mes: value === cur.mes ? "" : value }));

  const toggleArtistFilter = (value) =>
    setFiltros((cur) => ({ ...cur, artista: value === cur.artista ? "" : value }));

  const toggleCredorFilter = (credor) =>
    setFiltros((cur) => ({ ...cur, nomeCredor: cur.nomeCredor === credor ? "" : credor }));

  /* ─── Tutorial ──────────────────────────────── */
  const handleTourStepChange = (stepIndex) => {
    if (!isBIMode) return;
    // Step 2 → temporal tab, step 3 → spatial, step 4 → artists, step 5 → table
    if (stepIndex === 0) setActiveTab("overview");
    if (stepIndex === 1) setActiveTab("overview");
    if (stepIndex === 2) setActiveTab("temporal");
    if (stepIndex === 3) setActiveTab("spatial");
    if (stepIndex === 4) setActiveTab("artists");
    if (stepIndex === 5) setActiveTab("table");
  };

  useEffect(() => {
    if (emAbertura || loading || error || typeof window === "undefined") return undefined;
    const searchParams = new URLSearchParams(window.location.search);
    const shouldForceTutorial = searchParams.get(DASHBOARD_TUTORIAL_FORCE_PARAM) === "1";
    
    const currentStorageKey = isBIMode 
      ? DASHBOARD_TUTORIAL_STORAGE_KEY_BI 
      : DASHBOARD_TUTORIAL_STORAGE_KEY_STD;

    let shouldSkipTutorial = false;
    try {
      shouldSkipTutorial = window.localStorage.getItem(currentStorageKey) === "done";
    } catch { shouldSkipTutorial = false; }

    if (shouldSkipTutorial && !shouldForceTutorial) {
      setIsTutorialOpen(false);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setIsTutorialOpen(true), 350);
    return () => window.clearTimeout(timeoutId);
  }, [emAbertura, loading, error, isBIMode]);

  const closeTutorial = () => {
    if (typeof window !== "undefined") {
      const currentStorageKey = isBIMode 
        ? DASHBOARD_TUTORIAL_STORAGE_KEY_BI 
        : DASHBOARD_TUTORIAL_STORAGE_KEY_STD;
      try { window.localStorage.setItem(currentStorageKey, "done"); } catch { /* no-op */ }
    }
    setIsTutorialOpen(false);
  };

  const tutorialTexts = t?.dashboard?.tour || FALLBACK_TUTORIAL_TEXTS;

  const tutorialSteps = useMemo(() => {
    if (isMobile) {
      return [
        { target: '[data-tour="filters-mobile"]', title: tutorialTexts.steps.mobile.filters.title, description: tutorialTexts.steps.mobile.filters.description },
        { target: '[data-tour="hero-summary"]', title: tutorialTexts.steps.mobile.summary.title, description: tutorialTexts.steps.mobile.summary.description },
        { target: '[data-tour="ranking-card"]', title: tutorialTexts.steps.mobile.ranking.title, description: tutorialTexts.steps.mobile.ranking.description },
        { target: '[data-tour="artists-card"]', title: tutorialTexts.steps.mobile.artists.title, description: tutorialTexts.steps.mobile.artists.description },
        { target: '[data-tour="history-table"]', title: tutorialTexts.steps.mobile.table.title, description: tutorialTexts.steps.mobile.table.description },
      ];
    }

    if (isBIMode) {
      return [
        { target: '[data-tour="filters-desktop"]', title: tutorialTexts.steps.bi.filters.title, description: tutorialTexts.steps.bi.filters.description },
        { target: '[data-tour="bi-tab-overview"]', title: tutorialTexts.steps.bi.overview?.title || "Visão Geral", description: tutorialTexts.steps.bi.overview?.description || "" },
        { target: '[data-tour="bi-tab-temporal"]', title: tutorialTexts.steps.bi.temporal?.title || "Temporal", description: tutorialTexts.steps.bi.temporal?.description || "" },
        { target: '[data-tour="bi-tab-spatial"]', title: tutorialTexts.steps.bi.spatial?.title || "Territorial", description: tutorialTexts.steps.bi.spatial?.description || "" },
        { target: '[data-tour="bi-tab-artists"]', title: tutorialTexts.steps.bi.artistsTab?.title || "Artistas", description: tutorialTexts.steps.bi.artistsTab?.description || "" },
        { target: '[data-tour="bi-tab-table"]', title: tutorialTexts.steps.bi.tableTab?.title || "Tabela", description: tutorialTexts.steps.bi.tableTab?.description || "" },
      ];
    }

    return [
      { target: '[data-tour="filters-desktop"]', title: tutorialTexts.steps.default.filters.title, description: tutorialTexts.steps.default.filters.description },
      { target: '[data-tour="view-mode-toggle"]', title: tutorialTexts.steps.default.viewMode.title, description: tutorialTexts.steps.default.viewMode.description },
      { target: '[data-tour="hero-summary"]', title: tutorialTexts.steps.default.summary.title, description: tutorialTexts.steps.default.summary.description },
      { target: '[data-tour="map-card"]', title: tutorialTexts.steps.default.map.title, description: tutorialTexts.steps.default.map.description },
      { target: '[data-tour="history-table"]', title: tutorialTexts.steps.default.table.title, description: tutorialTexts.steps.default.table.description },
    ];
  }, [isBIMode, isMobile, tutorialTexts]);

  /* ─── Export ──────────────────────────────────── */
  const handleExportBI = async (mode) => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    // Bibliotecas de PDF são carregadas só no clique, para não pesar a abertura do painel.
    if (mode === "report") {
      const { exportarBIRelatorioPDF } = await import("../utils/exportarBIRelatorioPDF");
      return exportarBIRelatorioPDF({
        filename: t.locale === "en-US" ? `EMPETUR_BI_Report_${dateStamp}.pdf` : `EMPETUR_BI_Relatorio_${dateStamp}.pdf`,
        rows: filtrados,
        filters: filtros,
        fieldLabels: t.dashboard.topbar.fields,
        registrosPorMunicipio,
        registrosPorCiclo,
        registrosPorAno,
        lastUpdate: dataUltimaAtualizacao,
        locale: t.locale,
        texts: {
          badge: t.dashboard.biExport.report.badge,
          title: t.dashboard.header.title,
          description: t.dashboard.header.description,
          sourceLabel: t.dashboard.header.source,
          sourceValue: "e-Fisco PE",
          frequencyLabel: t.dashboard.header.frequency,
          frequencyValue: t.dashboard.header.monthly,
          lastUpdateLabel: t.dashboard.header.lastUpdate,
          generatedLabel: t.dashboard.biExport.report.generatedAt,
          filtersLabel: t.dashboard.biExport.report.filters,
          noFiltersLabel: t.dashboard.biExport.report.noFilters,
          metrics: t.dashboard.biExport.report.metrics,
          sections: t.dashboard.biExport.report.sections,
          recordsSubtitle: t.dashboard.biExport.report.recordsSubtitle,
          emptyRecords: t.dashboard.biExport.report.emptyRecords,
          tableHeaders: {
            artist: t.dashboard.table.headers.artist,
            creditor: t.dashboard.table.headers.creditor,
            municipality: t.dashboard.table.headers.municipality,
            cycle: t.dashboard.table.headers.cycle,
            event: t.dashboard.table.headers.eventDeadline,
            value: t.dashboard.table.headers.value,
          },
          commitmentLabel: t.dashboard.table.commitment,
          deadlineLabel: t.dashboard.table.deadline,
          pendingLabel: t.common.pendingDefinition,
          fallbackLabel: t.common.consultCommitment,
          emptyValue: "---",
          pageLabel: t.dashboard.biExport.report.page,
        },
      });
    }
    const { exportarBIPDF } = await import("../utils/exportarBIPDF");
    return exportarBIPDF({
      elementId: "bi-dashboard-root",
      filename: `EMPETUR_BI_Snapshot_${dateStamp}.pdf`,
      messages: t.dashboard.biExport.errors,
    });
  };

  /* ─── Tab label helper ──────────────────────── */
  const tabLabels = t?.dashboard?.biTabs || {
    overview: "Visão Geral", temporal: "Temporal",
    spatial: "Territorial", artists: "Artistas", table: "Tabela",
  };

  const cardFallback = (
    <div className="h-full min-h-[220px] rounded-xl border border-slate-200 bg-white/70" />
  );

  if (loading) return null;
  if (error) return <DataLoadErrorScreen onRetry={retry} />;

  /* ─── Shared header ──────────────────────────── */
  const sharedHeader = (
    <>
      <TopbarPainel
        filtros={filtros}
        setFiltros={setFiltros}
        getOpcoes={getOpcoes}
        limparFiltros={limparFiltros}
        temFiltroAtivo={temFiltroAtivo}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />
      <MobileDashboardFilterBar
        onOpen={() => setIsMobileMenuOpen(true)}
        temFiltroAtivo={temFiltroAtivo}
        filterLabel={t.dashboard.mobileFilterButton}
        backLabel={t.common.back}
      />
      <BIDashboardHeader dataUltimaAtualizacao={dataUltimaAtualizacao} />
    </>
  );

  /* ══════════════════════════════════════════════
     MODO PADRÃO / MOBILE
  ══════════════════════════════════════════════ */
  const propsLayoutPadrao = {
    filtrados,
    filtros,
    setFiltros,
    temFiltroAtivo,
    registrosPorCiclo,
    registrosPorMunicipio,
    registrosPorAno,
    registrosPorMes,
    registrosPorCredor,
    dataUltimaAtualizacao,
  };

  const tutorial = (
    <DashboardTutorialOverlay
      isOpen={isTutorialOpen && tutorialSteps.length > 0}
      steps={tutorialSteps}
      texts={tutorialTexts}
      onClose={closeTutorial}
    />
  );

  /* ══════════════════════════════════════════════
     MODO PADRÃO NO DESKTOP — navbar + sidebar unidas por curva
  ══════════════════════════════════════════════ */
  if (!isMobile && !isBIMode) {
    return (
      <div className="hc-bg-painel">
        <style>{`body.contraste-negativo .hc-bg-painel { background-color: #000 !important; }`}</style>
        <PainelShell
          filtros={filtros}
          setFiltros={setFiltros}
          getOpcoes={getOpcoes}
          limparFiltros={limparFiltros}
          temFiltroAtivo={temFiltroAtivo}
          dataUltimaAtualizacao={dataUltimaAtualizacao}
        >
          <PainelPadraoLayout {...propsLayoutPadrao} variante="shell" />
        </PainelShell>
        {tutorial}
      </div>
    );
  }

  if (isMobile || !isBIMode) {
    return (
      <div className="hc-bg-painel flex min-h-screen flex-col bg-[#F3F7FA]">
        <style>{`body.contraste-negativo .hc-bg-painel { background-color: #000 !important; }`}</style>
        {sharedHeader}
        <PainelPadraoLayout
          filtrados={filtrados}
          filtros={filtros}
          setFiltros={setFiltros}
          temFiltroAtivo={temFiltroAtivo}
          registrosPorCiclo={registrosPorCiclo}
          registrosPorMunicipio={registrosPorMunicipio}
          registrosPorAno={registrosPorAno}
          registrosPorMes={registrosPorMes}
          registrosPorCredor={registrosPorCredor}
          dataUltimaAtualizacao={dataUltimaAtualizacao}
        />
        <DashboardTutorialOverlay
          isOpen={isTutorialOpen && tutorialSteps.length > 0}
          steps={tutorialSteps}
          texts={tutorialTexts}
          onClose={closeTutorial}
        />
      </div>
    );
  }

  /* ══════════════════════════════════════════════
     MODO BI — Layout com abas
  ══════════════════════════════════════════════ */
  return (
    <div className="hc-bg-painel flex h-screen flex-col overflow-hidden bg-[#F3F7FA]">
      <style>{`
        /* ── Scrollbar fino nos painéis BI ── */
        .bi-scroll::-webkit-scrollbar { width: 4px; height: 4px; }
        .bi-scroll::-webkit-scrollbar-track { background: transparent; }
        .bi-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .bi-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        /* ── Tremor Card fix ── */
        .tremor-Card-root {
          --tw-ring-color: transparent !important;
          --tw-ring-shadow: 0 0 #0000 !important;
          --tw-shadow: 0 1px 3px 0 rgba(11,35,65,0.06), 0 1px 2px -1px rgba(11,35,65,0.06) !important;
          box-shadow: var(--tw-shadow) !important;
          border: 1px solid rgba(226,232,240,0.6) !important;
        }

        /* ── Alto contraste ── */
        body.contraste-negativo .hc-bg-painel { background-color: #000 !important; }
        body.contraste-negativo .bi-content,
        body.contraste-negativo .hc-bi-grid-card,
        body.contraste-negativo .bi-card,
        body.contraste-negativo .tremor-Card-root {
          background: #000 !important;
          border: 1px solid #ffea00 !important;
          color: #ffea00 !important;
          box-shadow: none !important;
        }
        body.contraste-negativo .bi-tab-bar { background: #000 !important; border-color: #ffea00 !important; }
        body.contraste-negativo .bi-tab-btn { color: #ffea00 !important; }
        body.contraste-negativo .bi-tab-btn.active { background: #ffea00 !important; color: #000 !important; }
        body.contraste-negativo .bi-content *,
        body.contraste-negativo .bi-card *,
        body.contraste-negativo .hc-bi-chartcard * {
          color: #ffea00 !important;
          border-color: #ffea00 !important;
        }
        body.contraste-negativo .bi-content :is(button, input, textarea, select) {
          background: #000 !important;
          color: #ffea00 !important;
          border-color: #ffea00 !important;
        }
        body.contraste-negativo .bi-card-accent {
          background: #ffea00 !important;
        }

        /* ── Tab bar layout ── */
        .bi-tab-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(255,255,255,0.75);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid rgba(226,232,240,0.8);
          flex-shrink: 0;
          overflow-x: auto;
          width: 100%;
        }
        .bi-tab-bar::-webkit-scrollbar { height: 0; }

        .bi-tab-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 1;
          gap: 4px;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          border: none;
          background: transparent;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.18s ease;
          letter-spacing: 0.01em;
          position: relative;
        }
        .bi-tab-btn:hover { background: rgba(0,174,239,0.08); color: #0099d6; }
        .bi-tab-btn.active {
          background: #0B2341;
          color: #fff;
          box-shadow: 0 2px 8px rgba(11,35,65,0.18);
        }
        /* ── Content area ── */
        .bi-content {
          flex: 1;
          min-height: 0;
          overflow: hidden;
          padding: 8px;
          background: #EEF4F8;
        }

        /* ── Grid layouts por aba ── */
        /* Overview: 3 colunas */
        .bi-grid-overview {
          display: grid;
          grid-template-columns: 260px 1fr 280px;
          grid-template-rows: 100%;
          gap: 8px;
          height: 100%;
        }
        /* Temporal: 2 colunas (gráficos, detalhes) */
        .bi-grid-temporal {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr 1fr;
          gap: 8px;
          height: 100%;
        }
        .bi-temporal-cycle-card {
          grid-column: 1 / -1;
        }
        /* Spatial: mapa + gráficos */
        .bi-grid-spatial {
          display: grid;
          grid-template-columns: 1fr 320px;
          grid-template-rows: 100%;
          gap: 8px;
          height: 100%;
        }
        /* Artists: artistas + credores */
        .bi-grid-artists {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 100%;
          gap: 8px;
          height: 100%;
        }
        .bi-artists-right {
          display: grid;
          grid-template-rows: minmax(300px, 1fr) minmax(300px, 1fr);
          gap: 8px;
          min-height: 0;
          overflow: hidden;
        }
        /* Table: tela cheia */
        .bi-grid-table {
          display: grid;
          grid-template-columns: 1fr;
          grid-template-rows: 100%;
          gap: 8px;
          height: 100%;
        }

        .bi-col {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 2px;
        }
        .bi-col-noscroll {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 0;
          overflow: hidden;
        }
        .bi-card {
          background: #fff;
          border-radius: 12px;
          border: 1px solid rgba(226,232,240,0.6);
          box-shadow: 0 1px 3px 0 rgba(11,35,65,0.06);
          padding: 12px;
          min-height: 0;
        }
        .bi-card-title {
          font-size: 11px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .bi-card-accent { width: 3px; height: 14px; border-radius: 2px; background: #00AEEF; flex-shrink: 0; }
      `}</style>

      {sharedHeader}

      {/* ── Tab Bar ── */}
      <div className="bi-tab-bar" role="tablist" aria-label="Abas do painel BI">
        {TABS.map((tab) => {
          const icons = {
            overview: "◈",
            temporal: "◷",
            spatial: "◉",
            artists: "♪",
            table: "☰",
          };
          return (
            <button
              key={tab}
              id={`bi-tab-${tab}`}
              data-tour={`bi-tab-${tab}`}
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls={`bi-panel-${tab}`}
              className={`bi-tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
              type="button"
            >
              {icons[tab]}&nbsp;{tabLabels[tab]}
            </button>
          );
        })}
      </div>

      {/* ── Tab Panels ── */}
      <div
        id="bi-dashboard-root"
        className="bi-content"
        aria-label="Conteúdo do painel BI"
      >
        <AnimatePresence mode="wait">

          {/* ══ OVERVIEW ══════════════════════════════ */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              id="bi-panel-overview"
              role="tabpanel"
              aria-labelledby="bi-tab-overview"
              variants={tabPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bi-grid-overview h-full"
            >
              {/* Col Esq: KPIs + Q&A + Top Artistas (preview) */}
              <div className="bi-col bi-scroll" data-tour="bi-kpis">
                <Suspense fallback={cardFallback}>
                  <IndicadoresKPI filtrados={filtrados} filtros={filtros} setFiltros={setFiltros} />
                </Suspense>
                <PerguntasCidadaoCard filtrados={filtrados} t={t} />
                <div className="shrink-0" data-tour="bi-artists">
                  <TopArtistasCard
                    filtrados={filtrados}
                    onFilter={toggleArtistFilter}
                    filtroAtivo={filtros.artista || ""}
                  />
                </div>
              </div>

              {/* Col Centro: Mapa + Tabela */}
              <div className="bi-col-noscroll" data-tour="bi-map">
                <div style={{ flex: "0 0 42%", minHeight: 0, overflow: "hidden" }}>
                  <Suspense fallback={cardFallback}>
                    <MapaPernambuco
                      dados={filtrados}
                      municipioSelecionado={filtros.municipio || ""}
                      onSelectMunicipio={(nome) =>
                        setFiltros((cur) => ({ ...cur, municipio: nome || "" }))
                      }
                    />
                  </Suspense>
                </div>
                <div style={{ flex: "1 1 0", minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column" }} data-tour="bi-table">
                  <TabelaHistorico
                    filtrados={filtrados}
                    filtros={filtros}
                    setFiltros={setFiltros}
                    temFiltroAtivo={temFiltroAtivo}
                    comfortable
                  />
                </div>
              </div>

              {/* Col Dir: Gráficos de Visão Geral */}
              <div className="bi-col bi-scroll" data-tour="bi-right-charts">
                {/* Donut municípios */}
                <div className="flex-1 flex flex-col min-h-[250px]">
                  <Suspense fallback={cardFallback}>
                    <TopMunicipiosChart
                      data={registrosPorMunicipio}
                      onFilter={(nome) =>
                        setFiltros((cur) => ({ ...cur, municipio: normalizarMunicipioParaFiltro(nome) }))
                      }
                      filtroAtivo={filtros.municipio || ""}
                      onExportPDF={() => setIsExportModalOpen(true)}
                    />
                  </Suspense>
                </div>

                {/* Ciclos */}
                <div className="flex-1 flex flex-col min-h-[200px]">
                  <Suspense fallback={cardFallback}>
                    <DashboardChartCard
                      title={t?.dashboard?.charts?.cycleTitle || "Por Ciclo"}
                      tooltip={t?.dashboard?.charts?.cycleTooltip || ""}
                      compact
                    >
                      <GraficoBarrasNativo
                        data={registrosPorCiclo}
                        indice="ciclo"
                        formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                        onClick={toggleCycleFilter}
                        filtroAtivo={filtros.ciclo}
                      />
                    </DashboardChartCard>
                  </Suspense>
                </div>

                {/* Sazonalidade (linha) */}
                <div className="flex-1 flex flex-col min-h-[200px]">
                  <Suspense fallback={cardFallback}>
                    <DashboardChartCard
                      title={t?.dashboard?.charts?.monthTitle || "Sazonalidade Mensal"}
                      tooltip={t?.dashboard?.charts?.monthTooltip || ""}
                      compact
                    >
                      <GraficoLinhaNativo
                        data={registrosPorMes}
                        indice="mes"
                        formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                        onClick={toggleMonthFilter}
                        filtroAtivo={filtros.mes}
                      />
                    </DashboardChartCard>
                  </Suspense>
                </div>
              </div>
            </motion.div>
          )}

          {/* ══ TEMPORAL ══════════════════════════════ */}
          {activeTab === "temporal" && (
            <motion.div
              key="temporal"
              id="bi-panel-temporal"
              role="tabpanel"
              aria-labelledby="bi-tab-temporal"
              variants={tabPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bi-grid-temporal h-full"
            >
              {/* Sazonalidade Mensal — linha */}
              <div className="bi-card flex flex-col">
                <div className="bi-card-title">
                  <div className="bi-card-accent" />
                  {t?.dashboard?.charts?.monthTitle || "Sazonalidade Mensal"}
                </div>
                <div className="flex-1 min-h-0">
                  <GraficoLinhaNativo
                    data={registrosPorMes}
                    indice="mes"
                    formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                    onClick={toggleMonthFilter}
                    filtroAtivo={filtros.mes}
                  />
                </div>
                {filtros.mes && (
                  <p className="mt-1 text-[10px] text-[#00AEEF] font-semibold">
                    ↳ Filtrando por: {filtros.mes} — <button className="underline" onClick={() => toggleMonthFilter(filtros.mes)}>limpar</button>
                  </p>
                )}
              </div>

              {/* Histórico Anual — linha */}
              <div className="bi-card flex flex-col">
                <div className="bi-card-title">
                  <div className="bi-card-accent" />
                  {t?.dashboard?.charts?.yearTitle || "Histórico Anual"}
                </div>
                <div className="flex-1 min-h-0">
                  <GraficoLinhaNativo
                    data={registrosPorAno}
                    indice="ano"
                    formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                    onClick={toggleYearFilter}
                    filtroAtivo={filtros.ano}
                    cor="#7C3AED"
                  />
                </div>
                {filtros.ano && (
                  <p className="mt-1 text-[10px] text-[#7C3AED] font-semibold">
                    ↳ Filtrando por: {filtros.ano} — <button className="underline" onClick={() => toggleYearFilter(filtros.ano)}>limpar</button>
                  </p>
                )}
              </div>

              {/* Ciclos — barras */}
              <div className="bi-card bi-temporal-cycle-card flex flex-col">
                <div className="bi-card-title">
                  <div className="bi-card-accent" style={{ background: "#10b981" }} />
                  {t?.dashboard?.charts?.cycleTitle || "Por Ciclo Cultural"}
                </div>
                <div className="flex-1 min-h-0">
                  <GraficoBarrasNativo
                    data={registrosPorCiclo}
                    indice="ciclo"
                    formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                    onClick={toggleCycleFilter}
                    filtroAtivo={filtros.ciclo}
                  />
                </div>
                {filtros.ciclo && (
                  <p className="mt-1 text-[10px] text-[#10b981] font-semibold">
                    ↳ Filtrando por: {filtros.ciclo} — <button className="underline" onClick={() => toggleCycleFilter(filtros.ciclo)}>limpar</button>
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* ══ SPATIAL / TERRITORIAL ══════════════════ */}
          {activeTab === "spatial" && (
            <motion.div
              key="spatial"
              id="bi-panel-spatial"
              role="tabpanel"
              aria-labelledby="bi-tab-spatial"
              variants={tabPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bi-grid-spatial h-full"
            >
              {/* Mapa */}
              <div className="bi-col-noscroll">
                <Suspense fallback={cardFallback}>
                  <MapaPernambuco
                    dados={filtrados}
                    municipioSelecionado={filtros.municipio || ""}
                    onSelectMunicipio={(nome) =>
                      setFiltros((cur) => ({ ...cur, municipio: nome || "" }))
                    }
                  />
                </Suspense>
              </div>

              {/* Sidebar dir: Donut + barras municípios */}
              <div className="bi-col bi-scroll">
                <div className="flex-1 flex flex-col h-full min-h-0">
                  <Suspense fallback={cardFallback}>
                    <TopMunicipiosChart
                      data={registrosPorMunicipio}
                      onFilter={(nome) =>
                        setFiltros((cur) => ({ ...cur, municipio: normalizarMunicipioParaFiltro(nome) }))
                      }
                      filtroAtivo={filtros.municipio || ""}
                      onExportPDF={() => setIsExportModalOpen(true)}
                    />
                  </Suspense>
                </div>
              </div>
            </motion.div>
          )}

          {/* ══ ARTISTS ═══════════════════════════════ */}
          {activeTab === "artists" && (
            <motion.div
              key="artists"
              id="bi-panel-artists"
              role="tabpanel"
              aria-labelledby="bi-tab-artists"
              variants={tabPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bi-grid-artists h-full"
            >
              {/* Top Artistas */}
              <div className="bi-col bi-scroll">
                <div className="flex-1 h-full min-h-0">
                  <TopArtistasCard
                    filtrados={filtrados}
                    onFilter={toggleArtistFilter}
                    filtroAtivo={filtros.artista || ""}
                    comfortable
                  />
                </div>
              </div>

              {/* Top Credores + Q&A */}
              <div className="bi-artists-right">
                <div className="bi-card flex min-h-0 flex-col">
                  <div className="bi-card-title">
                    <div className="bi-card-accent" style={{ background: "#f59e0b" }} />
                    {t?.dashboard?.charts?.creditorTitle || "Top 5 Credores (Volume)"}
                  </div>
                  <div className="flex-1 min-h-0">
                    <GraficoBarrasNativo
                      data={registrosPorCredor}
                      indice="credor"
                      formatador={(n) => `${n} ${t?.common?.shows || "shows"}`}
                      onClick={toggleCredorFilter}
                      filtroAtivo={filtros.nomeCredor || ""}
                    />
                  </div>
                </div>

                <div className="min-h-0 overflow-hidden">
                  <PerguntasCidadaoCard filtrados={filtrados} t={t} fill />
                </div>
              </div>
            </motion.div>
          )}

          {/* ══ TABLE ═════════════════════════════════ */}
          {activeTab === "table" && (
            <motion.div
              key="table"
              id="bi-panel-table"
              role="tabpanel"
              aria-labelledby="bi-tab-table"
              variants={tabPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bi-grid-table h-full"
            >
              <TabelaHistorico
                filtrados={filtrados}
                filtros={filtros}
                setFiltros={setFiltros}
                temFiltroAtivo={temFiltroAtivo}
                comfortable
              />
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Modal exportação PDF */}
      <Suspense fallback={null}>
        <ModalExportarBIPDF
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          onConfirm={handleExportBI}
        />
      </Suspense>

      <DashboardTutorialOverlay
        isOpen={isTutorialOpen && tutorialSteps.length > 0}
        steps={tutorialSteps}
        texts={tutorialTexts}
        onClose={closeTutorial}
        onStepChange={handleTourStepChange}
        storageKey={isBIMode ? "tutorial_bi_view" : "tutorial_standard_view"}
      />
    </div>
  );
}
