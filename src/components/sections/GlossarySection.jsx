import React, { memo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import DownloadDictionaryModal from "../ui/DownloadDictionaryModal";
import { useLanguage } from "../../contexts/LanguageContext";

const GlossaryItem = memo(function GlossaryItem({
  isOpen,
  onToggle,
  title,
  description,
}) {
  return (
    <div className="l-termo">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left md:py-6"
      >
        <h3 className="letreiro text-[1.8rem] text-[#0B2341] md:text-[2.6rem]">
          {title}
        </h3>
        <ChevronDown
          strokeWidth={2}
          size={24}
          className={`l-termo-seta ${isOpen ? "l-termo-seta--aberta" : ""}`}
        />
      </button>

      <div
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden" inert={isOpen ? undefined : ""}>
          <p className="max-w-[68ch] pb-6 text-base leading-relaxed text-[#42536b] md:text-lg">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
});

export default function GlossarySection({ id = "glossario" }) {
  const [openIndex, setOpenIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <section
      id={id}
      className="l-secao l-glossario"
      aria-label={t.glossary.aria}
    >
      <DownloadDictionaryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="l-caixa l-glossario-grade">
        <div className="l-glossario-lado">
          <h2 className="letreiro l-titulo">{t.glossary.title}</h2>
          <p className="l-apoio">{t.glossary.description}</p>

          <div className="l-dicionario">
            <h3 className="letreiro">{t.glossary.dictionaryTitle}</h3>
            <p>{t.glossary.dictionaryDescription}</p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="l-botao hc-botao-destaque letreiro"
            >
              <FileText strokeWidth={2.25} size={20} aria-hidden="true" />
              {t.glossary.dictionaryButton}
            </button>
          </div>
        </div>

        <div className="l-termos">
          {t.glossary.terms.map((term, index) => (
            <GlossaryItem
              key={term.title}
              isOpen={openIndex === index}
              onToggle={() =>
                setOpenIndex((current) => (current === index ? null : index))
              }
              title={term.title}
              description={term.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
