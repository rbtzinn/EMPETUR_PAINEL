// Pré-calcula o mapa da cena "Rota das festas" em caminhos SVG prontos.
// Uso: node scripts/gerarMapaRota.mjs
// Lê public/maps/pernambuco-municipios.json (533 KB) e grava
// public/maps/pe-rota.json, já projetado, simplificado e com coordenadas inteiras.
import { readFileSync, writeFileSync } from "node:fs";
import { geoMercator, geoPath } from "d3-geo";

const LARGURA = 1000;
const ALTURA = 470;
const ESCALA = 2; // meio ponto de precisão: coordenadas gravadas x2 como inteiros

const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();

const geo = JSON.parse(readFileSync("public/maps/pernambuco-municipios.json", "utf8"));
geo.features = geo.features.filter((f) => normalizar(f.properties.name) !== "FERNANDO DE NORONHA");

const projecao = geoMercator().fitExtent([[12, 12], [LARGURA - 12, ALTURA - 12]], geo);

// Anel projetado -> "M..L..Z", descartando pontos quase repetidos.
function anel(coordenadas) {
  let anterior = null;
  const pontos = [];
  for (const c of coordenadas) {
    const [x, y] = projecao(c).map((v) => Math.round(v * ESCALA));
    if (anterior && Math.abs(x - anterior[0]) + Math.abs(y - anterior[1]) < 3) continue;
    pontos.push([x, y]);
    anterior = [x, y];
  }
  if (pontos.length < 3) return "";
  return `M${pontos.map((p) => p.join(",")).join("L")}Z`;
}

function caminho(geometria) {
  const poligonos = geometria.type === "Polygon" ? [geometria.coordinates] : geometria.coordinates;
  return poligonos.flatMap((p) => p.map(anel)).join("");
}

const centroide = geoPath(projecao).centroid;

const municipios = geo.features.map((f) => {
  const [cx, cy] = centroide(f);
  return {
    chave: normalizar(f.properties.name),
    d: caminho(f.geometry),
    c: [Math.round(cx), Math.round(cy)],
  };
});

const saida = { largura: LARGURA, altura: ALTURA, escala: ESCALA, municipios };
writeFileSync("public/maps/pe-rota.json", JSON.stringify(saida));
console.log(`pe-rota.json: ${Math.round(JSON.stringify(saida).length / 1024)} KB, ${municipios.length} municípios`);
