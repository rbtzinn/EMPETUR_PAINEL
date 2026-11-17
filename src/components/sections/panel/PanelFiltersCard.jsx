import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink, RefreshCw } from "lucide-react";
import PainelFilterFields from "../../layout/painel/PainelFilterFields";

export default function PanelFiltersCard({
  fields,
  filtros,
  setFiltros,
  getOpcoes,
  onClear,
  lookerShareUrl,
  clearLabel,
  advancedPanelLabel,
}) {
  return (
    <div className="hc-tabela-card border-2 border-[#0B2341] bg-[#F1F9FD] p-5 md:p-7">
      <PainelFilterFields
        fields={fields}
        filtros={filtros}
        setFiltros={setFiltros}
        getOpcoes={getOpcoes}
        variant="placa"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onClear}
          className="hc-text-destaque inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] border-2 border-[#0B2341] bg-white px-5 text-sm font-semibold text-[#0B2341] transition-colors hover:bg-[#0B2341] hover:text-white"
        >
          <RefreshCw strokeWidth={2.5} size={16} /> {clearLabel}
        </button>

        <Link
          to={lookerShareUrl}
          className="hc-botao-destaque letreiro inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] bg-[#0B2341] px-6 text-xl text-white transition-colors hover:bg-[#00AEEF] hover:text-[#0B2341]"
        >
          {advancedPanelLabel}
          <ExternalLink strokeWidth={2.5} size={18} />
        </Link>
      </div>
    </div>
  );
}
