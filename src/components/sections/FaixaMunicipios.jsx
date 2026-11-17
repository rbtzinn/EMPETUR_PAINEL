import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Faixa pintada com os municípios que receberam apresentações (dados reais).
// Ela só anda quando a página rola; parada, fica parada.
export default function FaixaMunicipios({ municipios = [] }) {
  const raiz = useRef(null);

  useLayoutEffect(() => {
    if (!raiz.current || municipios.length === 0) return undefined;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const [ida, volta] = raiz.current.querySelectorAll("[data-trilho]");
      const gatilho = { trigger: raiz.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
      gsap.fromTo(ida, { xPercent: 0 }, { xPercent: -35, ease: "none", scrollTrigger: gatilho });
      gsap.fromTo(volta, { xPercent: -35 }, { xPercent: 0, ease: "none", scrollTrigger: { ...gatilho } });
    });
    return () => mm.revert();
  }, [municipios]);

  if (municipios.length === 0) return null;

  const metade = Math.ceil(municipios.length / 2);
  const linhas = [municipios.slice(0, metade), municipios.slice(metade)];

  return (
    <div
      ref={raiz}
      aria-hidden="true"
      className="faixa overflow-hidden border-y-[3px] border-[#0B2341] bg-[#00AEEF] py-4 text-[#0B2341] md:py-6"
    >
      <style>{`
        body.contraste-negativo .faixa { background: #000 !important; color: #ffea00 !important; border-color: #ffea00 !important; }
      `}</style>
      {linhas.map((linha, i) => (
        <div
          key={i}
          data-trilho
          className={`letreiro flex w-max gap-6 whitespace-nowrap text-[clamp(2.2rem,6vw,4.75rem)] leading-[1.05] ${i === 1 ? "mt-1 text-transparent [-webkit-text-stroke:2px_#0B2341]" : ""}`}
        >
          {[...linha, ...linha, ...linha].map((nome, j) => (
            <span key={`${nome}-${j}`} className="flex items-center gap-6">
              {nome}
              <span className="inline-block h-[0.28em] w-[0.28em] rotate-45 bg-current opacity-70" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
