import React, { useEffect, useLayoutEffect, useState } from "react";
import "./dashboardLoading.css";

const tinta = "#0b2341";
const papel = "#fff4db";
const azul = "#00aeef";
const ouro = "#ffca63";
const coral = "#ef7556";

function Casario({ x, y, noturno = false }) {
  const cores = noturno ? ["#24537a", "#34718b", "#193e63"] : ["#518f9a", "#74aaad", "#438896"];
  const alturas = [70, 108, 87, 120, 65, 90, 130, 77, 102, 64, 112, 92];
  return (
    <g transform={`translate(${x} ${y}) skewY(-3)`}>
      {alturas.map((h, i) => (
        <g key={i} transform={`translate(${i * 84} ${-h})`}>
          <path d={`M0 0 39 -14 84 -1V${h + 100}H0Z`} fill={cores[i % 3]} />
          <path d="m0 1 39-15 45 13v5L39-8 0 6Z" fill={tinta} opacity=".65" />
          <path d="M7 9h69M7 45h69" fill="none" stroke={papel} strokeWidth="1.5" opacity=".24" />
          <path d="M33 110V68a9 9 0 0 1 18 0v42Z" fill={tinta} opacity=".45" />
          {[13, 35, 57].map((dx) => (
            <path key={dx} transform={`translate(${dx} 16)`} d="M0 24V7a6 6 0 0 1 12 0v17Z"
              fill={noturno && (i + dx) % 3 === 0 ? ouro : tinta} opacity=".72" />
          ))}
        </g>
      ))}
    </g>
  );
}

function Passista() {
  return (
    <g transform="translate(509 388)">
      <g className="filme-salto" strokeLinejoin="round" strokeLinecap="round">
        {/* A perna de apoio recolhe enquanto a outra chuta para fora. */}
        <g className="filme-chute">
          <path fill={tinta} d="m-4 21 31-4 35 36 48-29 11 9-50 47q-7 7-14 0L9 46Z" />
          <path fill={papel} d="m103 28 9-12 3 3 9-5q8-2 6 4l-10 19Z" />
          <path d="m36 42 25 28 28-23" fill="none" stroke={azul} strokeWidth="3" />
        </g>
        <path fill={tinta} d="m-28 13 38 8-33 53-46 37-10-9 34-45Z" />
        <path fill={papel} d="m-77 97 13 12-10 10-33 4q-7-3 1-7l18-9Z" />
        <path fill={ouro} d="m-29-60 23-4 28 26-9 52-36 9-19-29Z" />
        <path fill={coral} d="m-16-52 19 7 7 35-13 4Z" />
        <path fill={tinta} d="m-26-62 14-16 13 13-4 16Z" />
        <path fill={tinta} d="M-23-82q-7-22 10-31 22-10 31 12l-2 9 6 8-7 3q-2 17-15 13l-11-5Z" />
        <path fill={coral} d="M-29-94q-3-16 14-25l-1-12 12 9 11-8-3 11q10 3 14 13l-5 5-8-8q-18-3-34 15Z" />
        <path fill={papel} d="m3-93 6-2-2 3Z" />
        <path fill={tinta} d="m-27-55-12 7-34 26-37-13-5 6 41 23q4 1 9-2l42-27Z" />
        <path fill={tinta} d="m-109-34-7-8-3 2 3 6-12-6-2 3 15 12 10 1Z" />
        <path fill={azul} d="m-22-61-29 13 11 19 23-13Z" />
        <g className="filme-braco">
          <path fill={tinta} d="m0-50 14-7 25-21 20-41 9 4-14 49-34 29Z" />
          <path fill={papel} d="m-1-56 12-7 19 12-10 18L3-39Z" />
          <g transform="translate(65 -118) rotate(24)">
            <g className="filme-sombrinha">
              <path d="M0 7v-76" fill="none" stroke={tinta} strokeWidth="5" />
              <path d="M-82-39Q-53-83 0-94q56 13 84 55-25-5-43 7-20-9-40 2-23-10-42-1-18-12-41-8Z" fill={papel} stroke={tinta} strokeWidth="2.5" />
              <path d="M-82-39Q-53-83 0-94q-34 27-41 63-18-12-41-8Z" fill={coral} />
              <path d="M0-94q-10 26 1 64 21-11 40-2Q32-68 0-94Z" fill={azul} />
              <path d="M0-94q56 13 84 55-11-4-22 0Q44-69 0-94Z" fill={ouro} />
              <path d="m-2-94 1-8" stroke={tinta} strokeWidth="4" />
            </g>
          </g>
          <path d="m58-117 4-9q2-4 4 0l1 5 6-3 2 7-11 6Z" fill={tinta} />
        </g>
        <path d="M-31-9q27 2 46-10 5 19 29 31-15 16-32 13-13 16-34 8-18 10-36-2 16-18 27-40Z" fill={coral} stroke={tinta} strokeWidth="2.5" />
        <path d="m-28-4-16 32 12-4 13-30Zm23-5 7 34 10-4-9-33Z" fill={ouro} />
      </g>
    </g>
  );
}

