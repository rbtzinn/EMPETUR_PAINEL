import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Movimento comum da home. As cenas grandes (abertura e rota) cuidam de si;
 * aqui fica só o que elas dividem:
 *   data-girar   gira o desenho (em graus) enquanto ele atravessa a tela
 */
export function useLandingMotion(pronto) {
  useLayoutEffect(() => {
    if (!pronto) return undefined;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray("[data-girar]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotation: 0 },
          {
            rotation: Number(el.dataset.girar) || 90,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          }
        );
      });
    });

    // Fotos e dados carregam depois: recalcula as posições quando estabilizar.
    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener("load", recalcular);
    const espera = setTimeout(recalcular, 600);

    return () => {
      clearTimeout(espera);
      window.removeEventListener("load", recalcular);
      mm.revert();
    };
  }, [pronto]);
}
