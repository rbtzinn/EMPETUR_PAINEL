import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Municípios que mais receberam apresentações (dados reais), em duas linhas.
// A faixa só anda quando a página rola; parada, fica parada.
export default function FaixaMunicipios({ municipios = [] }) {
  const raiz = useRef(null);

  useLayoutEffect(() => {
    if (!raiz.current || municipios.length === 0) return undefined;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const [ida, volta] = raiz.current.querySelectorAll("[data-trilho]");
      const gatilho = { trigger: raiz.current, start: "top bottom", end: "bottom top", scrub: 0.6 };
      gsap.fromTo(ida, { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: gatilho });
      gsap.fromTo(volta, { xPercent: -30 }, { xPercent: 0, ease: "none", scrollTrigger: { ...gatilho } });
    });
    return () => mm.revert();
  }, [municipios]);

  if (municipios.length === 0) return null;

  const metade = Math.ceil(municipios.length / 2);
  const linhas = [municipios.slice(0, metade), municipios.slice(metade)];

  return (
    <div ref={raiz} aria-hidden="true" className="l-faixa">
      {linhas.map((linha, i) => (
        <div key={i} data-trilho className="letreiro">
          {[...linha, ...linha, ...linha].map((nome, j) => (
            <span key={`${nome}-${j}`}>{nome}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
