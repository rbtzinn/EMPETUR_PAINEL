import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Movimento comum da home. As cenas grandes (abertura e rota) cuidam de si;
 * aqui fica só o que elas dividem:
 *   .l-titulo    os títulos sobem de trás de uma linha quando a seção chega
 *   data-girar   gira o desenho (em graus) enquanto ele atravessa a tela
 */
export function useLandingMotion(pronto) {
  useLayoutEffect(() => {
    if (!pronto) return undefined;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray(".l-titulo").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(-10% -5% 110% -5%)", yPercent: 55 },
          {
            clipPath: "inset(-10% -5% -10% -5%)",
            yPercent: 0,
            duration: 1.1,
            ease: "power4.out",
            scrollTrigger: { trigger: el.parentElement, start: "top 82%", once: true },
          }
        );
      });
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
