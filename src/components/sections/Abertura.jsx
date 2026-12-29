import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve } from "../../utils/fotos";
import { irParaPainel } from "../../utils/irParaPainel";
import { criarSombrinha } from "./sombrinha/motor";
import SombrinhaPlana from "./sombrinha/SombrinhaPlana";
import "./abertura.css";

gsap.registerPlugin(ScrollTrigger);

/*
 * Abertura da home: a sombrinha de frevo.
 *   1. Ao carregar, ela abre ao lado do título e da busca.
 *   2. Na rolagem, gira para o outro lado e dá lugar aos três números.
 *   3. O gomo amarelo cresce até tomar a tela e vira o fundo da rota.
 *
 * Sem JS, com movimento reduzido ou em alto contraste, título, busca e números
 * ficam em fluxo normal, todos visíveis.
 */

// cx/cy = centro do recorte na foto; tamanho = fração da altura usada.
const FOTOS = [
  { src: "/images/Passista Olinda - Arquimedes Santos.jpg", cx: 0.63, cy: 0.42, tamanho: 0.84 },
  { src: "/images/Papangus BEZERROS - Alyne Pinheiro - SecultPE.jpg", cx: 0.48, cy: 0.5, tamanho: 1 },
  { src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE.jpg", cx: 0.34, cy: 0.5, tamanho: 0.96 },
  { src: "/images/Carnaval Olinda - Arquimedes Santos.jpg", cx: 0.66, cy: 0.42, tamanho: 0.62 },
];
const CREDITOS = "Arquimedes Santos, Alyne Pinheiro / SecultPE, Ray Evllyn / SecultPE";

const OITAVO = Math.PI / 4;

// Poses da sombrinha, em função do tamanho do palco.
function poses(w, h) {
  const deitado = w >= 900;
  if (deitado) {
    const r = Math.min(h * 0.56, w * 0.36);
    return {
      titulo: { x: 0.8, y: 0.53, raio: r, incX: -0.5, incY: -0.42, giro: OITAVO * -0.3 },
      numeros: { x: 0.2, y: 0.56, raio: Math.min(h * 0.72, w * 0.42), incX: -0.12, incY: 0.34, giro: OITAVO * 4.4 },
    };
  }
  if (h < 700) {
    // Telefone baixo: a sombrinha cede espaço ao título e aos números.
    return {
      titulo: { x: 0.88, y: 0.135, raio: h * 0.105, incX: -0.45, incY: -0.4, giro: OITAVO * -0.3 },
      numeros: { x: 0.5, y: 0.05, raio: h * 0.27, incX: 0.2, incY: 0, giro: OITAVO * 4.4 },
    };
  }
  return {
    titulo: { x: 0.7, y: 0.175, raio: Math.min(w * 0.42, h * 0.165), incX: -0.45, incY: -0.4, giro: OITAVO * -0.3 },
    numeros: { x: 0.5, y: 0.14, raio: Math.min(w * 0.72, h * 0.38), incX: 0.2, incY: 0, giro: OITAVO * 4.4 },
  };
}

// O gomo amarelo (índice 5) aponta para baixo e cobre a tela inteira.
function poseCheia(w, h) {
  const raio = Math.max((h / 2 + (w / 2 + 40) / 0.34) / 0.5, (h / 2 + 60) / 0.22);
  return { x: 0.5, y: 0.5 - (0.5 * raio) / h, raio, incX: 0, incY: 0, giro: OITAVO * 9 };
}

function Numero({ rotulo, valor, sufixo = "", locale }) {
  const texto = valor == null ? "—" : `${valor.toLocaleString(locale)}${sufixo}`;
  return (
    <div data-numero className="ab-numero">
      <dd className="numero-placa">
        <span className="sr-only">{texto}</span>
        <span aria-hidden="true" data-valor={valor ?? undefined} data-sufixo={sufixo}>
          {texto}
        </span>
      </dd>
      <dt>{rotulo}</dt>
    </div>
  );
}

export default function Abertura({ apresentacoes, municipios, artistas }) {
  const { t } = useLanguage();
  const secao = useRef(null);
  const palco = useRef(null);
  const tela = useRef(null);
  const [termo, setTermo] = useState("");
  const [semWebgl, setSemWebgl] = useState(false);

  useLayoutEffect(() => {
    const raiz = secao.current;
    const area = tela.current?.parentElement;
    if (!raiz || !area) return undefined;

    const estado = { aberta: 1, chapado: 0, ...poses(area.clientWidth, area.clientHeight).titulo };
    const larguraFoto = window.innerWidth > 900 ? 1600 : 800;
    const sombrinha = criarSombrinha(
      tela.current,
      FOTOS.map((f) => ({ ...f, url: fotoLeve(f.src, larguraFoto) })),
      estado
    );
    if (!sombrinha) setSemWebgl(true);
    const pedir = () => sombrinha?.pedir();

    let jaAbriu = false;
    let largura = 0;
    let altura = 0;
    let mm = null;

    const montar = () => {
      mm?.revert();
      const p = poses(largura, altura);
      Object.assign(estado, p.titulo, { chapado: 0, aberta: 1 });
      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (document.body.classList.contains("contraste-negativo")) return undefined;
        const q = gsap.utils.selector(raiz);
        raiz.classList.add("ab--cena");

        // Entrada: a sombrinha abre uma única vez.
        if (!jaAbriu && window.scrollY < altura * 0.5) {
          jaAbriu = true;
          gsap.fromTo(
            estado,
            { aberta: 0 },
            { aberta: 1, duration: 1.5, delay: 0.15, ease: "elastic.out(0.7, 0.55)", onUpdate: pedir }
          );
          gsap.fromTo(
            estado,
            { giro: p.titulo.giro - 2.2 },
            { giro: p.titulo.giro, duration: 1.7, delay: 0.1, ease: "power3.out", onUpdate: pedir, overwrite: false }
          );
        }

        const contadores = q("[data-valor], [aria-hidden][data-sufixo]").map((el) => ({ el, p: 0 }));
        const pintar = (c) => {
          const alvo = Number(c.el.dataset.valor);
          if (!c.el.dataset.valor || !Number.isFinite(alvo)) return;
          c.el.textContent = `${Math.round(alvo * c.p).toLocaleString(t.locale)}${c.p >= 1 ? c.el.dataset.sufixo : ""}`;
        };

        const cheia = poseCheia(largura, altura);
        const numeros = q("[data-numero]");
        gsap.set(numeros, { autoAlpha: 0, y: 60 });

        const linha = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: raiz,
            start: "top top",
            end: "+=300%",
            pin: palco.current,
            scrub: 0.7,
            anticipatePin: 1,
            onUpdate: pedir,
          },
          onUpdate: pedir,
        });

        // 1 → 2: o título sai e a sombrinha gira para o outro lado.
        linha
          .to(q("[data-copia]"), { autoAlpha: 0, y: -80, duration: 0.16, ease: "power1.in" }, 0.02)
          .fromTo(estado, { ...p.titulo }, { ...p.numeros, duration: 0.36, ease: "power2.inOut", immediateRender: false }, 0)
          .to(numeros, { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.05, ease: "power2.out" }, 0.24);
        contadores.forEach((c, i) => {
          linha.to(c, { p: 1, duration: 0.18, ease: "power1.out", onUpdate: () => pintar(c) }, 0.24 + i * 0.05);
        });

        // 2 → 3: o gomo amarelo toma a tela.
        linha
          .to(q("[data-numeros]"), { autoAlpha: 0, y: -60, duration: 0.1, ease: "power1.in" }, 0.56)
          .to(q("[data-credito]"), { autoAlpha: 0, duration: 0.05 }, 0.56)
          .to(estado, { giro: cheia.giro, incX: 0, incY: 0, duration: 0.2, ease: "power2.inOut" }, 0.56)
          .to(estado, { x: cheia.x, y: cheia.y, raio: cheia.raio, duration: 0.3, ease: "power3.in" }, 0.56)
          .to(estado, { chapado: 1, duration: 0.12 }, 0.74)
          // a rota já começa a subir por cima daqui em diante
          .to({}, { duration: 0.12 });

        // Leve resposta ao ponteiro, só na parada do título.
        const mover = (e) => {
          if (linha.progress() > 0.01 || e.pointerType === "touch") return;
          gsap.to(estado, {
            incY: p.titulo.incY + (e.clientX / window.innerWidth - 0.5) * 0.3,
            incX: p.titulo.incX + (e.clientY / window.innerHeight - 0.5) * 0.24,
            duration: 0.9,
            ease: "power3.out",
            overwrite: "auto",
            onUpdate: pedir,
          });
        };
        window.addEventListener("pointermove", mover, { passive: true });

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        return () => {
          window.removeEventListener("pointermove", mover);
          raiz.classList.remove("ab--cena");
          gsap.killTweensOf(estado);
          contadores.forEach((c) => {
            c.p = 1;
            pintar(c);
          });
        };
      });
      pedir();
    };

    const observador = new ResizeObserver(([{ contentRect }]) => {
      const w = Math.round(contentRect.width);
      const h = Math.round(contentRect.height);
      if (!w || !h) return;
      // No celular, a barra do navegador muda só um pouco a altura: não refaz a cena.
      const refazer = w !== largura || Math.abs(h - altura) > 120;
      sombrinha?.redimensionar(w, h);
      largura = w;
      altura = h;
      if (refazer) montar();
    });
    observador.observe(area);

    return () => {
      observador.disconnect();
      mm?.revert();
      sombrinha?.destruir();
    };
  }, [t.locale]);

  return (
    <section ref={secao} id="inicio" className="ab hc-dark-surface">
      <div ref={palco} className="ab-palco">
        <div className="ab-tela" aria-hidden="true">
          <canvas ref={tela} />
          {semWebgl && <SombrinhaPlana className="ab-reserva" />}
        </div>

        <div data-copia className="ab-copia">
          <nav aria-label={t.breadcrumb.aria} className="ab-trilha">
            <ol>
              <li>
                <a href="https://www.empetur.pe.gov.br/">{t.breadcrumb.portal}</a>
              </li>
              <li>{t.breadcrumb.transparency}</li>
              <li aria-current="page">{t.breadcrumb.contracts}</li>
            </ol>
          </nav>

          <h1 className="letreiro ab-titulo">
            <span>{t.hero.titlePrefix}</span>
            <span className="ab-subtitulo">{t.hero.titleHighlight}</span>
          </h1>
          <p className="ab-texto">{t.hero.description}</p>

          <form
            role="search"
            className="ab-busca"
            onSubmit={(evento) => {
              evento.preventDefault();
              irParaPainel(termo.trim());
            }}
          >
            <label htmlFor="hero-busca-input" className="sr-only">
              {t.hero.search.label}
            </label>
            <input
              id="hero-busca-input"
              type="search"
              value={termo}
              onChange={(evento) => setTermo(evento.target.value)}
              placeholder={t.hero.search.placeholder}
              autoComplete="off"
            />
            <button type="submit" className="hc-botao-destaque" aria-label={t.hero.search.button}>
              <Search size={22} strokeWidth={2.5} aria-hidden="true" />
              <span className="letreiro">{t.hero.search.button}</span>
            </button>
          </form>

          <p className="ab-rodape">
            <Link to="/dashboard">{t.hero.cta}</Link>
            <span>{t.hero.badge}</span>
          </p>
        </div>

        <dl data-numeros className="ab-numeros">
          <Numero rotulo={t.hero.stats.presentations} valor={apresentacoes} locale={t.locale} />
          <Numero rotulo={t.hero.stats.municipalities} valor={municipios} locale={t.locale} />
          <Numero rotulo={t.hero.stats.artists} valor={artistas} sufixo="+" locale={t.locale} />
        </dl>

        <p data-credito className="ab-credito">
          {t.hero.photos.credit}: {CREDITOS}
        </p>
      </div>
    </section>
  );
}
