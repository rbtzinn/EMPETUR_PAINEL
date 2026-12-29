import React, { useState } from "react";
import GovernancaModal from "../ui/GovernancaModal";
import { useLanguage } from "../../contexts/LanguageContext";

export default function AboutSection({ id }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();
  const destaque = t.about.cards[t.about.cards.length - 1];
  const demais = t.about.cards.slice(0, -1);

  return (
    <section id={id} className="l-secao l-sobre hc-dark-surface" aria-label={t.about.aria}>
      <GovernancaModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="l-caixa l-sobre-grade">
        <h2 className="letreiro l-titulo">{t.about.title}</h2>
        <p className="l-sobre-frase">{t.about.description}</p>

        <div className="l-sobre-notas">
          {demais.map((nota) => (
            <div key={nota.title}>
              <h3 className="letreiro">{nota.title}</h3>
              <p>{nota.desc}</p>
            </div>
          ))}
        </div>

        <div className="l-sobre-destaque hc-card">
          <h3 className="letreiro">{destaque.title}</h3>
          <p>{destaque.desc}</p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="l-botao l-botao--marinho hc-botao-destaque letreiro"
          >
            {t.about.cta}
          </button>
        </div>
      </div>
    </section>
  );
}
