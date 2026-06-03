import React, { useState } from "react";
import { formatCurrency } from "../../utils/dashboardFormatters";
import { ChevronLeft, ChevronRight, HelpCircle, CheckCircle } from "lucide-react";

export default function PerguntasCidadaoCard({ filtrados, t, fill = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!filtrados || filtrados.length === 0) {
    return (
      <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 text-xs">
        {t?.common?.noDataFound || "Nenhum dado encontrado"}
      </div>
    );
  }

  // Se o índice atual for maior que o número de registros filtrados, resete
  const safeIndex = currentIndex >= filtrados.length ? 0 : currentIndex;
  const currentRecord = filtrados[safeIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % filtrados.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + filtrados.length) % filtrados.length);
  };

  const q = t?.dashboard?.questions || {
    who: "Quem é?",
    where: "Onde foi?",
    when: "Quando foi?",
    whatTime: "Que horas foi?",
    duration: "Duração",
    howMuch: "Quanto foi?",
    creditor: "Credor",
    year: "Ano"
  };

  const isNovo = currentRecord?.isNovoModelo;

  return (
    <div
      className={`hc-qna-card flex flex-col justify-between rounded-xl border border-slate-200/60 bg-white p-4 transition-all duration-200 ${
        fill ? "h-full min-h-0" : "min-h-[300px] shrink-0"
      }`}
      style={{ boxShadow: "0 1px 4px rgba(11,35,65,0.08), 0 0 0 1px rgba(226,232,240,0.5)" }}
    >
      <style>{`
        body.contraste-negativo .hc-qna-card {
          background: #000 !important;
          border: 2px solid #ffff00 !important;
          box-shadow: none !important;
        }
        body.contraste-negativo .hc-qna-card * {
          color: #ffff00 !important;
        }
        body.contraste-negativo .hc-qna-question {
          border-left: 3px solid #ffff00 !important;
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-[#00AEEF]">
            {t?.dashboard?.standardLayout?.citizenshipHub || "Transparência ao Cidadão"}
          </span>
          <h3 className="text-xs font-black text-[#0B2341] mt-0.5">
            {t?.dashboard?.standardLayout?.questionsAnswers || "Respostas Diretas"}
          </h3>
        </div>
        <HelpCircle className="h-4 w-4 text-slate-400" />
      </div>

      {/* Navegador */}
      {filtrados.length > 1 && (
        <div className="flex items-center justify-between bg-slate-50 rounded-lg p-1.5 mb-3 text-[10px] text-slate-500 font-bold">
          <button
            type="button"
            onClick={handlePrev}
            className="p-1 hover:bg-slate-200 rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-[#00AEEF]"
            aria-label="Registro anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span>
            {safeIndex + 1} / {filtrados.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="p-1 hover:bg-slate-200 rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-[#00AEEF]"
            aria-label="Próximo registro"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Q&A Content */}
      <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-0.5 scrollbar-moderna bi-scroll">
        {/* QUEM É */}
        <div className="hc-qna-question pl-2 border-l-2 border-[#00AEEF]">
          <span className="text-[9px] font-bold text-slate-400 block">{q.who}</span>
          <span className="text-xs font-black text-[#0B2341] block truncate">{currentRecord?.artista}</span>
        </div>

        {/* ONDE FOI */}
        <div className="hc-qna-question pl-2 border-l-2 border-[#00AEEF]">
          <span className="text-[9px] font-bold text-slate-400 block">{q.where}</span>
          <span className="text-xs font-bold text-slate-600 block truncate">{currentRecord?.municipio}</span>
        </div>

        {/* QUANTO FOI */}
        <div className="hc-qna-question pl-2 border-l-2 border-[#00AEEF]">
          <span className="text-[9px] font-bold text-slate-400 block">{q.howMuch}</span>
          <span className="text-xs font-black text-[#0B2341] block">
            {formatCurrency(currentRecord?.valorPago || currentRecord?.valor)}
          </span>
        </div>

        {/* QUE HORAS FOI / DURAÇÃO */}
        <div className="hc-qna-question pl-2 border-l-2 border-[#00AEEF]">
          <span className="text-[9px] font-bold text-slate-400 block">
            {q.whatTime} / {q.duration}
          </span>
          {isNovo ? (
            <span className="text-xs font-bold text-[#00AEEF] flex items-center gap-1">
              <CheckCircle className="h-3.5 w-3.5 shrink-0" />
              {currentRecord.horario} | {currentRecord.duracao}
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-400 italic">
              {t?.common?.notSpecified || "Não especificado (Modelo antigo)"}
            </span>
          )}
        </div>

        {/* CREDOR */}
        <div className="hc-qna-question pl-2 border-l-2 border-slate-300">
          <span className="text-[9px] font-bold text-slate-400 block">{q.creditor}</span>
          <span className="text-[10px] font-medium text-slate-500 block truncate">{currentRecord?.nomeCredor}</span>
        </div>

        {/* ANO */}
        <div className="hc-qna-question pl-2 border-l-2 border-slate-300">
          <span className="text-[9px] font-bold text-slate-400 block">{q.year}</span>
          <span className="text-[10px] font-medium text-slate-500 block">{currentRecord?.ano}</span>
        </div>
      </div>
    </div>
  );
}
