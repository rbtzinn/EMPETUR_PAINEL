// Leva à consulta rápida, com a busca já aplicada (PanelSection escuta o evento).
export function irParaPainel(termo) {
  if (termo !== undefined) {
    window.dispatchEvent(new CustomEvent("painel:busca", { detail: termo }));
  }
  const alvo = document.getElementById("painel");
  if (!alvo) return;
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const topo = alvo.getBoundingClientRect().top + window.scrollY - 64;
  // De muito longe a rolagem suave passaria por todas as cenas: vai direto.
  const longe = Math.abs(topo - window.scrollY) > window.innerHeight * 2;
  window.scrollTo({ top: topo, behavior: calmo || longe ? "instant" : "smooth" });
}
