import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve, fotoSrcSet } from "../../utils/fotos";


gsap.registerPlugin(ScrollTrigger);

const QUADROS = [
  { src: "/images/PE Meu País no carnaval RECIFE - Alyne Pinheiro - SecultPE.jpg", lugar: "Recife", alt: "PE Meu País no Carnaval do Recife", credito: "Alyne Pinheiro / SecultPE", foco: "50% 40%" },
  { src: "/images/Carnaval Olinda - Arquimedes Santos.jpg", lugar: "Olinda", alt: "Carnaval de Olinda", credito: "Arquimedes Santos", foco: "50% 45%" },
  { src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE.jpg", lugar: "Nazaré da Mata", alt: "Maracatus de Nazaré da Mata", credito: "Ray Evllyn / SecultPE", foco: "50% 35%" },
  { src: "/images/Papangus BEZERROS - Alyne Pinheiro - SecultPE.jpg", lugar: "Bezerros", alt: "Papangus de Bezerros", credito: "Alyne Pinheiro / SecultPE", foco: "50% 30%" },
  { src: "/images/Petrolina - Emerson Leite.jpg", lugar: "Petrolina", alt: "Festa em Petrolina", credito: "Emerson Leite", foco: "50% 50%" },
  { src: "/images/nova Jerusalém - Jorge Pinho.jpg", lugar: "Nova Jerusalém", alt: "Nova Jerusalém", credito: "Jorge Pinho", foco: "50% 50%" },
];

export default function FilmeFestas() {
  const { t } = useLanguage();
  const secao = useRef(null);
  const galeria = useRef(null);

  useLayoutEffect(() => {
    const movimento = gsap.matchMedia();
    movimento.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        galeria.current,
        { clipPath: "inset(0 40%)" },
        {
          clipPath: "inset(0 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: secao.current,
            start: "top 95%",
            end: "top 35%",
            scrub: true,
          },
        }
      );
    });
    return () => movimento.revert();
  }, []);

  return (
    <section
      ref={secao}
      aria-labelledby="festas-titulo"
      className="bg-[#0B2341] px-4 py-12 text-white sm:px-6 md:py-16 lg:px-10"
    >
      <div className="mx-auto max-w-[1400px]">
        <h2 id="festas-titulo" className="letreiro mb-6 text-center text-[clamp(2.25rem,6vw,5.25rem)] md:mb-9">
          {t.filme.title}
        </h2>
        <div ref={galeria} data-galeria-festas className="grid grid-cols-2 gap-1.5 md:grid-cols-3 md:gap-2">
          {QUADROS.map(({ src, lugar, alt, credito, foco }) => (
            <figure key={src} className="flex min-w-0 flex-col border border-white/20 bg-[#071A30]">
              <img
                src={fotoLeve(src, 800)}
                srcSet={fotoSrcSet(src)}
                sizes="(min-width: 768px) 33vw, 50vw"
                alt={alt}
                loading="lazy"
                decoding="async"
                className="block aspect-[4/3] w-full object-cover lg:aspect-[16/10]"
                style={{ objectPosition: foco }}
              />
              <figcaption className="grow border-t border-white/20 px-2.5 py-2 sm:px-4 sm:py-3">
                <span className="letreiro block text-[clamp(1.1rem,3vw,2.1rem)]">{lugar}</span>
                <span className="mt-1 block text-xs leading-snug text-[#D6E8F4]">
                  {t.hero.photos.credit}: {credito}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
