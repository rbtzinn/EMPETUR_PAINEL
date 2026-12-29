import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve, fotoSrcSet } from "../../utils/fotos";
import { irParaPainel } from "../../utils/irParaPainel";
import "./abertura.css";

gsap.registerPlugin(ScrollTrigger);

/*
 * Abertura da home, em três tempos:
 *   1. Ao carregar, a sombrinha de frevo se abre e gira ao lado do título.
 *      Passar o mouse faz girar mais.
 *   2. Na rolagem, ela vem de frente para a câmera e se abre por dentro:
 *      uma janela no formato dela mostra a rua em festa.
 *   3. A foto toma a tela e recebe os três números.
 *
 * Sem JS, com movimento reduzido ou em alto contraste, título, busca, foto e
 * números ficam em fluxo normal, todos visíveis.
 */
const RUA = {
  src: "/images/Cortejo Afoxé - Dani Pedrosa - SecultPE.jpg",
  credito: "Dani Pedrosa / SecultPE",
};
const OITAVO = Math.PI / 4;

// Posição da sombrinha ao lado do título, em função do tamanho do palco.
function poseTitulo(w, h) {
  if (w >= 900) return { x: 0.765, y: 0.45, raio: Math.min(h * 0.39, w * 0.215), incX: -0.92, incY: -0.42 };
  if (h < 700) return { x: 0.86, y: 0.16, raio: h * 0.1, incX: -0.92, incY: -0.42 };
  return { x: 0.62, y: 0.205, raio: Math.min(w * 0.4, h * 0.145), incX: -0.92, incY: -0.42 };
}

