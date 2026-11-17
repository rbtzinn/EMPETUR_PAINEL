import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Pause, Play, Search } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { fotoLeve, fotoSrcSet } from "../../utils/fotos";

// Fotos das festas de Pernambuco; o crédito vem do nome do arquivo original.
const HERO_SLIDES = [
  { src: "/images/PE Meu País no carnaval RECIFE - Alyne Pinheiro - SecultPE.jpg", alt: "PE Meu País no Carnaval do Recife", credit: "Alyne Pinheiro / SecultPE" },
  { src: "/images/Carnaval Olinda - Arquimedes Santos.jpg", alt: "Carnaval de Olinda", credit: "Arquimedes Santos" },
  { src: "/images/Papangus BEZERROS - Alyne Pinheiro - SecultPE.jpg", alt: "Papangus de Bezerros", credit: "Alyne Pinheiro / SecultPE" },
  { src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE.jpg", alt: "Maracatus de Nazaré da Mata", credit: "Ray Evllyn / SecultPE" },
  { src: "/images/Cortejo Afoxé - Dani Pedrosa - SecultPE.jpg", alt: "Cortejo de Afoxé", credit: "Dani Pedrosa / SecultPE" },
  { src: "/images/Passista Olinda - Arquimedes Santos.jpg", alt: "Passista em Olinda", credit: "Arquimedes Santos" },
  { src: "/images/Maracatus NAZARÉ DA MATA - Ray Evllyn - SecultPE 2.jpg", alt: "Maracatus em Nazaré da Mata", credit: "Ray Evllyn / SecultPE" },
  { src: "/images/Boi Maracatu - Artur Freire - SecultPE.jpg", alt: "Boi Maracatu", credit: "Artur Freire / SecultPE" },
  { src: "/images/Brincantes PESQUEIRA - Silla Cadengue - Fundarpe.jpg", alt: "Brincantes de Pesqueira", credit: "Silla Cadengue / Fundarpe" },
  { src: "/images/Brincantes PESQUEIRA - Silla Cadengue - Fundarpe 2.jpg", alt: "Brincantes em Pesqueira", credit: "Silla Cadengue / Fundarpe" },
  { src: "/images/Bacamarte - Dani Pedrosa SECULTPE Fundarpe.jpg", alt: "Bacamarteiros", credit: "Dani Pedrosa / SecultPE / Fundarpe" },
  { src: "/images/Bacamarte - Dani Pedrosa SECULTPE Fundarpe B.jpg", alt: "Apresentação de bacamarteiros", credit: "Dani Pedrosa / SecultPE / Fundarpe" },
  { src: "/images/Malhada de Pedras - Ft Jorge Farias.jpg", alt: "Malhada de Pedras", credit: "Jorge Farias" },
  { src: "/images/Malhada de Pedras - Ft Jorge Farias 3.jpg", alt: "Festa em Malhada de Pedras", credit: "Jorge Farias" },
  { src: "/images/Alto do Moura - Jorge Pinho.jpg", alt: "Alto do Moura", credit: "Jorge Pinho" },
  { src: "/images/Petrolina - Emerson Leite.jpg", alt: "Petrolina", credit: "Emerson Leite" },
  { src: "/images/nova Jerusalém - Jorge Pinho.jpg", alt: "Nova Jerusalém", credit: "Jorge Pinho" },
];

const SLIDE_INTERVAL = 5200;

function PlateRow({ label, value, suffix = "", locale }) {
  const formatted =
    value == null ? "—" : `${Number(value).toLocaleString(locale)}${suffix}`;

  return (
    <div className="flex items-end gap-3 py-3 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-[15px] font-medium leading-tight text-[#0B2341] sm:text-base">
        {label}
      </dt>
      <span className="pontilhado text-[#0B2341]" aria-hidden="true" />
      <dd
        className="numero-placa shrink-0 text-[2.4rem] leading-none text-[#0B2341] sm:text-5xl"
        data-contar={value ?? undefined}
        data-sufixo={suffix}
      >
        {formatted}
      </dd>
    </div>
  );
}

export default function Hero({ apresentacoes, municipios, artistas, mostrarPlaca = true }) {
  const { t } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [termo, setTermo] = useState("");

  useEffect(() => {
    if (paused) return undefined;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [paused]);

  const goTo = (delta) =>
    setActiveSlide(
      (current) => (current + delta + HERO_SLIDES.length) % HERO_SLIDES.length
    );

  const handleSearch = (event) => {
    event.preventDefault();
    // A tábua de pagamentos (PanelSection) escuta esse evento e aplica a busca.
    window.dispatchEvent(
      new CustomEvent("painel:busca", { detail: termo.trim() })
    );
    const target = document.getElementById("painel");
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      id="inicio"
      className="hero-muro relative overflow-hidden bg-[#0B2341] text-white"
    >
      <style>{`
        body.contraste-negativo .hero-muro { background: #000 !important; }
        body.contraste-negativo .hero-foto { display: none !important; }
        body.contraste-negativo .hero-placa { background: #000 !important; border: 2px solid #ffea00 !important; }
        body.contraste-negativo .hero-placa * { color: #ffea00 !important; }
        body.contraste-negativo .letreiro-sombra { text-shadow: none !important; }
        body.contraste-negativo .hero-busca input { background: #000 !important; color: #ffea00 !important; border-color: #ffea00 !important; }
        body.contraste-negativo .hero-busca button { background: #ffea00 !important; color: #000 !important; }
      `}</style>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-y-12 px-4 pb-16 pt-28 sm:px-6 md:pt-32 lg:min-h-[min(100svh,980px)] lg:grid-cols-12 lg:gap-x-10 lg:px-10 lg:pb-16 lg:pt-28">
        {/* Muro: título, busca e nota legal */}
        <div className="flex flex-col lg:col-span-7 lg:justify-center">
          <nav aria-label={t.breadcrumb.aria} className="mb-8 text-sm text-[#D6E8F4]">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <a
                  href="https://www.empetur.pe.gov.br/"
                  className="underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-[#00AEEF]"
                >
                  {t.breadcrumb.portal}
                </a>
              </li>
              <li aria-hidden="true" className="text-[#00AEEF]">/</li>
              <li>{t.breadcrumb.transparency}</li>
              <li aria-hidden="true" className="text-[#00AEEF]">/</li>
              <li aria-current="page" className="font-semibold text-white">
                {t.breadcrumb.contracts}
              </li>
            </ol>
          </nav>

          <h1 data-hero-titulo className="letreiro letreiro-sombra text-[clamp(2.9rem,8.4vw,6.6rem)] [--sombra:#00AEEF]">
            <span className="pincelada block">{t.hero.titlePrefix}</span>
            <span className="pincelada pincelada-2 mt-3 block text-[#00AEEF] [text-shadow:none] [font-size:0.56em] leading-[0.95]">
              {t.hero.titleHighlight}
            </span>
          </h1>

          <p className="mt-7 max-w-[54ch] text-base leading-relaxed text-[#E6F1F8] sm:text-lg">
            {t.hero.description}
          </p>

          <form
            role="search"
            onSubmit={handleSearch}
            className="hero-busca mt-9 flex w-full max-w-2xl flex-col gap-2 sm:flex-row sm:gap-0"
          >
            <label htmlFor="hero-busca-input" className="sr-only">
              {t.hero.search.label}
            </label>
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0B2341]"
                strokeWidth={2.25}
              />
              <input
                id="hero-busca-input"
                type="search"
                value={termo}
                onChange={(event) => setTermo(event.target.value)}
                placeholder={t.hero.search.placeholder}
                autoComplete="off"
                className="h-14 w-full rounded-[3px] border-2 border-white bg-white pl-12 pr-4 text-base text-[#0B2341] outline-none focus-visible:border-[#00AEEF] sm:rounded-r-none"
              />
            </div>
            <button
              type="submit"
              className="letreiro h-14 shrink-0 rounded-[3px] bg-[#00AEEF] px-7 text-xl text-[#0B2341] transition-colors hover:bg-white sm:rounded-l-none"
            >
              {t.hero.search.button}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <Link
              to="/dashboard"
              className="font-semibold text-white underline decoration-[#00AEEF] decoration-2 underline-offset-[6px] hover:text-[#00AEEF]"
            >
              {t.hero.cta}
            </Link>
            <span className="text-[#D6E8F4]">{t.hero.badge}</span>
          </div>
        </div>

        {/* Foto da festa com a placa de números pregada por cima */}
        <div className="relative lg:col-span-5 lg:self-center">
          <figure data-hero-foto className="hero-foto relative ml-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden bg-[#071a30] sm:aspect-[16/11] lg:aspect-[4/5]">
            {/* Só a anterior (para o esmaecer), a atual e a próxima ficam no DOM. */}
            {HERO_SLIDES.map((item, index) => {
              const total = HERO_SLIDES.length;
              const perto = [activeSlide, (activeSlide + 1) % total, (activeSlide - 1 + total) % total];
              if (!perto.includes(index)) return null;
              return (
              <img
                key={item.src}
                src={fotoLeve(item.src, 800)}
                srcSet={fotoSrcSet(item.src)}
                sizes="(min-width: 1024px) 560px, 100vw"
                alt={index === activeSlide ? item.alt : ""}
                aria-hidden={index === activeSlide ? undefined : true}
                loading={index === activeSlide ? "eager" : "lazy"}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                  index === activeSlide ? "opacity-100" : "opacity-0"
                }`}
              />
              );
            })}
            <figcaption className="absolute right-0 top-0 bg-[#0B2341] px-3 py-1.5 text-xs text-[#E6F1F8]">
              {t.hero.photos.credit}: {slide.credit}
            </figcaption>
            <div className="absolute bottom-0 right-0 flex bg-[#0B2341]">
              <button type="button" onClick={() => goTo(-1)} aria-label={t.hero.photos.previous} className="grid h-11 w-11 place-items-center text-white hover:bg-[#00AEEF] hover:text-[#0B2341]">
                <ChevronLeft size={20} strokeWidth={2.25} />
              </button>
              <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? t.hero.photos.play : t.hero.photos.pause} aria-pressed={paused} className="grid h-11 w-11 place-items-center text-white hover:bg-[#00AEEF] hover:text-[#0B2341]">
                {paused ? <Play size={18} strokeWidth={2.25} /> : <Pause size={18} strokeWidth={2.25} />}
              </button>
              <button type="button" onClick={() => goTo(1)} aria-label={t.hero.photos.next} className="grid h-11 w-11 place-items-center text-white hover:bg-[#00AEEF] hover:text-[#0B2341]">
                <ChevronRight size={20} strokeWidth={2.25} />
              </button>
            </div>
          </figure>

          {mostrarPlaca && (
            <dl data-hero-placa className="hero-placa relative z-10 -mt-14 mr-auto w-[min(100%,26rem)] divide-y-2 divide-dotted divide-[#0B2341]/25 rounded-[3px] bg-white px-6 py-6 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] sm:px-7 lg:absolute lg:-left-14 lg:bottom-10 lg:mt-0">
              <PlateRow label={t.hero.stats.presentations} value={apresentacoes} locale={t.locale} />
              <PlateRow label={t.hero.stats.municipalities} value={municipios} locale={t.locale} />
              <PlateRow label={t.hero.stats.artists} value={artistas} suffix="+" locale={t.locale} />
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
