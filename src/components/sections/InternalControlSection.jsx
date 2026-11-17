import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";


export default function InternalControlSection() {
  const { t } = useLanguage();

  return (
    <section
      id="gestao"
      className="relative overflow-hidden bg-[#0B2341] py-20 text-white md:py-28"
    >
      <style>{`
        body.contraste-negativo .hc-gestao-glow { display: none !important; }
        body.contraste-negativo .hc-gestao-card { background: #000 !important; border: 2px solid #ffea00 !important; }
        body.contraste-negativo .hc-icon-wrapper { background-color: #000 !important; border: 1px solid #ffea00 !important; }
        body.contraste-negativo .hc-icon-wrapper .hc-icon { color: #ffea00 !important; }
      `}</style>

      <div className="relative z-10 mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="lg:col-span-4">
          <img
            src="images/controleinternologo.png"
            alt="AECI EMPETUR"
            className="hc-gestao-card mb-8 h-16 object-contain filter brightness-0 invert md:h-20"
          />
          <h2 data-pincel className="letreiro letreiro-sombra text-[clamp(2.6rem,6vw,5rem)] text-white hc-text-destaque">
            {t.footer.badge}
          </h2>
          <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-[#B9D8EC] hc-text-desc">
            {t.internalControl.footer}
          </p>
        </div>

        <ol className="border-t-[3px] border-white lg:col-span-8">
          {t.internalControl.steps.map((step) => (
            <li
              key={step.title}
              className="hc-gestao-card grid gap-3 border-b-2 border-dotted border-white/30 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10"
            >
              <h3 className="letreiro text-[2rem] text-white hc-text-destaque md:text-[2.4rem]">
                {step.title}
              </h3>
              <p className="max-w-[60ch] text-[15px] leading-relaxed text-[#D6E8F4] hc-text-desc md:text-base">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
