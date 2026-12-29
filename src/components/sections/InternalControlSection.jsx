import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";

export default function InternalControlSection() {
  const { t } = useLanguage();

  return (
    <section id="gestao" className="l-secao l-gestao">
      <div className="l-caixa">
        <header className="l-gestao-topo">
          <h2 className="letreiro l-titulo">{t.footer.badge}</h2>
          <div>
            <img src="/images/controleinternologo.png" alt="AECI EMPETUR" />
            <p>{t.internalControl.footer}</p>
          </div>
        </header>

        <ul className="l-frentes">
          {t.internalControl.steps.map((frente) => (
            <li key={frente.title}>
              <h3 className="letreiro">{frente.title}</h3>
              <p>{frente.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
