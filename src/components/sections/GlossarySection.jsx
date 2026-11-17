import React, { memo, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import FadeIn from "../ui/FadeIn";
import DownloadDictionaryModal from "../ui/DownloadDictionaryModal";
import { useLanguage } from "../../contexts/LanguageContext";

const GlossaryItem = memo(function GlossaryItem({
  isOpen,
  onToggle,
  title,
  description,
}) {
  return (
    <div className="border-b-2 border-dotted border-[#0B2341]/30">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0077B6] focus-visible:ring-offset-2 md:py-6"
      >
        <h3 className="letreiro text-[1.7rem] text-[#0B2341] transition-colors group-hover:text-[#0077B6] md:text-[2rem]">
          {title}
        </h3>
        <ChevronDown
          strokeWidth={2}
          size={20}
          className={`shrink-0 text-[#B9D8EC] transition-transform duration-300 group-hover:text-[#0B2341] ${
            isOpen ? "rotate-180 text-[#0B2341]" : ""
          }`}
        />
      </button>

      <div
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-[68ch] pb-6 text-[15px] leading-relaxed text-[#42536b] md:text-base">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
});

export default function GlossarySection({ id = "glossario" }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <section
      id={id}
      className="relative bg-white py-20 md:py-28"
      aria-label={t.glossary.aria}
    >
      <DownloadDictionaryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <FadeIn className="mb-10 max-w-3xl md:mb-14">
          <h2 data-pincel className="letreiro letreiro-sombra mb-5 max-w-full text-[clamp(2.6rem,7vw,5.5rem)] text-[#0B2341]">
            {t.glossary.title}
          </h2>
          <p className="text-base leading-7 text-[#42536b] sm:text-lg">
            {t.glossary.description}
          </p>
        </FadeIn>

        <div className="flex flex-col border-t-[3px] border-[#0B2341]">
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

        <FadeIn className="mt-14 md:mt-20">
          <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[3px] bg-[#0B2341] p-8 md:p-12 lg:flex-row lg:items-end">

            <div className="relative z-10 max-w-2xl">
              <h3 className="letreiro mb-3 max-w-full text-[2.4rem] text-white md:text-5xl [overflow-wrap:anywhere] md:text-3xl">
                {t.glossary.dictionaryTitle}
              </h3>
              <p className="text-[15px] leading-7 text-[#D6E8F4] md:text-base">
                {t.glossary.dictionaryDescription}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="letreiro relative z-10 flex w-full shrink-0 items-center justify-center gap-2.5 rounded-[3px] bg-[#00AEEF] px-6 py-3.5 text-xl text-[#0B2341] transition-colors hover:bg-white lg:w-auto"
            >
              <FileText strokeWidth={2} size={18} />
              {t.glossary.dictionaryButton}
            </button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