function Sanfoneiro() {
  return (
    <g transform="translate(1514 386)">
      <g className="filme-xote" strokeLinejoin="round">
        <path fill="#345a71" stroke={tinta} strokeWidth="2" d="m-44 43 80-3 8 86-24 1-18-54-16 56-31-2Z" />
        <path d="m-25 66-9 48m53-52 11 51" fill="none" stroke="#77a1af" strokeWidth="2" />
        <path fill={ouro} d="m-47 122 30 2-4 11-40 2q-6-5 5-9Zm67-1 24-1 14 12q3 4-4 5l-35-3Z" />
        <path fill={azul} stroke={tinta} strokeWidth="3" d="M-22-71q23-9 45 4l37 27-12 75-13 24-82-3-15-72Z" />
        <path fill="url(#filme-linhas)" d="m-56 17 105-8-11 44-84-1Z" />
        <path fill={ouro} d="m-21-68 28-8 15 12-21 18 2 19-11-12 1-12Z" />
        <path fill={coral} d="M-22-96q-2-30 22-33 34-1 30 31l-6 14-3 17q-15 14-34-3Z" />
        <path fill={tinta} d="m-20-105 9 1 4 18 4 4 7-6 9 3 4-3 6 2q-2 20-17 21-16-1-19-22Z" />
        <path d="m8-100 9 1-2 3h-7Z" fill={tinta} />
        <path d="M-55-108q10 4 24-7 2-29 31-32 27-2 35 22l21 4q5 9-15 13-38-10-70 5-19 7-26-5Z" fill={ouro} stroke={tinta} strokeWidth="3" />
        <path d="M-30-115q27-20 66-10M-22-124q23-18 45-10" fill="none" stroke={coral} strokeWidth="3" />
        <path d="m-3-135 2 3 4 1-3 2v4l-3-2-4 2 1-4-2-2 4-1Z" fill={papel} />
        <path d="m-45-43-26 31-1 14m109-44 31 20 3 20" fill="none" stroke={azul} strokeWidth="14" strokeLinecap="round" />
        <g transform="rotate(-10)">
          <g className="filme-fole">
            <path fill={papel} stroke={tinta} strokeWidth="3" d="m-42-26 11-5 9 4 9-5 9 4 9-5 9 4 9-5 10 4v63l-10 6-9-4-9 5-9-4-9 5-9-4-9 5-11-4Z" />
            {[-33,-15,3,21].map(x => <path key={x} d={`M${x}-26v58l5 4v-59Z`} fill={tinta} />)}
          </g>
          <g className="filme-mao">
            <path fill={coral} stroke={tinta} strokeWidth="3" d="m32-38 34-2 2 80-35 2Z" />
            <path fill={papel} d="M39-33h17v68H39Z" />
            <path stroke={tinta} strokeWidth="3" d="M39-23h17m-17 9h17m-17 10h17m-17 10h17m-17 10h17m-17 10h17" />
            <path fill={ouro} d="m69-14 10 5-9 24-12 7-8-3 13-10-10 2-4-3 12-7-10 1-2-3 14-8Z" />
          </g>
          <rect x="-67" y="-32" width="28" height="79" rx="4" fill={coral} stroke={tinta} strokeWidth="3" />
          {[-16,-3,10,23].map(y => <circle key={y} cx="-51" cy={y} r="2.5" fill={papel} />)}
          <path fill={ouro} d="m-63-12-10 2-6 15 10 16 16 4 2-4-12-5 13 1 1-4-14-4 12 1 1-3-14-5 9-7-2-3-8 3Z" />
        </g>
      </g>
    </g>
  );
}

function Bandeirolas() {
  return (
    <g>
      {[0, 470, 940, 1410, 1880].map((inicio, indice) => (
        <g key={inicio} transform={`translate(${inicio - 190} ${indice % 2 ? 29 : 36})`}>
          <path d="M0 0Q235 112 470 0" stroke={papel} strokeWidth="2" fill="none" />
          {Array.from({length: 11}, (_, i) => {
            const t = (i + .25) / 11;
            return <g key={i} transform={`translate(${470*t} ${224*t*(1-t)}) rotate(${24-48*t})`}>
              <path className="filme-pano" style={{animationDelay: `${i * -.14}s`}}
                fill={[papel,coral,ouro,azul][(i + indice) % 4]} d={i % 2 ? "M0 0h29l-2 35-12-8L1 35Z" : "M0 0h28L14 37Z"} />
            </g>;
          })}
        </g>
      ))}
    </g>
  );
}

