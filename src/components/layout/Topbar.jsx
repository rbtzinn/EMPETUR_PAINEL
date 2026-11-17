import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Menu, X } from "lucide-react";
import ConfirmModal from "../ui/ConfirmModal";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import { useLanguage } from "../../contexts/LanguageContext";
import { topbarContrastStyles } from "./topbar/topbarStyles";
import TopbarBrand from "./topbar/TopbarBrand";
import { TopbarDesktopNav } from "./topbar/TopbarNavLinks";
import TopbarMenuDropdown from "./topbar/TopbarMenuDropdown";

export default function Topbar({ lookerShareUrl }) {
  const [activeSection, setActiveSection] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -25% 0px", threshold: [0.3] }
    );

    const sectionsToObserve = ["inicio", "painel", "gestao", "sobre", "glossario", "contato"];
    const timeoutId = setTimeout(() => {
      sectionsToObserve.forEach((id) => {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  const navigateToSection = (id) => {
    setIsMenuOpen(false);
    const targetElement = document.getElementById(id);

    if (!targetElement) return;

    const headerOffset = 100;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({ top: offsetPosition, behavior: "smooth" });
  };

  const scrollToSection = (event, id) => {
    event.preventDefault();
    navigateToSection(id);
  };

  return (
    <>
      <style>{`
        ${topbarContrastStyles}
      `}</style>

      <div className="fixed left-0 right-0 top-0 z-[120]">
        <div className="relative w-full">
          <header
            className={`hc-topbar w-full border-b-[3px] border-[#00AEEF] bg-[#0B2341] transition-[padding] duration-300 ${
              scrolled ? "py-2" : "py-3 sm:py-4"
            }`}
          >
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <div className="flex items-center justify-between gap-2">
              <TopbarBrand
                scrolled={scrolled}
                onOpenModal={() => setIsModalOpen(true)}
                transparency={t.topbar.transparency}
                officialPanel={t.topbar.officialPanel}
              />

              <div className="flex items-center gap-2 sm:gap-4">
                <TopbarDesktopNav
                  links={t.topbar.navLinks}
                  activeSection={activeSection}
                  onNavigate={scrollToSection}
                />

                <LanguageSwitcher className="hidden lg:inline-flex" />

                <Link
                  to={lookerShareUrl}
                  className="hc-topbar-btn letreiro hidden items-center gap-2 rounded-[3px] bg-[#00AEEF] px-5 py-2.5 text-lg text-[#0B2341] transition-colors hover:bg-white sm:flex"
                >
                  {t.topbar.accessData}
                  <ExternalLink size={16} strokeWidth={2.5} />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsMenuOpen((open) => !open)}
                  aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
                  aria-expanded={isMenuOpen}
                  className="hc-topbar-btn flex h-11 w-11 items-center justify-center rounded-[3px] border-2 border-white/25 text-white transition-colors hover:border-[#00AEEF] hover:bg-[#00AEEF] hover:text-[#0B2341]"
                >
                  {isMenuOpen ? (
                    <X size={20} strokeWidth={2.5} />
                  ) : (
                    <Menu size={20} strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>

            </div>
          </header>

          <TopbarMenuDropdown
            isOpen={isMenuOpen}
            navLinks={t.topbar.navLinks}
            activeSection={activeSection}
            onNavigate={scrollToSection}
            lookerShareUrl={lookerShareUrl}
            accessPanelLabel={t.topbar.accessPanel}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsModalOpen(false);
          window.open("https://www.empetur.pe.gov.br/", "_self");
        }}
      />
    </>
  );
}
