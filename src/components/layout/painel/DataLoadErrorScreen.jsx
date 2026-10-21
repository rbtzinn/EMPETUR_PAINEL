import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useLanguage } from "../../../contexts/LanguageContext";

// Exibida quando alguma base oficial não pôde ser carregada. O painel não
// mostra números parciais: ou carrega tudo, ou avisa que está indisponível.
export default function DataLoadErrorScreen({ onRetry, compact = false }) {
  const { t } = useLanguage();
  const texts = t.dataError;

  return (
    <div
      className={`hc-bg-painel flex items-center justify-center bg-[#F8FAFC] px-4 ${
        compact ? "py-24" : "min-h-screen py-10"
      }`}
    >
      <style>{`
        body.contraste-negativo .hc-data-error-card { background-color: #000 !important; border: 2px solid #ffea00 !important; box-shadow: none !important; }
        body.contraste-negativo .hc-data-error-card h2,
        body.contraste-negativo .hc-data-error-card p,
        body.contraste-negativo .hc-data-error-card svg { color: #ffea00 !important; }
        body.contraste-negativo .hc-data-error-card button { background-color: #ffea00 !important; color: #000 !important; }
      `}</style>

      <div
        role="alert"
        className="hc-data-error-card w-full max-w-xl rounded-[2rem] border border-amber-200 bg-white px-6 py-8 text-center shadow-[0_30px_90px_-56px_rgba(11,35,65,0.35)] md:px-10 md:py-10"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50">
          <AlertTriangle className="h-8 w-8 text-amber-500" strokeWidth={2} />
        </div>
        <h2 className="mb-3 text-2xl font-black tracking-tight text-[#0B2341]">
          {texts.title}
        </h2>
        <p className="mb-2 text-sm leading-relaxed text-slate-600">
          {texts.description}
        </p>
        <p className="mb-8 text-xs leading-relaxed text-slate-500">{texts.contact}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0B2341] px-8 py-4 text-sm font-black uppercase tracking-wider text-white transition-colors hover:bg-[#00AEEF] focus:outline-none focus:ring-4 focus:ring-[#00AEEF]/30"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={2.5} />
            {texts.retry}
          </button>
        )}
      </div>
    </div>
  );
}
