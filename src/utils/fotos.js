// Versões WebP leves das fotos (geradas por scripts/otimizarFotos.py).
// O original continua em /images com o crédito no nome do arquivo.

const slug = (nome) =>
  nome
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function fotoLeve(src, largura = 800) {
  const arquivo = decodeURI(src.split("/").pop()).replace(/\.[a-z]+$/i, "");
  return `/images/otimizadas/${slug(arquivo)}-${largura}.webp`;
}

// Versão na largura original, para foto em tela cheia.
export const fotoTela = (src) => fotoLeve(src, "tela");

export const fotoSrcSet = (src) =>
  `${fotoLeve(src, 800)} 800w, ${fotoLeve(src, 1600)} 1600w`;
