import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";

// Créditos discretos de quem idealizou e de quem desenvolveu o painel.
export const CREDITOS = {
  idealizacao: "Karla Sabino",
  desenvolvimento: "Roberto Gabriel",
};

export default function CreditosPainel({ className = "" }) {
  const { t } = useLanguage();
  const textos = t.footer.credits;

  return (
    <p className={className}>
      {textos.idea}: <span className="creditos-nome">{CREDITOS.idealizacao}</span>
      <span aria-hidden="true"> · </span>
      {textos.dev}: <span className="creditos-nome">{CREDITOS.desenvolvimento}</span>
    </p>
  );
}
