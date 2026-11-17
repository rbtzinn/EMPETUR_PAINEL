import React, { Suspense, lazy, useMemo, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import Topbar from "./components/layout/Topbar";
import Footer from "./components/layout/Footer";
import CookieConsent from "./components/layout/CookieConsent";
import Acessibilidade from "./components/Acessibilidade/Acessibilidade";
import ModalSugestao from "./components/ui/ModalSugestao";
import BotaoSugestaoFlutuante from "./components/ui/BotaoSugestaoFlutuante";

import Hero from "./components/sections/Hero";
import AberturaCena from "./components/sections/AberturaCena";
import RotaMapa from "./components/sections/RotaMapa";
import Banner from "./components/sections/Banner";
import FilmeFestas from "./components/sections/FilmeFestas";
import FaixaMunicipios from "./components/sections/FaixaMunicipios";
import { useLetreiroMotion } from "./components/motion/useLetreiroMotion";
import PanelSection from "./components/sections/PanelSection";
import InternalControlSection from "./components/sections/InternalControlSection";
import AboutSection from "./components/sections/AboutSection";
import GlossarySection from "./components/sections/GlossarySection";
import ContactSection from "./components/sections/ContactSection";

import { useProcessedData } from "./hooks/useProcessedData";
import { isDisplayableCulturalRow } from "./utils/dashboardFilters";
import { useLanguage } from "./contexts/LanguageContext";
import { ViewModeProvider } from "./contexts/ViewModeContext";

import { FONTE_PADRAO, UPDATE_DATE_URL } from "./config/dataSources";
import MaintenanceScreen from "./components/layout/MaintenanceScreen";

const MODO_MANUTENCAO = import.meta.env.VITE_MODO_MANUTENCAO === "true";

const PainelCompleto = lazy(() => import("./pages/PainelCompleto"));
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

function Home({ csvUrls }) {
  const { data, loading, error } = useProcessedData(csvUrls);

  // Mesma regra de exibição do dashboard, para os números da capa baterem com ele.
  const { t } = useLanguage();
  useLetreiroMotion(!loading, t.locale);

  // Municípios com mais apresentações, para a faixa pintada.
  const municipiosFaixa = useMemo(() => {
    if (loading || error) return [];
    const contagem = new Map();
    data.filter(isDisplayableCulturalRow).forEach((item) => {
      if (!item.municipio) return;
      contagem.set(item.municipio, (contagem.get(item.municipio) || 0) + 1);
    });
    return [...contagem.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
      .map(([nome]) => nome);
  }, [data, loading, error]);

  // Soma liquidada e quantidade de apresentações por município, para a rota.
  const porMunicipio = useMemo(() => {
    const mapa = new Map();
    if (loading || error) return mapa;
    data.filter(isDisplayableCulturalRow).forEach((item) => {
      const chave = item.municipioNormalizado;
      if (!chave) return;
      const atual = mapa.get(chave) || { total: 0, qtd: 0 };
      atual.total += Number(item.valorLiquidado) || 0;
      atual.qtd += 1;
      mapa.set(chave, atual);
    });
    return mapa;
  }, [data, loading, error]);

  const stats = useMemo(() => {
    if (loading || error) {
      return { apresentacoes: null, municipios: null, artistas: null };
    }

    const exibiveis = data.filter(isDisplayableCulturalRow);
    return {
      apresentacoes: exibiveis.length,
      municipios: new Set(exibiveis.map((item) => item.municipioNormalizado)).size,
      artistas: new Set(exibiveis.map((item) => item.artista)).size,
    };
  }, [data, loading, error]);

  return (
    <div className="app min-h-screen bg-white">
      <Topbar lookerShareUrl="/dashboard" />
      <main>
        <AberturaCena
          apresentacoes={stats.apresentacoes}
          municipios={stats.municipios}
          artistas={stats.artistas}
        />
        <Hero
          mostrarPlaca={false}
          apresentacoes={stats.apresentacoes}
          municipios={stats.municipios}
          artistas={stats.artistas}
        />
        <RotaMapa porMunicipio={porMunicipio} />
        <FilmeFestas />
        <Banner image="/images/otimizadas/bannerimage-1600.webp" />
        <PanelSection
          id="painel"
          csvUrls={csvUrls}
          lookerShareUrl="/dashboard"
        />
        <FaixaMunicipios municipios={municipiosFaixa} />
        <InternalControlSection />
        <AboutSection id="sobre" />
        <GlossarySection id="glossario" />
        <ContactSection id="contato" />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  const [isSugestaoOpen, setIsSugestaoOpen] = useState(false);
  const { t } = useLanguage();

  // Área interna: fora do layout público e disponível mesmo em manutenção.
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
    return (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    );
  }

  if (MODO_MANUTENCAO) {
    return (
      <>
        <div id="conteudo-site">
          <MaintenanceScreen />
        </div>
        <Acessibilidade />
      </>
    );
  }

  return (
    <ViewModeProvider>
      <Router>
        <div id="conteudo-site">
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
                <span className="text-lg font-black text-[#0B2341]">
                  {t.dashboard.loading}
                </span>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home csvUrls={FONTE_PADRAO} />} />
              <Route
                path="/dashboard"
                element={
                  <PainelCompleto
                    csvUrls={FONTE_PADRAO}
                    updateDateUrl={UPDATE_DATE_URL}
                  />
                }
              />
            </Routes>
          </Suspense>
        </div>

        <Acessibilidade />
        <CookieConsent />

        <ModalSugestao
          isOpen={isSugestaoOpen}
          onClose={() => setIsSugestaoOpen(false)}
        />

        <BotaoSugestaoFlutuante onOpen={() => setIsSugestaoOpen(true)} />
      </Router>
    </ViewModeProvider>
  );
}

export default App;
