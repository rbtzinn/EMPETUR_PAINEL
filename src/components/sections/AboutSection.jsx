import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import GovernancaModal from "../ui/GovernancaModal";
import { useLanguage } from "../../contexts/LanguageContext";


export default function AboutSection({ id }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <section
      id={id}
      className="relative overflow-hidden bg-white py-20 md:py-28"
      aria-label={t.about.aria}
    >
      <GovernancaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <style>{`
        body.contraste-negativo .hc-sobre-bg { display: none !important; }
        body.contraste-negativo .hc-botao-borda { border: 2px solid #ffea00 !important; color: #ffea00 !important; background: transparent !important; }
        body.contraste-negativo .hc-botao-borda:hover { background: #ffea00 !important; color: #000 !important; }
        body.contraste-negativo #sobre .hc-icon-wrapper { background-color: #000 !important; border: 1px solid #ffea00 !important; }
        body.contraste-negativo #sobre .hc-icon-wrapper .lucide { color: #ffea00 !important; }

        @media (max-width: 640px) {
          #sobre .max-w-2xl { text-align: center; }
          #sobre .hc-card { text-align: center; align-items: center; margin: 0 auto; }
        }
      `}</style>

      <div className="relative z-10 mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="lg:col-span-5">
          <h2 data-pincel className="letreiro letreiro-sombra max-w-full text-[clamp(2.6rem,5.6vw,4.6rem)] text-[#0B2341] hc-text-destaque">
            {t.about.title}
          </h2>
          <p className="mt-6 max-w-[44ch] text-lg leading-8 text-[#42536b] hc-text-desc">
            {t.about.description}
          </p>
        </div>

        <ul className="border-t-[3px] border-[#0B2341] lg:col-span-7">
          {t.about.cards.map((card, index) => {
            const isHighlight = index === t.about.cards.length - 1;
            return (
              <li
                key={card.title}
                className={`hc-card grid gap-3 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 ${
                  isHighlight
                    ? "mt-6 rounded-[3px] bg-[#0B2341] px-6 md:px-8"
                    : "border-b-2 border-dotted border-[#0B2341]/30"
                }`}
              >
                <h3 className={`letreiro text-[2rem] hc-text-destaque md:text-[2.4rem] ${isHighlight ? "text-white" : "text-[#0B2341]"}`}>
                  {card.title}
                </h3>
                <div>
                  <p className={`max-w-[60ch] text-[15px] leading-relaxed hc-text-desc md:text-base ${isHighlight ? "text-[#D6E8F4]" : "text-[#42536b]"}`}>
                    {card.desc}
                  </p>
                  {isHighlight && (
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="hc-botao-borda letreiro mt-6 inline-flex items-center gap-3 rounded-[3px] bg-[#00AEEF] px-5 py-3 text-xl text-[#0B2341] transition-colors hover:bg-white"
                    >
                      {t.about.cta}
                      <ArrowRight strokeWidth={2.5} className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
