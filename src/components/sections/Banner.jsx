import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";

export default function Banner({ image }) {
  const { t } = useLanguage();

  return (
    <section className="bg-white px-4 pt-16 sm:px-6 md:pt-24 lg:px-10">
      <style>{`
        body.contraste-negativo .hc-banner-container { background: #000 !important; border: 2px solid #ffea00 !important; box-shadow: none !important; }
        body.contraste-negativo .hc-banner-gradient { display: none !important; }
        body.contraste-negativo .hc-banner-chip { background: transparent !important; color: #ffea00 !important; border: 1px solid #ffea00 !important; }
      `}</style>

      <div className="hc-banner-container mx-auto grid max-w-[1400px] items-stretch gap-0 border-y-2 border-[#0B2341] md:grid-cols-12">
        <div className="flex flex-col justify-center py-10 md:col-span-7 md:py-14 md:pr-12">
          <h2 data-pincel className="hc-text-destaque letreiro letreiro-sombra text-[clamp(2.4rem,6vw,4.75rem)] text-[#0B2341] whitespace-pre-line">
            {t.banner.title}
          </h2>
          <p className="hc-text-desc mt-5 max-w-[48ch] text-base leading-relaxed text-[#42536b] md:text-lg">
            {t.banner.description}
          </p>
          <ul data-colar className="mt-7 flex flex-wrap gap-2">
            {t.banner.chips.map((chip) => (
              <li
                key={chip}
                className="hc-banner-chip rounded-[3px] bg-[#0B2341] px-3.5 py-2 text-sm font-semibold text-white"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>
        <div className="hc-banner-gradient relative min-h-[240px] overflow-hidden md:col-span-5 md:min-h-0">
          <img
            src={image}
            alt={t.banner.imageAlt}
            loading="lazy"
            decoding="async"
            data-zoom
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
