// Sombrinha vista de cima, em SVG. Serve de reserva quando não há WebGL e de
// desenho de fecho no rodapé.
const CORES = ["#00AEEF", "#FFC20E", "#1D4B7F", "#FFFFFF", "#00AEEF", "#FFC20E", "#1D4B7F", "#FFFFFF"];

const ponto = (raio, graus) => {
  const a = (graus * Math.PI) / 180;
  return `${(100 + raio * Math.cos(a)).toFixed(2)} ${(100 + raio * Math.sin(a)).toFixed(2)}`;
};

export default function SombrinhaPlana({ className = "", cores = CORES }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      {cores.map((cor, i) => {
        const inicio = i * 45 - 22.5;
        return (
          <path
            key={i}
            d={`M100 100L${ponto(98, inicio)}Q${ponto(90, inicio + 22.5)} ${ponto(98, inicio + 45)}Z`}
            fill={cor}
            stroke="#0B2341"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );
      })}
      <circle cx="100" cy="100" r="3" fill="#0B2341" />
    </svg>
  );
}
