import { useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve, fotoSrcSet } from "../../utils/fotos";

const QUADROS = [
  { src: "/images/Carnaval Olinda - Arquimedes Santos.jpg", lugar: "Olinda", alt: "Carnaval de Olinda", credito: "Arquimedes Santos", foco: "62% 45%" },
  { src: "/images/Papangus BEZERROS - Alyne Pinheiro - SecultPE.jpg", lugar: "Bezerros", alt: "Papangus de Bezerros", credito: "Alyne Pinheiro / SecultPE", foco: "48% 40%" },
  { src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE.jpg", lugar: "Nazaré da Mata", alt: "Maracatus de Nazaré da Mata", credito: "Ray Evllyn / SecultPE", foco: "32% 45%" },
  { src: "/images/PE Meu País no carnaval RECIFE - Alyne Pinheiro - SecultPE.jpg", lugar: "Recife", alt: "PE Meu País no Carnaval do Recife", credito: "Alyne Pinheiro / SecultPE", foco: "50% 30%" },
  { src: "/images/Petrolina - Emerson Leite.jpg", lugar: "Petrolina", alt: "Festa em Petrolina", credito: "Emerson Leite", foco: "50% 50%" },
  { src: "/images/nova Jerusalém - Jorge Pinho.jpg", lugar: "Nova Jerusalém", alt: "Nova Jerusalém", credito: "Jorge Pinho", foco: "50% 50%" },
];

/*
 * Seis festas lado a lado, como os gomos da sombrinha: a escolhida abre e as
 * outras fecham. No celular viram uma fila que corre para o lado, todas abertas.
 */
export default function FilmeFestas() {
  const { t } = useLanguage();
  const [aberta, setAberta] = useState(0);

  return (
    <section aria-labelledby="festas-titulo" className="l-festas">
      <h2 id="festas-titulo" className="letreiro l-titulo l-caixa">
        {t.filme.title}
      </h2>
      <ul className="l-gomos">
        {QUADROS.map(({ src, lugar, alt, credito, foco }, i) => (
          <li key={src} className={`l-gomo ${i === aberta ? "l-gomo--aberto" : ""}`}>
            <button
              type="button"
              aria-pressed={i === aberta}
              onClick={() => setAberta(i)}
              onFocus={() => setAberta(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setAberta(i)}
            >
              <img
                src={fotoLeve(src, 800)}
                srcSet={fotoSrcSet(src)}
                sizes="(min-width: 900px) 60vw, 80vw"
                alt={alt}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: foco }}
              />
              <span className="l-gomo-legenda">
                <span className="letreiro">{lugar}</span>
                <span className="l-gomo-credito">
                  {t.hero.photos.credit}: {credito}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
