import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "../../contexts/LanguageContext";
import { canonizarMunicipio, normalizarMunicipio } from "../../utils/pernambucoUtils";
import { fotoLeve } from "../../utils/fotos";
import "./rotaMapa.css";

gsap.registerPlugin(ScrollTrigger);

/*
 * Cena "Rota das festas": a tela trava sobre o mapa de Pernambuco e a
 * rolagem desenha uma rota do litoral ao Sertão. Em cada parada o município
 * acende e o cartão mostra a foto, quantas apresentações houve e quanto foi
 * liquidado ali, somando todos os anos da base.
 *
 * Sem movimento (reduzido, sem JS ou alto contraste) a rota aparece inteira
 * e os cartões viram uma lista comum logo abaixo do mapa.
 */

// Mapa já projetado e simplificado (scripts/gerarMapaRota.mjs), ~37 KB com gzip.
const GEO_URL = "/maps/pe-rota.json";
const LARGURA = 1000;
const ALTURA = 470;

const chave = (nome) => normalizarMunicipio(canonizarMunicipio(nome));

const PARADAS = [
  { municipio: "Recife", festa: "PE Meu País no Carnaval", src: "/images/PE Meu País no carnaval RECIFE - Alyne Pinheiro - SecultPE.jpg", credito: "Alyne Pinheiro / SecultPE", foco: "50% 40%" },
  { municipio: "Olinda", festa: "Carnaval de Olinda", src: "/images/Passista Olinda - Arquimedes Santos.jpg", credito: "Arquimedes Santos", foco: "50% 35%" },
  { municipio: "Nazaré da Mata", festa: "Maracatus de baque solto", src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE 2.jpg", credito: "Ray Evllyn / SecultPE", foco: "50% 35%" },
  { municipio: "Bezerros", festa: "Papangus de Bezerros", src: "/images/Papangus BEZERROS - Alyne Pinheiro - SecultPE.jpg", credito: "Alyne Pinheiro / SecultPE", foco: "50% 30%" },
  { municipio: "Caruaru", festa: "Alto do Moura", src: "/images/Alto do Moura - Jorge Pinho.jpg", credito: "Jorge Pinho", foco: "50% 50%" },
  { municipio: "Brejo da Madre de Deus", festa: "Nova Jerusalém", src: "/images/nova Jerusalém - Jorge Pinho.jpg", credito: "Jorge Pinho", foco: "50% 50%" },
  { municipio: "Pesqueira", festa: "Brincantes de Pesqueira", src: "/images/Brincantes PESQUEIRA - Silla Cadengue - Fundarpe.jpg", credito: "Silla Cadengue / Fundarpe", foco: "50% 40%" },
  { municipio: "Petrolina", festa: "Festa em Petrolina", src: "/images/Petrolina - Emerson Leite.jpg", credito: "Emerson Leite", foco: "50% 50%" },
];

// Curva suave entre dois pontos (arco leve, sempre para o mesmo lado).
function arco([x1, y1], [x2, y2], indice) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lado = indice % 2 === 0 ? 1 : -1;
  const curvatura = 0.22 * lado;
  return `M${x1},${y1} Q${mx - dy * curvatura},${my + dx * curvatura} ${x2},${y2}`;
}

