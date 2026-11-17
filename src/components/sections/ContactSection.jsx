import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  Clock,
  FileSearch,
  Mail,
  MapPin,
  MessageSquareWarning,
  Phone,
} from "lucide-react";
import FadeIn from "../ui/FadeIn";
import { useLanguage } from "../../contexts/LanguageContext";

const CONTACT_META = {
  email: {
    color: "text-[#0077B6]",
    link: "mailto:empetur@empetur.pe.gov.br",
    icon: Mail,
  },
  phone: {
    color: "text-[#0077B6]",
    copiedColor: "text-green-700",
    icon: Phone,
  },
  hours: {
    color: "text-[#0077B6]",
    link: "https://www.empetur.pe.gov.br/",
    icon: Clock,
  },
  location: {
    color: "text-[#0077B6]",
    link: "https://maps.google.com/?q=EMPETUR",
    icon: MapPin,
  },
  esic: {
    color: "text-[#0077B6]",
    link: "https://transparencia.pe.gov.br/participacao-cidada-pe/acesso-a-informacao/",
    icon: FileSearch,
  },
  ouvidoria: {
    color: "text-[#0077B6]",
    link: "https://www.ouvidoria.pe.gov.br/",
    icon: MessageSquareWarning,
  },
  observatorio: {
    color: "text-[#0077B6]",
    link: "https://www.empetur.pe.gov.br/institucional/observatorio-do-turismo",
    icon: BarChart3,
  },
};

export default function ContactSection({ id }) {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const { t } = useLanguage();

  const contacts = useMemo(
    () =>
      t.contact.contacts.map((contact) => {
        const meta = CONTACT_META[contact.id];
        const Icon = copiedPhone && contact.id === "phone" ? Check : meta.icon;

        return {
          ...contact,
          action:
            contact.id === "phone"
              ? () => {
                  navigator.clipboard.writeText("(81) 3182-8000");
                  setCopiedPhone(true);
                  setTimeout(() => setCopiedPhone(false), 2500);
                }
              : undefined,
          color:
            copiedPhone && contact.id === "phone"
              ? meta.copiedColor
              : meta.color,
          link: meta.link,
          icon: <Icon strokeWidth={1.75} size={22} className="lucide" />,
          label:
            copiedPhone && contact.id === "phone"
              ? contact.copiedLabel
              : contact.label,
          subValue:
            copiedPhone && contact.id === "phone"
              ? contact.copiedSubValue
              : contact.subValue,
        };
      }),
    [copiedPhone, t.contact.contacts]
  );

  return (
    <section
      id={id}
      className="bg-[#F1F9FD] py-20 md:py-28"
      aria-label={t.contact.aria}
    >
      <style>{`
        body.contraste-negativo #contato .hc-icon-wrapper {
          background-color: #000 !important;
          border: 1px solid #ffea00 !important;
        }
        body.contraste-negativo #contato .hc-card .lucide {
          color: #ffea00 !important;
        }
      `}</style>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <FadeIn className="relative">
          <div className="relative z-10 mb-10 max-w-3xl md:mb-14">
            <h2 data-pincel className="letreiro letreiro-sombra mb-5 text-[clamp(2.6rem,7vw,5.5rem)] text-[#0B2341] hc-text-destaque">
              {t.contact.title}
            </h2>
            <p className="max-w-2xl text-base leading-7 text-[#42536b] hc-text-desc md:text-lg">
              {t.contact.description}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-[2px] border-2 border-[#0B2341] bg-[#0B2341] md:grid-cols-2 lg:grid-cols-3">
            {contacts.map((contact, index) => {
              const isLastOdd =
                index === contacts.length - 1 && contacts.length % 3 !== 0;

              const cardContent = (
                <div
                  className={`hc-card group flex h-full items-start gap-4 bg-white p-6 text-left transition-colors duration-200 hover:bg-[#E6F7FD] md:p-7 ${
                    contact.id === "phone" && copiedPhone
                      ? "bg-green-50"
                      : ""
                  }`}
                >
                  <div
                    className={`hc-icon-wrapper mt-0.5 shrink-0 ${contact.color}`}
                  >
                    {contact.icon}
                  </div>
                  <div className="w-full">
                    <div className="mb-1 text-sm text-[#42536b] hc-text-destaque">
                      {contact.label}
                    </div>
                    <div className="mb-1.5 text-base font-semibold leading-6 text-[#0B2341] underline-offset-4 [overflow-wrap:anywhere] group-hover:underline hc-text-destaque">
                      {contact.value}
                    </div>
                    {contact.subValue && (
                      <div
                        className={`text-[13px] hc-text-desc ${
                          contact.id === "phone" && copiedPhone
                            ? "text-green-700"
                            : "text-[#42536b]"
                        }`}
                      >
                        {contact.subValue}
                      </div>
                    )}
                  </div>
                </div>
              );

              return (
                <FadeIn
                  key={contact.id}
                  delay={0.1 * index}
                  className={
                    isLastOdd
                      ? "h-full md:col-span-2 lg:col-span-3"
                      : "h-full w-full"
                  }
                >
                  {contact.action ? (
                    <button
                      type="button"
                      onClick={contact.action}
                      className="h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0077B6]"
                    >
                      {cardContent}
                    </button>
                  ) : contact.link ? (
                    <a
                      href={contact.link}
                      target={
                        contact.link.startsWith("http") ? "_blank" : "_self"
                      }
                      rel="noopener noreferrer"
                      className="block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0077B6]"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div className="h-full">{cardContent}</div>
                  )}
                </FadeIn>
              );
            })}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
