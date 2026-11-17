import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve, fotoTela } from "../../utils/fotos";
import "./aberturaCena.css";

gsap.registerPlugin(ScrollTrigger);

/*
 * Abertura da home, em duas cenas com a tela travada (pin):
 *   1. O título vira uma janela: a foto da festa aparece dentro das letras
 *      e, com a rolagem, as letras crescem até a foto ocupar a tela.
 *   2. A foto escurece e sobe o quadro de números, com plaquinhas que viram
 *      (split-flap) até os valores reais calculados dos dados.
 *
 * O HTML nasce no estado final (foto inteira e números visíveis). O GSAP só
 * monta as cenas quando o visitante não pediu movimento reduzido; sem JS,
 * com movimento reduzido ou em alto contraste, a abertura é estática.
 */

// Foto em 1800 px (a de Olinda tinha só 1024 px e borrava em tela cheia).
const FOTO = {
  src: "/images/Brincantes PESQUEIRA - Silla Cadengue - Fundarpe 2.jpg",
  alt: "Brincantes de Pesqueira",
  credito: "Silla Cadengue / Fundarpe",
};

function dividirTitulo(titulo) {
  const corte = titulo.lastIndexOf(" ");
  if (corte <= 0) return [titulo];
  return [titulo.slice(0, corte), titulo.slice(corte + 1)];
}

function formatar(valor, locale, sufixo = "") {
  return `${Math.round(valor).toLocaleString(locale)}${sufixo}`;
}

// Uma linha do quadro: rótulo, pontilhado e plaquinhas, uma por caractere.
function LinhaQuadro({ rotulo, valor, sufixo = "", locale }) {
  const final = valor == null ? "—" : formatar(valor, locale, sufixo);

  return (
    <div className="abertura-linha">
      <dt className="abertura-rotulo">{rotulo}</dt>
      <span className="pontilhado" aria-hidden="true" />
      <dd className="abertura-valor">
        <span className="sr-only">{final}</span>
        <span
          className="abertura-plaquinhas"
          aria-hidden="true"
          data-flap-alvo={valor ?? undefined}
          data-flap-sufixo={sufixo}
        >
          {[...final].map((caractere, indice) => (
            <span
              key={indice}
              className={`plaquinha${/\d/.test(caractere) ? "" : " plaquinha-sinal"}`}
            >
              {caractere}
            </span>
          ))}
        </span>
      </dd>
    </div>
  );
}