function Panorama() {
  return (
    <svg className="filme-quadro" viewBox="0 0 1000 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="filme-ceu" gradientUnits="userSpaceOnUse" x1="610" x2="1380">
          <stop stopColor="#a3d9d4" /><stop offset=".5" stopColor="#46879b" /><stop offset="1" stopColor="#133455" />
        </linearGradient>
        <pattern id="filme-linhas" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
          <path d="M0 0v7" stroke={tinta} strokeWidth="2" opacity=".5" />
        </pattern>
        <pattern id="filme-reticula" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill={tinta} opacity=".33" />
        </pattern>
        <path id="filme-estrela" d="M0-7 2-2 7 0 2 2 0 8-2 2-7 0-2-2Z" />
      </defs>
      <g className="filme-distancia">
        <rect x="-1800" y="-1200" width="6000" height="3000" fill="url(#filme-ceu)" />
        <circle cx="454" cy="257" r="157" fill={ouro} />
        <circle cx="454" cy="257" r="157" fill="url(#filme-reticula)" />
        <g transform="translate(1337 154)">
          <circle r="56" fill={ouro} />
          <path d="M-29-48q-27 58 49 100-40 16-65-19-24-46 16-81Z" fill="#dfa64f" />
        </g>
        {[[1060,121],[1110,230],[1332,95],[1398,252],[1519,100],[1221,68],[1444,165],[1619,123]].map(([x,y]) =>
          <use key={x} href="#filme-estrela" x={x} y={y} fill={ouro} />)}
        <path d="M-1600 425Q-60 370 175 337t370-8q174 42 376-15t389-18q180 53 420-3t1100 67v650h-4430Z" fill="#396b7a" />
      </g>
      <g className="filme-camera">
        <text className="filme-letra" x="500" y="253" fill={tinta} textAnchor="middle">Frevo</text>
        <text className="filme-letra filme-letra-junina" x="1510" y="253" fill={papel} textAnchor="middle">São João</text>
        <Casario x={-145} y={462} /><Casario x={850} y={462} noturno /><Casario x={1840} y={462} noturno />
        <path d="M-1800 510 0 411q384 104 851 57t905-2q334 54 810 26v1000h-4366Z" fill={tinta} />
        <path d="M-200 431q470 162 953 67t990-13q-536-91-982 36T-200 448Z" fill="#1f465a" />
        <ellipse cx="503" cy="513" rx="67" ry="7" fill="#071a30" />
        <ellipse cx="1514" cy="522" rx="60" ry="6" fill="#071a30" />
        <Passista /><Sanfoneiro />
        <g fill="none" strokeLinecap="round">
          <path className="filme-fita" pathLength="1" d="M295 382q35-62 81-32t6 32q-23-17 18-50" stroke={coral} strokeWidth="5" />
          <path className="filme-fita" pathLength="1" d="M594 348q69 11 91-45t52-34" stroke={papel} strokeWidth="4" />
        </g>
      </g>
      <g className="filme-primeiro-plano"><Bandeirolas /></g>
    </svg>
  );
}

const preferencia = "(prefers-reduced-motion: reduce)";

export default function DashboardLoadingScreen({ label, pronto, animar, onFim }) {
  const [reduzido, setReduzido] = useState(() => window.matchMedia(preferencia).matches);
  const [percursoCompleto, setPercursoCompleto] = useState(false);
  const [saidaCompleta, setSaidaCompleta] = useState(false);
  const sair = pronto && percursoCompleto;

  useEffect(() => {
    const media = window.matchMedia(preferencia);
    const atualizar = () => setReduzido(media.matches);
    media.addEventListener("change", atualizar);
    return () => media.removeEventListener("change", atualizar);
  }, []);

  useLayoutEffect(() => {
    if (pronto && (reduzido || saidaCompleta || !animar)) onFim();
  }, [pronto, reduzido, saidaCompleta, animar, onFim]);

  function concluirMovimento(evento) {
    if (evento.animationName === "filme-travessia") setPercursoCompleto(true);
    if (evento.animationName === "filme-revelar") setSaidaCompleta(true);
  }

  return (
    <div className={`filme-festa${sair ? " filme-saindo" : ""}${animar && !reduzido ? " filme-animado" : ""}`}
      role="status" onAnimationEnd={concluirMovimento}>
      <Panorama />
      <div className="filme-rodape"><b>EMPETUR</b><span>{label}</span></div>
    </div>
  );
}