// Janela com o contorno da sombrinha vista de frente (barra em curva).
function janela(cx, cy, raio, giro) {
  const ponto = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
  let d = `M${ponto(raio, giro)}`;
  for (let i = 1; i <= 8; i++) {
    d += `Q${ponto(raio * 0.82, giro + (i - 0.5) * OITAVO)} ${ponto(raio, giro + i * OITAVO)}`;
  }
  return `path("${d}Z")`;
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

    let largura = area.clientWidth;
    let altura = area.clientHeight;
    const estado = {
      aberta: 1,
      livre: 0.3, // giro da entrada e do ponteiro
      rolagem: 0, // giro da rolagem
      iris: 0, // abertura da janela, em fração do raio
      ...poseTitulo(largura, altura),
      get giro() {
        return this.livre + this.rolagem;
      },
    };

    let vivo = true;
    let sombrinha = null;
    let entrada = null;
    let mm = null;
    const pedir = () => sombrinha?.pedir();
    const parado = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.body.classList.contains("contraste-negativo");

    // O 3D vem num arquivo à parte: título e busca aparecem sem esperar por ele.
    import("./sombrinha/motor")
      .then(({ criarSombrinha }) => {
        if (!vivo) return;
        sombrinha = criarSombrinha(tela.current, estado);
        if (!sombrinha) {
          setSemWebgl(true);
          return;
        }
        if (!parado() && window.scrollY < altura * 0.5) {
          estado.aberta = 0;
          entrada = gsap
            .timeline({ onUpdate: pedir })
            .to(estado, { aberta: 1, duration: 1.6, ease: "elastic.out(0.8, 0.6)" }, 0.25)
            .fromTo(estado, { livre: -5.2 }, { livre: 0.3, duration: 4.6, ease: "power3.out" }, 0);
        }
        sombrinha.redimensionar(largura, altura);
        raiz.classList.add("ab--pronta");
      })
      .catch(() => vivo && setSemWebgl(true));

    const montar = () => {
      mm?.revert();
      const pose = poseTitulo(largura, altura);
      Object.assign(estado, pose, { rolagem: 0, iris: 0 });
      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (document.body.classList.contains("contraste-negativo")) return undefined;
        const q = gsap.utils.selector(raiz);
        const [rua] = q("[data-rua]");
        raiz.classList.add("ab--cena");

        const contadores = q("[data-valor]").map((el) => ({ el, p: 0 }));
        const pintar = (c) => {
          const alvo = Number(c.el.dataset.valor);
          if (!Number.isFinite(alvo)) return;
          c.el.textContent = `${Math.round(alvo * c.p).toLocaleString(t.locale)}${c.p >= 1 ? c.el.dataset.sufixo : ""}`;
        };

        const diagonal = Math.hypot(largura, altura) / 2;
        const quadro = () => {
          // A barra fica atrás do centro: quanto maior a sombrinha, mais a
          // perspectiva a encolhe. A janela precisa encolher junto.
          const perspectiva = 9 / (9 + 0.92 * (estado.raio / altura));
          const r = estado.raio * estado.iris * perspectiva;
          rua.style.visibility = r > 1 ? "visible" : "hidden";
          rua.style.clipPath =
            r * 0.8 > diagonal ? "none" : janela(estado.x * largura, estado.y * altura, r, estado.giro);
          pedir();
        };
        quadro();

        const numeros = q("[data-numero]");
        gsap.set(numeros, { autoAlpha: 0, y: 50 });

        const linha = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: raiz,
            start: "top top",
            end: "+=320%",
            pin: palco.current,
            scrub: 0.8,
            anticipatePin: 1,
          },
          onUpdate: quadro,
        });

        linha
          // a sombrinha vem para o centro e fica de frente
          .to(q("[data-copia]"), { autoAlpha: 0, y: -90, duration: 0.14, ease: "power1.in" }, 0)
          .to(q("[data-dica]"), { autoAlpha: 0, duration: 0.06 }, 0.26)
          .fromTo(
            estado,
            { ...pose },
            {
              x: 0.5,
              y: 0.52,
              raio: Math.min(largura * 0.46, altura * 0.44),
              incX: 0,
              incY: 0,
              duration: 0.34,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0
          )
          .to(estado, { rolagem: OITAVO * 9, duration: 0.72, ease: "power1.inOut" }, 0)
          // a janela se abre e a câmera entra na festa
          .to(estado, { iris: 0.94, duration: 0.3, ease: "power1.inOut" }, 0.3)
          .to(estado, { raio: diagonal * 1.75, duration: 0.34, ease: "power2.in" }, 0.36)
          .fromTo(q("[data-foto]"), { scale: 1.5 }, { scale: 1, duration: 0.7, ease: "power1.out" }, 0.3)
          .to(numeros, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.05, ease: "power2.out" }, 0.7);
        contadores.forEach((c, i) => {
          linha.to(c, { p: 1, duration: 0.12, ease: "power1.out", onUpdate: () => pintar(c) }, 0.7 + i * 0.05);
        });
        linha.to({}, { duration: 0.08 });

        // O ponteiro empurra a sombrinha: ela gira e se inclina.
        let ultimoX = null;
        const girar = gsap.quickTo(estado, "livre", { duration: 1.4, ease: "power3.out", onUpdate: pedir });
        const mover = (e) => {
          if (e.pointerType === "touch" || linha.progress() > 0.3) return;
          if (ultimoX !== null && !entrada?.isActive()) girar(estado.livre + (e.clientX - ultimoX) * 0.02);
          ultimoX = e.clientX;
          if (linha.progress() < 0.004) {
            gsap.to(estado, {
              incY: pose.incY + (e.clientX / window.innerWidth - 0.5) * 0.35,
              incX: pose.incX + (e.clientY / window.innerHeight - 0.5) * 0.3,
              duration: 1,
              ease: "power3.out",
              overwrite: "auto",
              onUpdate: pedir,
            });
          }
        };
        window.addEventListener("pointermove", mover, { passive: true });

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        return () => {
          window.removeEventListener("pointermove", mover);
          raiz.classList.remove("ab--cena");
          rua.style.clipPath = "";
          rua.style.visibility = "";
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
      const refazer = !mm || w !== largura || Math.abs(h - altura) > 120;
      largura = w;
      altura = h;
      sombrinha?.redimensionar(w, h);
      if (refazer) montar();
    });
    observador.observe(area);

    return () => {
      vivo = false;
      observador.disconnect();
      entrada?.kill();
      gsap.killTweensOf(estado);
      mm?.revert();
      sombrinha?.destruir();
    };
  }, [t.locale]);

  return (
    <section ref={secao} id="inicio" className="ab hc-dark-surface">
      <div ref={palco} className="ab-palco">
        <div className="ab-tela" aria-hidden="true">
          <canvas ref={tela} />
          {semWebgl && <img src="/images/sombrinha.webp" alt="" className="ab-reserva" />}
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

        <p data-dica className="ab-dica" aria-hidden="true">
          {t.abertura.hint}
        </p>

        <div data-rua className="ab-rua">
          <img
            data-foto
            src={fotoLeve(RUA.src, 1600)}
            srcSet={fotoSrcSet(RUA.src)}
            sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
            alt=""
            decoding="async"
          />
          <dl className="ab-numeros">
            <Numero rotulo={t.hero.stats.presentations} valor={apresentacoes} locale={t.locale} />
            <Numero rotulo={t.hero.stats.municipalities} valor={municipios} locale={t.locale} />
            <Numero rotulo={t.hero.stats.artists} valor={artistas} sufixo="+" locale={t.locale} />
          </dl>
          <p className="ab-credito">
            {t.hero.photos.credit}: {RUA.credito}
          </p>
        </div>
      </div>
    </section>
  );
}
