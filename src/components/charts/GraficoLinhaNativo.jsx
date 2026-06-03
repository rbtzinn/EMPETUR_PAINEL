import React, { useRef, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * GraficoLinhaNativo — SVG line/area chart with the same API as GraficoBarrasNativo.
 * Props:
 *   data         — array of objects like [{ [indice]: string, total: number }, ...]
 *   indice       — key string used to read the label from each data point
 *   formatador   — (number) => string  for tooltip/aria
 *   onClick      — (chave: string) => void   called on point / label click
 *   filtroAtivo  — string   currently selected key (empty = none)
 *   cor          — optional stroke/fill colour (defaults to #00AEEF)
 */
export default function GraficoLinhaNativo({
  data = [],
  indice,
  formatador = (n) => String(n),
  onClick = () => {},
  filtroAtivo = "",
  cor = "#00AEEF",
}) {
  const { t } = useLanguage();
  const svgRef = useRef(null);
  const [hovered, setHovered] = useState(null);

  if (!data?.length) {
    return (
      <div className="flex h-full w-full items-center justify-center text-[11px] text-slate-400">
        {t.common.noData}
      </div>
    );
  }

  /* ── Layout constants ── */
  const W = 460;
  const H = 160;
  const PADDING_LEFT = 28;
  const PADDING_RIGHT = 12;
  const PADDING_TOP = 18;
  const PADDING_BOTTOM = 36;

  const plotW = W - PADDING_LEFT - PADDING_RIGHT;
  const plotH = H - PADDING_TOP - PADDING_BOTTOM;

  const maximo = Math.max(...data.map((d) => Number(d.total || 0)), 1);

  /* ── Compute point positions ── */
  const points = data.map((item, i) => {
    const x = PADDING_LEFT + (i / Math.max(data.length - 1, 1)) * plotW;
    const y = PADDING_TOP + plotH - (Number(item.total || 0) / maximo) * plotH;
    return { x, y, item };
  });

  /* ── Build SVG path strings ── */
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = [
    `M ${points[0].x.toFixed(1)} ${(PADDING_TOP + plotH).toFixed(1)}`,
    ...points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`),
    `L ${points[points.length - 1].x.toFixed(1)} ${(PADDING_TOP + plotH).toFixed(1)}`,
    "Z",
  ].join(" ");

  /* ── Y-axis guide lines ── */
  const yGuides = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    y: PADDING_TOP + plotH - frac * plotH,
    label: Math.round(frac * maximo),
  }));

  const gradId = `lg-${indice}`;

  return (
    <div
      className="bi-scroll h-full w-full overflow-x-auto overflow-y-hidden"
      role="region"
      aria-label={`Gráfico de linha com volume por ${indice}`}
    >
      <style>{`
        body.contraste-negativo .native-line-chart .native-line-guide {
          stroke: #a99b00 !important;
        }
        body.contraste-negativo .native-line-chart .native-line-axis-label,
        body.contraste-negativo .native-line-chart .native-line-point-label,
        body.contraste-negativo .native-line-chart .native-line-x-label {
          fill: #fff36b !important;
        }
        body.contraste-negativo .native-line-chart .native-line-area {
          fill: #2c2600 !important;
        }
        body.contraste-negativo .native-line-chart .native-line-stroke {
          stroke: #ffea00 !important;
        }
        body.contraste-negativo .native-line-chart .native-line-dot {
          fill: #fff36b !important;
          stroke: #000 !important;
        }
        body.contraste-negativo .native-line-chart .native-line-hitbox {
          fill: transparent !important;
          stroke: none !important;
        }
      `}</style>

      {/* Accessible text */}
      <div className="sr-only">
        {data
          .map((item) => `${item[indice]}: ${formatador(item.total || 0)}`)
          .join(". ")}
      </div>

      <svg
        ref={svgRef}
        className="native-line-chart"
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        style={{ minWidth: 220, display: "block" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={cor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Y-axis guide lines */}
        {yGuides.map(({ y, label }) => (
          <g key={label}>
            <line
              className="native-line-guide"
              x1={PADDING_LEFT}
              y1={y}
              x2={W - PADDING_RIGHT}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="0.7"
              strokeDasharray="3 3"
            />
            <text
              className="native-line-axis-label"
              x={PADDING_LEFT - 3}
              y={y + 3.5}
              textAnchor="end"
              fontSize="7"
              fill="#94a3b8"
            >
              {label}
            </text>
          </g>
        ))}

        {/* Area fill */}
        <path className="native-line-area" d={areaPath} fill={`url(#${gradId})`} />

        {/* Line */}
        <path
          className="native-line-stroke"
          d={linePath}
          fill="none"
          stroke={cor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points + labels + click areas */}
        {points.map(({ x, y, item }, i) => {
          const chave = item?.[indice] ?? "";
          const total = Number(item.total || 0);
          const selecionado = filtroAtivo === chave;
          const apagado = filtroAtivo !== "" && !selecionado;
          const isHov = hovered === i;

          const dotR = selecionado ? 5.5 : isHov ? 5 : 3.5;
          const dotFill = apagado ? "#cbd5e1" : selecionado ? "#0B2341" : cor;
          const labelFill = apagado
            ? "#cbd5e1"
            : selecionado
            ? "#0B2341"
            : "#475569";

          return (
            <g
              key={`${String(chave)}-${i}`}
              style={{ cursor: "pointer" }}
              onClick={() => onClick(chave)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              role="button"
              aria-label={`${chave}: ${formatador(total)}`}
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(chave); }}
            >
              {/* Invisible wider click target */}
              <rect
                className="native-line-hitbox"
                x={x - 16}
                y={PADDING_TOP}
                width={32}
                height={plotH + 20}
                fill="transparent"
              />

              {/* Value label above dot */}
              {(isHov || selecionado) && (
                <text
                  className="native-line-point-label"
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill={dotFill}
                >
                  {total}
                </text>
              )}

              {/* Dot */}
              <circle
                className="native-line-dot"
                cx={x}
                cy={y}
                r={dotR}
                fill={dotFill}
                stroke="white"
                strokeWidth="1.5"
                style={{ transition: "r 0.15s" }}
              />

              {/* X-axis label */}
              <text
                className="native-line-x-label"
                x={x}
                y={PADDING_TOP + plotH + 13}
                textAnchor="middle"
                fontSize="8"
                fontWeight={selecionado ? "800" : "600"}
                fill={labelFill}
              >
                {String(chave).length > 5 ? String(chave).slice(0, 4) + "…" : String(chave)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
