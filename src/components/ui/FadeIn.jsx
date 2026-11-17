import React from "react";

/*
 * Antes: cada bloco começava invisível e "subia" ao entrar na tela.
 * Isso escondia conteúdo (prints, leitores, rolagem rápida) e repetia a mesma
 * entrada em todas as seções. Agora o conteúdo já nasce visível; o componente
 * fica só como wrapper para não mexer em quem o importa.
 */
export default function FadeIn({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}
