import React from "react";
import { Wrench } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

// Ligada pela variável de ambiente VITE_MODO_MANUTENCAO=true (ex.: na Vercel),
// durante migração ou conferência das bases. Não exibe nenhum dado.
export default function MaintenanceScreen() {
  const { t } = useLanguage();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B2341] px-4">
      <div className="w-full max-w-xl rounded-[2rem] bg-white px-6 py-10 text-center shadow-2xl md:px-10">
        <img
          src="/images/empeturlogo.png"
          alt="EMPETUR"
          className="mx-auto mb-6 h-14 w-auto"
        />
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50">
          <Wrench className="h-7 w-7 text-[#00AEEF]" strokeWidth={2} />
        </div>
        <h1 className="mb-3 text-2xl font-black tracking-tight text-[#0B2341]">
          {t.maintenance.title}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">{t.maintenance.description}</p>
      </div>
    </main>
  );
}
