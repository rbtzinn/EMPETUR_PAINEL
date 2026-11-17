import React from "react";
import DropdownPesquisavel from "../../ui/DropdownPesquisavel";
import { useLanguage } from "../../../contexts/LanguageContext";

export default function PainelFilterFields({
  fields,
  filtros,
  setFiltros,
  getOpcoes,
  className = "",
  compact = false,
  variant,
}) {
  const { t } = useLanguage();

  return (
    <div className={className}>
      {Object.entries(fields).map(([field, label]) => {
        const defaultOptions = getOpcoes(field);
        const translatedOptions = field === "modelo" && t?.dashboard?.filters?.modeloOptions
          ? [
              { value: "novo", label: t.dashboard.filters.modeloOptions.novo },
              { value: "antigo", label: t.dashboard.filters.modeloOptions.antigo }
            ]
          : defaultOptions;

        return (
          <DropdownPesquisavel
            key={field}
            label={label}
            value={filtros[field]}
            onChange={(value) =>
              setFiltros((current) => ({ ...current, [field]: value }))
            }
            options={translatedOptions}
            compact={compact}
            variant={variant}
          />
        );
      })}
    </div>
  );
}

