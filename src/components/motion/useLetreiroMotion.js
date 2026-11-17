import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Camada de movimento da home (mundo "Letreiro de Feira").
 * Tudo nasce visível: o GSAP só anima quando o JS roda e o visitante
 * não pediu movimento reduzido. Os alvos são marcados com data-atributos:
 *   data-pincel   título que se "pinta" da esquerda para a direita ao entrar
 *   data-zoom     imagem que aproxima conforme a rolagem
 *   data-subir    elemento que sobe um pouco mais devagar (paralaxe leve)
 *   data-colar    grupo cujos filhos são "colados" na parede um a um
 *   data-contar   número que conta até o valor de data-contar
 */
export function useLetreiroMotion(ready, locale = "pt-BR") {
  useLayoutEffect(() => {
    if (!ready) return undefined;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray("[data-pincel]").forEach((el) => {
        // O título fica visível até entrar na tela; só então é "repintado".
        ScrollTrigger.create({
          trigger: el,
          start: "top 98%",
          once: true,
          onEnter: () =>
            gsap.fromTo(
              el,
              { clipPath: "inset(-20% 100% -20% -20%)" },
              {
                clipPath: "inset(-20% -20% -20% -20%)",
                duration: 1.1,
                ease: "power3.out",
                clearProps: "clipPath",
              }
            ),
        });
      });

      gsap.utils.toArray("[data-zoom]").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.18 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray("[data-subir]").forEach((el) => {
        const distancia = Number(el.dataset.subir) || 60;
        gsap.fromTo(
          el,
          { y: distancia },
          {
            y: -distancia,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray("[data-colar]").forEach((grupo) => {
        gsap.from(grupo.children, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: grupo, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray("[data-contar]").forEach((el) => {
        const alvo = Number(el.dataset.contar);
        if (!Number.isFinite(alvo)) return;
        const sufixo = el.dataset.sufixo || "";
        const estado = { v: 0 };
        gsap.to(estado, {
          v: alvo,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(estado.v).toLocaleString(locale)}${sufixo}`;
          },
        });
      });

      // A foto do topo aproxima e a placa sobe enquanto o muro sai da tela.
      const hero = document.querySelector("#inicio");
      if (hero) {
        gsap.to("[data-hero-foto] img", {
          scale: 1.22,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-placa]", {
          y: -90,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-titulo]", {
          y: 70,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        });
      }
    });

    // Fotos e dados carregam depois: recalcula as posições quando estabilizar.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const timer = setTimeout(refresh, 600);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, [ready, locale]);
}
