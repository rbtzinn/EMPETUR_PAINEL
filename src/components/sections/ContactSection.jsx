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
import SombrinhaPlana from "./sombrinha/SombrinhaPlana";
import { useLanguage } from "../../contexts/LanguageContext";

const CONTACT_META = {
  email: {
    link: "mailto:empetur@empetur.pe.gov.br",
    icon: Mail,
  },
  phone: {
    icon: Phone,
  },
  hours: {
    link: "https://www.empetur.pe.gov.br/",
    icon: Clock,
  },
  location: {
    link: "https://maps.google.com/?q=EMPETUR",
    icon: MapPin,
  },
  esic: {
    link: "https://transparencia.pe.gov.br/participacao-cidada-pe/acesso-a-informacao/",
    icon: FileSearch,
  },
  ouvidoria: {
    link: "https://www.ouvidoria.pe.gov.br/",
    icon: MessageSquareWarning,
  },
  observatorio: {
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
          link: meta.link,
          icon: <Icon strokeWidth={2} size={24} className="lucide" />,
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
      className="l-secao l-contato"
      aria-label={t.contact.aria}
    >

      <div className="l-caixa">
        <header className="l-contato-topo">
          <h2 className="letreiro l-titulo">{t.contact.title}</h2>
          <p className="l-apoio">{t.contact.description}</p>
        </header>

        <ul className="l-canais">
          {contacts.map((contact) => {
            const conteudo = (
              <>
                <span className="l-canal-icone">{contact.icon}</span>
                <span className="l-canal-rotulo" aria-live={contact.id === "phone" ? "polite" : undefined}>
                  {contact.label}
                </span>
                <span className="l-canal-valor">{contact.value}</span>
                <span className="l-canal-nota">{contact.subValue}</span>
              </>
            );
            return (
              <li key={contact.id}>
                {contact.action ? (
                  <button type="button" onClick={contact.action} className="l-canal">
                    {conteudo}
                  </button>
                ) : (
                  <a
                    href={contact.link}
                    target={contact.link.startsWith("http") ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="l-canal"
                  >
                    {conteudo}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Fecho: a sombrinha volta, no horizonte do rodapé. */}
      <div className="l-horizonte" aria-hidden="true">
        <div data-girar="120">
          <SombrinhaPlana cores={["#FFC20E", "#00AEEF", "#FFC20E", "#00AEEF", "#FFC20E", "#00AEEF", "#FFC20E", "#00AEEF"]} />
        </div>
      </div>
    </section>
  );
}