export default function AberturaCena({ apresentacoes, municipios, artistas }) {
  const { t } = useLanguage();
  const secao = useRef(null);
  const palco = useRef(null);
  const svgRef = useRef(null);
  const [tela, setTela] = useState({ w: 1600, h: 900 });

  const linhas = useMemo(() => dividirTitulo(t.hero.titlePrefix), [t.hero.titlePrefix]);

  // O SVG da máscara acompanha o tamanho real do palco (sem cortar letras no celular).
  useEffect(() => {
    const el = palco.current;
    if (!el) return undefined;
    const medir = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width && height) setTela({ w: Math.round(width), h: Math.round(height) });
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  // Ajusta o título para caber em ~88% da largura e ~62% da altura do palco.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    let cancelado = false;

    const ajustar = () => {
      if (cancelado) return;
      const grupos = svg.querySelectorAll("[data-titulo-base]");
      const referencia = grupos[0];
      if (!referencia) return;
      grupos.forEach((g) => g.removeAttribute("transform"));
      const caixa = referencia.getBBox();
      if (!caixa.width || !caixa.height) return;
      const escala = Math.min((tela.w * 0.88) / caixa.width, (tela.h * 0.62) / caixa.height);
      const cx = caixa.x + caixa.width / 2;
      const cy = caixa.y + caixa.height / 2;
      const transformacao = `translate(${tela.w / 2} ${tela.h / 2}) scale(${escala}) translate(${-cx} ${-cy})`;
      grupos.forEach((g) => g.setAttribute("transform", transformacao));
    };

    ajustar();
    if (document.fonts?.ready) document.fonts.ready.then(ajustar);
    return () => {
      cancelado = true;
    };
  }, [tela, linhas]);

  // Cenas com a tela travada.
  useLayoutEffect(() => {
    const raiz = secao.current;
    if (!raiz) return undefined;

    const mm = gsap.matchMedia();
    mm.add(
      {
        movimento: "(prefers-reduced-motion: no-preference)",
        celular: "(max-width: 767px)",
      },
      (contexto) => {
        const { movimento, celular } = contexto.conditions;
        if (!movimento || document.body.classList.contains("contraste-negativo")) {
          return undefined;
        }

        const q = gsap.utils.selector(raiz);
        const placas = q("[data-flap-alvo]");
        const locale = t.locale;

        // Estado inicial das cenas (o HTML guarda o estado final).
        gsap.set(q("[data-zoom-letras]"), { scale: 1, svgOrigin: `${tela.w / 2} ${tela.h / 2}` });
        gsap.set(q("[data-janela-cheia]"), { opacity: 0 });
        gsap.set(q("[data-foto-mascara]"), { scale: 1.1, svgOrigin: `${tela.w / 2} ${tela.h / 2}` });
        gsap.set(q("[data-sombra-titulo]"), { opacity: 1 });
        gsap.set(q("[data-escurecer]"), { opacity: 0 });
        gsap.set(q("[data-quadro]"), { yPercent: 40, opacity: 0 });
        gsap.set(q("[data-quadro-linha]"), { opacity: 0, x: -24 });
        gsap.set(q("[data-credito]"), { opacity: 0 });

        // O alvo é lido na hora: os dados podem chegar depois da cena montada.
        const contadores = placas.map((el) => ({ el, p: 0, ultimo: "" }));

        // Mostra o número atual nas plaquinhas; a que mudou "vira".
        const pintar = (c) => {
          const alvo = Number(c.el.dataset.flapAlvo);
          if (!c.el.dataset.flapAlvo || !Number.isFinite(alvo)) return;
          const sufixo = c.el.dataset.flapSufixo || "";
          const v = alvo * c.p;
          const final = formatar(alvo, locale, sufixo);
          const atual = formatar(v, locale, c.p >= 1 ? sufixo : "").padStart(final.length, " ");
          if (atual === c.ultimo) return;
          const filhos = c.el.children;
          for (let i = 0; i < filhos.length; i += 1) {
            const novo = atual[i] ?? " ";
            if (filhos[i].textContent !== novo) {
              filhos[i].textContent = novo;
              filhos[i].classList.remove("virando");
              // força o reinício da animação de virar
              void filhos[i].offsetWidth;
              filhos[i].classList.add("virando");
            }
          }
          c.ultimo = atual;
        };
        contadores.forEach(pintar);

        const linha = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: raiz,
            start: "top top",
            end: celular ? "+=170%" : "+=240%",
            pin: palco.current,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });

        // Cena 1: as letras abrem a janela para a festa.
        linha
          .to(q("[data-sombra-titulo]"), { opacity: 0, duration: 0.12 }, 0.04)
          .to(q("[data-zoom-letras]"), { scale: celular ? 14 : 18, duration: 0.42, ease: "power2.in" }, 0)
          .to(q("[data-foto-mascara]"), { scale: 1, duration: 0.42, ease: "power1.out" }, 0)
          .to(q("[data-janela-cheia]"), { opacity: 1, duration: 0.14 }, 0.26)
          .to(q("[data-credito]"), { opacity: 1, duration: 0.08 }, 0.38);

        // Cena 2: a foto escurece e o quadro de números sobe.
        linha
          .to(q("[data-escurecer]"), { opacity: 1, duration: 0.1 }, 0.44)
          .to(q("[data-quadro]"), { yPercent: 0, opacity: 1, duration: 0.12, ease: "power2.out" }, 0.48)
          .to(q("[data-quadro-linha]"), { opacity: 1, x: 0, duration: 0.08, stagger: 0.05, ease: "power2.out" }, 0.54);

        contadores.forEach((c, indice) => {
          linha.to(
            c,
            {
              p: 1,
              duration: 0.26,
              ease: "power1.out",
              onUpdate: () => pintar(c),
            },
            0.58 + indice * 0.05
          );
        });

        // pequena folga no fim para ler os números antes de destravar
        linha.to({}, { duration: 0.08 });

        // Outras cenas podem ter montado antes: reordena pela posição na página.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        return () => {
          q(".plaquinha").forEach((el) => el.classList.remove("virando"));
        };
      }
    );

    return () => mm.revert();
  }, [tela.w, tela.h, t.locale]);

  const pularAbertura = (evento) => {
    evento.preventDefault();
    const alvo = document.getElementById("inicio");
    if (!alvo) return;
    window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
    document.getElementById("hero-busca-input")?.focus({ preventScroll: true });
  };

  const { w, h } = tela;

  return (
    <section ref={secao} className="abertura" aria-label={t.abertura.aria}>
      <a href="#inicio" onClick={pularAbertura} className="abertura-pular">
        {t.abertura.skip}
      </a>

      <div ref={palco} className="abertura-palco">
        <svg
          ref={svgRef}
          className="abertura-svg"
          viewBox={`0 0 ${w} ${h}`}
          width={w}
          height={h}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <mask id="abertura-mascara" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
              <rect x="0" y="0" width={w} height={h} fill="black" />
              <g data-zoom-letras>
                <g data-titulo-base>
                  {linhas.map((texto, i) => (
                    <text key={texto} x="0" y={i * 0.92 * 100} className="abertura-letras" fontSize="100" fill="white">
                      {texto}
                    </text>
                  ))}
                </g>
              </g>
              <rect data-janela-cheia x="0" y="0" width={w} height={h} fill="white" />
            </mask>
          </defs>

          {/* sombra ciano das letras, como nas placas pintadas */}
          <g data-sombra-titulo>
            <g data-titulo-base>
              {linhas.map((texto, i) => (
                <text
                  key={texto}
                  x="3.5"
                  y={i * 0.92 * 100 + 3.5}
                  className="abertura-letras abertura-sombra"
                  fontSize="100"
                >
                  {texto}
                </text>
              ))}
            </g>
          </g>

          <g mask="url(#abertura-mascara)">
            <rect className="abertura-fundo-letras" x="0" y="0" width={w} height={h} />
            <image
              data-foto-mascara
              className="abertura-foto"
              href={w > 600 ? fotoTela(FOTO.src) : fotoLeve(FOTO.src, 1600)}
              x="0"
              y="0"
              width={w}
              height={h}
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
        </svg>

        <div data-escurecer className="abertura-escurecer" aria-hidden="true" />

        <p data-credito className="abertura-credito">
          <span className="sr-only">{FOTO.alt}. </span>
          {t.hero.photos.credit}: {FOTO.credito}
        </p>

        <div data-quadro className="abertura-quadro">
          <dl className="abertura-tabua">
            <div data-quadro-linha>
              <LinhaQuadro rotulo={t.hero.stats.presentations} valor={apresentacoes} locale={t.locale} />
            </div>
            <div data-quadro-linha>
              <LinhaQuadro rotulo={t.hero.stats.municipalities} valor={municipios} locale={t.locale} />
            </div>
            <div data-quadro-linha>
              <LinhaQuadro rotulo={t.hero.stats.artists} valor={artistas} sufixo="+" locale={t.locale} />
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