export default function RotaMapa({ porMunicipio }) {
  const { t } = useLanguage();
  const secao = useRef(null);
  const palco = useRef(null);
  const [geo, setGeo] = useState(null);

  // Só baixa o mapa quando a cena se aproxima da tela.
  useEffect(() => {
    const el = secao.current;
    if (!el) return undefined;
    let ativo = true;
    const carregar = () =>
      fetch(GEO_URL)
        .then((resposta) => resposta.json())
        .then((json) => ativo && setGeo(json))
        .catch(() => ativo && setGeo(false));

    if (!("IntersectionObserver" in window)) {
      carregar();
      return () => {
        ativo = false;
      };
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          observador.disconnect();
          carregar();
        }
      },
      { rootMargin: "150% 0px" }
    );
    observador.observe(el);
    return () => {
      ativo = false;
      observador.disconnect();
    };
  }, []);

  const mapa = useMemo(() => {
    if (!geo) return null;
    const porChave = new Map(geo.municipios.map((m) => [m.chave, m]));

    const paradas = PARADAS.map((parada) => {
      const m = porChave.get(chave(parada.municipio));
      const [x, y] = m ? m.c : [0, 0];
      return { ...parada, chave: chave(parada.municipio), d: m ? m.d : "", x, y };
    });

    const trechos = paradas.slice(1).map((parada, i) =>
      arco([paradas[i].x, paradas[i].y], [parada.x, parada.y], i)
    );

    return { municipios: geo.municipios, escala: 1 / (geo.escala || 1), paradas, trechos };
  }, [geo]);

  const moeda = useMemo(
    () =>
      new Intl.NumberFormat(t.locale, {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 0,
      }),
    [t.locale]
  );

  // Cena com a tela travada; só monta depois que o mapa existe.
  useLayoutEffect(() => {
    if (!mapa || !secao.current) return undefined;
    const raiz = secao.current;

    const mm = gsap.matchMedia();
    mm.add(
      {
        movimento: "(prefers-reduced-motion: no-preference)",
        celular: "(max-width: 899px)",
      },
      (contexto) => {
        const { movimento, celular } = contexto.conditions;
        if (!movimento || document.body.classList.contains("contraste-negativo")) {
          return undefined;
        }

        const q = gsap.utils.selector(raiz);
        raiz.classList.add("rota--cena");

        const trechos = q("[data-trecho]");
        const pontos = q("[data-ponto]");
        const acesos = q("[data-aceso]");
        const cartoes = q("[data-cartao]");
        const marcadores = q("[data-marcador]");

        trechos.forEach((el) => {
          const comprimento = el.getTotalLength();
          gsap.set(el, { strokeDasharray: comprimento, strokeDashoffset: comprimento });
        });
        gsap.set(pontos, { scale: 0, transformOrigin: "50% 50%" });
        gsap.set(acesos, { opacity: 0 });
        gsap.set(cartoes, { autoAlpha: 0, y: 40 });
        // Câmera: começa perto do litoral e abre até o estado inteiro no Sertão.
        const ZOOMS = [3.4, 3.2, 2.8, 2.3, 2, 1.7, 1.4, 1];
        const camera = mapa.paradas.map((p, i) => {
          const k = ZOOMS[i] ?? 1;
          if (k === 1) return { scale: 1, x: 0, y: 0 };
          const x = gsap.utils.clamp(LARGURA * (1 - k), 0, LARGURA / 2 - k * p.x);
          const y = gsap.utils.clamp(ALTURA * (1 - k), 0, ALTURA / 2 - k * p.y);
          return { scale: k, x, y };
        });
        gsap.set(q("[data-mapa]"), { svgOrigin: "0 0", ...camera[0] });

        const linha = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: raiz,
            start: "top top",
            end: `+=${PARADAS.length * (celular ? 70 : 90)}%`,
            pin: palco.current,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });


        PARADAS.forEach((_, i) => {
          const inicio = i * 1.4;
          if (i > 0) {
            linha.to(q("[data-mapa]"), { ...camera[i], duration: 0.9, ease: "power2.inOut" }, inicio - 0.8);
            linha.to(trechos[i - 1], { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, inicio - 0.5);
            linha.to(cartoes[i - 1], { autoAlpha: 0, y: -30, duration: 0.25 }, inicio - 0.5);
            linha.to(acesos[i - 1], { opacity: 0.35, duration: 0.25 }, inicio - 0.3);
            linha.set(marcadores[i - 1], { attr: { "aria-current": null } }, inicio - 0.3);
          }
          linha
            .to(pontos[i], { scale: 1, duration: 0.2, ease: "back.out(3)" }, inicio)
            .to(acesos[i], { opacity: 1, duration: 0.2 }, inicio)
            .to(cartoes[i], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, inicio + 0.05)
            .set(marcadores[i], { attr: { "aria-current": "step" } }, inicio);
        });

        // folga para ler a última parada
        linha.to({}, { duration: 0.6 });

        // a cena monta depois do mapa carregar: reordena pela posição na página
        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        return () => raiz.classList.remove("rota--cena");
      }
    );

    return () => mm.revert();
  }, [mapa, t.locale]);

  const buscarMunicipio = (municipio) => {
    window.dispatchEvent(new CustomEvent("painel:busca", { detail: municipio }));
    const alvo = document.getElementById("painel");
    if (alvo) {
      const topo = alvo.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: topo, behavior: "smooth" });
    }
  };

  const total = PARADAS.length;

  return (
    <section ref={secao} className="rota" aria-labelledby="rota-titulo">
      <div ref={palco} className="rota-palco">
        <header className="rota-cabecalho">
          <p className="rota-kicker">{t.rota.kicker}</p>
          <h2 id="rota-titulo" className="letreiro rota-titulo">
            {t.rota.title}
          </h2>
          <p className="rota-nota">{t.rota.note}</p>
        </header>

        <div className="rota-mapa-area">
          {mapa ? (
            <svg
              className="rota-svg"
              viewBox={`0 0 ${LARGURA} ${ALTURA}`}
              role="img"
              aria-label={t.rota.mapAria}
            >
              <g data-mapa>
                <g className="rota-municipios" transform={`scale(${mapa.escala})`}>
                  {mapa.municipios.map((m) => (
                    <path key={m.chave} d={m.d} />
                  ))}
                </g>
                <g className="rota-acesos" transform={`scale(${mapa.escala})`}>
                  {mapa.paradas.map((p) => (
                    <path key={p.chave} d={p.d} data-aceso />
                  ))}
                </g>
                <g className="rota-trechos">
                  {mapa.trechos.map((d, i) => (
                    <path key={i} d={d} data-trecho />
                  ))}
                </g>
                <g className="rota-pontos">
                  {mapa.paradas.map((p) => (
                    <g key={p.chave} transform={`translate(${p.x} ${p.y})`}>
                      <g data-ponto>
                        <circle r="6" className="rota-ponto-halo" />
                        <circle r="3" className="rota-ponto" />
                      </g>
                    </g>
                  ))}
                </g>
              </g>
            </svg>
          ) : (
            <div className="rota-svg rota-svg-vazio" aria-hidden="true" />
          )}
        </div>

        <ol className="rota-cartoes">
          {PARADAS.map((parada, i) => {
            const dados = porMunicipio?.get(chave(parada.municipio));
            return (
              <li key={parada.municipio} data-cartao data-marcador className="rota-cartao">
                <figure className="rota-foto">
                  <img
                    src={fotoLeve(parada.src, 800)}
                    alt={parada.festa}
                    width="800"
                    height="533"
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: parada.foco }}
                  />
                  <figcaption>
                    {t.hero.photos.credit}: {parada.credito}
                  </figcaption>
                </figure>
                <div className="rota-cartao-corpo">
                  <p className="rota-parada">
                    {t.rota.stop} {String(i + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
                    <span aria-hidden="true"> · </span>
                    {parada.festa}
                  </p>
                  <h3 className="letreiro rota-municipio">{parada.municipio}</h3>
                  <dl className="rota-numeros">
                    <div>
                      <dt>{t.rota.paid}</dt>
                      <dd className="numero-placa">{dados ? moeda.format(dados.total) : "—"}</dd>
                    </div>
                    <div>
                      <dt>{t.rota.presentations}</dt>
                      <dd className="numero-placa">
                        {dados ? dados.qtd.toLocaleString(t.locale) : "—"}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="rota-botao"
                    onClick={() => buscarMunicipio(parada.municipio)}
                  >
                    {t.rota.cta} {parada.municipio}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
