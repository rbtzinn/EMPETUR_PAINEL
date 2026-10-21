import React, { Suspense, lazy, useMemo, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import Topbar from "./components/layout/Topbar";
import Footer from "./components/layout/Footer";
import CookieConsent from "./components/layout/CookieConsent";
import Acessibilidade from "./components/Acessibilidade/Acessibilidade";
import ModalSugestao from "./components/ui/ModalSugestao";
import BotaoSugestaoFlutuante from "./components/ui/BotaoSugestaoFlutuante";

import Hero from "./components/sections/Hero";
import Banner from "./components/sections/Banner";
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
    <div className="app min-h-screen bg-[#F8FAFC]">
      <Topbar lookerShareUrl="/dashboard" />
      <main>
        <Hero
          apresentacoes={stats.apresentacoes}
          municipios={stats.municipios}
          artistas={stats.artistas}
        />
        <Banner image="/images/bannerImage.jpg" />
        <PanelSection
          id="painel"
          csvUrls={csvUrls}
          lookerShareUrl="/dashboard"
        />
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
        <MaintenanceScreen />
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
