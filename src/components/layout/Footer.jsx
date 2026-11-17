import React, { useState } from "react";
import {
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Youtube,
} from "lucide-react";
import PrivacidadeModal from "../ui/PrivacidadeModal";
import { useLanguage } from "../../contexts/LanguageContext";
import CreditosPainel from "../ui/CreditosPainel";

export default function Footer() {
  const [isPrivacidadeOpen, setIsPrivacidadeOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <>
      <PrivacidadeModal
        isOpen={isPrivacidadeOpen}
        onClose={() => setIsPrivacidadeOpen(false)}
      />

      <footer className="relative overflow-hidden border-t-[3px] border-[#00AEEF] bg-[#0B2341] px-4 pb-8 pt-16 sm:px-6 md:pt-20 lg:px-10">
        <div className="relative z-10 mx-auto mb-14 grid max-w-[1400px] gap-10 md:grid-cols-12 lg:gap-14">
          <div className="md:col-span-12 lg:col-span-5">
            <img
              src="/images/empeturlogobranca.png"
              alt="EMPETUR"
              className="mb-6 h-16 w-auto opacity-90"
            />
            <div className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck size={14} className="text-[#00AEEF]" />
              {t.footer.badge}
            </div>
            <p className="mb-8 max-w-md text-[15px] leading-7 text-[#D6E8F4]">
              {t.footer.description}
            </p>

            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/empetur.pe/"
                aria-label="Instagram da EMPETUR"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da EMPETUR (abre em nova aba)"
                className="flex h-11 w-11 items-center justify-center rounded-[3px] border-2 border-white/25 text-white transition-colors hover:border-[#00AEEF] hover:bg-[#00AEEF] hover:text-[#0B2341]"
              >
                <Instagram size={18} strokeWidth={2} />
              </a>
              <a
                href="https://www.youtube.com/@empetur"
                aria-label="YouTube da EMPETUR"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube da EMPETUR (abre em nova aba)"
                className="flex h-11 w-11 items-center justify-center rounded-[3px] border-2 border-white/25 text-white transition-colors hover:border-[#00AEEF] hover:bg-[#00AEEF] hover:text-[#0B2341]"
              >
                <Youtube size={18} strokeWidth={2} />
              </a>
            </div>
          </div>

          <div className="md:col-span-6 lg:col-span-3">
            <h2 className="letreiro mb-5 text-2xl text-white">
              {t.footer.serviceTitle}
            </h2>
            <ul className="space-y-4">
              <li>
                <a
                  href="mailto:empetur@empetur.pe.gov.br"
                  className="group flex items-start gap-3 text-[#E6F1F8] transition-colors hover:text-[#00AEEF]"
                >
                  <Mail size={16} className="mt-0.5 group-hover:text-[#00AEEF]" />
                  <span className="text-sm">empetur@empetur.pe.gov.br</span>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-[#E6F1F8]">
                  <Phone size={16} className="mt-0.5" />
                  <span className="text-sm">+55 (81) 3182-8000</span>
                </div>
              </li>
              <li className="pl-7">
                <span className="block text-sm text-[#D6E8F4]">
                  {t.footer.hours}
                </span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-6 lg:col-span-4">
            <h2 className="letreiro mb-5 text-2xl text-white">
              {t.footer.locationTitle}
            </h2>
            <div className="flex items-start gap-3 text-[#E6F1F8]">
              <MapPin size={16} className="mt-1 shrink-0 text-[#00AEEF]" />
              <p className="text-sm leading-relaxed">
                Centro de Convenções de PE
                <br />
                Av. Professor Andrade Bezerra, s/n
                <br />
                <strong className="mt-1 block font-medium text-white">
                  Salgadinho, Olinda - PE
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto mb-12 max-w-[1400px] border-t-2 border-white/15 pt-8">
          <h2 className="letreiro mb-6 text-2xl text-white">
            {t.footer.teamTitle}
          </h2>
          <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {t.footer.team.map((member) => (
              <li key={member.name} className="flex items-end gap-3 border-b-2 border-dotted border-white/20 py-3">
                <span className="shrink-0 text-[15px] font-semibold text-white">
                  {member.name}
                </span>
                <span className="pontilhado text-white" aria-hidden="true" />
                <span className="shrink-0 text-sm text-[#D6E8F4]">
                  {member.role}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-4 border-t-2 border-white/15 pt-6 md:flex-row">
          <div className="flex flex-col items-center gap-1 md:items-start">
            <p className="text-center text-sm text-[#D6E8F4] md:text-left">
              © {new Date().getFullYear()} EMPETUR. {t.footer.copyright}
            </p>
            <CreditosPainel className="text-center text-xs text-[#B9D8EC] md:text-left [&_.creditos-nome]:font-semibold [&_.creditos-nome]:text-[#E6F1F8]" />
          </div>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => setIsPrivacidadeOpen(true)}
              className="text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-[#00AEEF]"
            >
              {t.footer.privacy}
            </button>
            <a
              href="https://efisco.sefaz.pe.gov.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-[#00AEEF]"
            >
              {t.footer.efisco}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
