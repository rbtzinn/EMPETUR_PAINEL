import React from "react";
import {
  calculatePaymentDeadline,
  formatCurrency,
  maskDocument,
} from "../../../utils/dashboardFormatters";
import { INITIAL_QUICK_TABLE_ROWS } from "../../../constants/dashboard";

// Tábua de pagamentos: cada linha lê "nome ..... valor", com o rastro
// (empenho, contratado, município, ciclo, data) logo abaixo.
export default function PanelRecordsTable({
  dadosExibidos,
  filtrados,
  filtros,
  setFiltros,
  t,
  isEnglish,
  aindaTemMaisResultados,
  onShowMore,
}) {
  const toggle = (field, value) =>
    setFiltros((current) => ({
      ...current,
      [field]: current[field] === value ? "" : value,
    }));

  const headers = [
    { field: "artista", label: t.panelSection.table.artistHeader },
    { field: "nomeCredor", label: t.panelSection.table.contractorHeader, title: "Documento anonimizado (LGPD)" },
    { field: "municipio", label: t.panelSection.table.municipalityHeader },
    { field: "ciclo", label: t.panelSection.table.cycleHeader },
    { field: "dataEvento", label: t.panelSection.table.dateHeader },
  ];

  const deadline = (item) =>
    calculatePaymentDeadline(item.dataEvento, {
      pendingLabel: t.common.pendingDefinition,
      fallbackLabel: t.common.consultCommitment,
    });

  const filterButton =
    "text-left underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-[#00AEEF] focus-visible:decoration-[#00AEEF]";

  return (
    <div className="hc-tabela-card tabua border-2 border-[#0B2341] bg-white">
      <style>{`
        body.contraste-negativo .tabua-cabeca { background: #000 !important; border-bottom: 2px solid #ffea00 !important; }
        body.contraste-negativo .hc-filtered-column-header { background-color: #ffea00 !important; color: #000 !important; }
        body.contraste-negativo .hc-filtered-column-header * { color: #000 !important; }
      `}</style>

      <div className="tabua-cabeca flex flex-col gap-3 bg-[#0B2341] px-5 py-5 text-white sm:flex-row sm:items-end sm:justify-between md:px-7">
        <div>
          <h3 className="letreiro text-3xl md:text-4xl">{t.panelSection.table.title}</h3>
          <p className="mt-2 text-sm text-[#D6E8F4] hc-text-destaque">
            {t.panelSection.table.subtitle}
          </p>
        </div>
        <p className="numero-placa shrink-0 text-2xl text-[#00AEEF] hc-text-destaque" aria-live="polite">
          {dadosExibidos.length}
          <span className="text-[#D6E8F4]">/{filtrados.length}</span>{" "}
          <span className="font-sans text-sm font-medium normal-case text-[#D6E8F4] [font-stretch:100%]">
            {t.common.records}
          </span>
        </p>
      </div>

      {filtrados.length > INITIAL_QUICK_TABLE_ROWS && (
        <p className="border-b border-[#0B2341]/15 px-5 py-3 text-sm text-[#42536b] md:px-7">
          {isEnglish
            ? `Showing ${dadosExibidos.length} of ${filtrados.length} records. Use Show more to load more results.`
            : `Exibindo ${dadosExibidos.length} de ${filtrados.length} registros. Use Mostrar mais para carregar mais resultados.`}
        </p>
      )}

      {dadosExibidos.length === 0 ? (
        <div className="px-5 py-24 text-center">
          <p className="letreiro text-4xl text-[#0B2341]">—</p>
          <p className="mt-3 text-lg font-semibold text-[#0B2341] hc-text-destaque">
            {t.panelSection.table.empty}
          </p>
        </div>
      ) : (
        <>
          {/* Celular: lista de placas */}
          <ul className="divide-y-2 divide-dotted divide-[#0B2341]/25 md:hidden">
            {dadosExibidos.map((item) => (
              <li key={item.id} className="hc-tabela-linha px-5 py-4">
                <div className="flex items-end gap-2">
                  <button type="button" onClick={() => toggle("artista", item.artista)} className={`${filterButton} min-w-0 break-words text-base font-bold leading-snug text-[#0B2341]`}>
                    {item.artista}
                  </button>
                  <span className="pontilhado text-[#0B2341]" aria-hidden="true" />
                  <span className="hc-valor numero-placa shrink-0 text-xl text-[#0B2341]">
                    {formatCurrency(item.valor, t.locale)}
                  </span>
                </div>
                <p className="mt-1.5 flex flex-wrap gap-x-2 text-[13px] leading-relaxed text-[#42536b]">
                  <button type="button" onClick={() => toggle("municipio", item.municipio)} className={`${filterButton} font-semibold text-[#0B2341]`}>
                    {item.municipio}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => toggle("ciclo", item.ciclo)} className={filterButton}>
                    {item.ciclo}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{item.dataEvento}</span>
                </p>
                <p className="mt-1 text-[12px] text-[#42536b]">
                  {t.panelSection.table.ne} <span className="font-semibold tabular-nums text-[#0B2341]">{item.numeroEmpenho}</span>
                  {" · "}
                  {item.nomeCredor}
                </p>
              </li>
            ))}
          </ul>

          {/* Tela larga: tabela de verdade */}
          <div
            className="hidden max-h-[680px] overflow-auto scrollbar-moderna md:block"
            tabIndex={0}
            role="region"
            aria-label={t.panelSection.table.regionAria}
          >
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead className="hc-tabela-header sticky top-0 z-10 bg-white">
                <tr className="border-b-2 border-[#0B2341]">
                  {headers.map((header) => (
                    <th
                      key={header.label}
                      scope="col"
                      title={header.title}
                      className={`whitespace-nowrap px-5 py-3.5 text-[13px] font-semibold text-[#0B2341] hc-tabela-header ${
                        filtros?.[header.field] ? "hc-filtered-column-header bg-[#00AEEF]" : ""
                      }`}
                    >
                      {header.label}
                    </th>
                  ))}
                  <th scope="col" className="whitespace-nowrap px-5 py-3.5 text-right text-[13px] font-semibold text-[#0B2341] hc-tabela-header">
                    {t.panelSection.table.valueHeader}
                  </th>
                </tr>
              </thead>
              <tbody>
                {dadosExibidos.map((item) => (
                  <tr
                    key={item.id}
                    className="hc-tabela-linha border-b-2 border-dotted border-[#0B2341]/20 align-top transition-colors last:border-0 hover:bg-[#E6F7FD]"
                  >
                    <td className="max-w-[260px] px-5 py-4">
                      <button type="button" onClick={() => toggle("artista", item.artista)} className={`${filterButton} block max-w-full text-[15px] font-bold leading-snug text-[#0B2341] hc-text-destaque`}>
                        {item.artista}
                      </button>
                      <span className="mt-1 block text-[12px] text-[#42536b] hc-text-destaque">
                        {t.panelSection.table.ne}{" "}
                        <span className="font-semibold tabular-nums text-[#0B2341]">{item.numeroEmpenho}</span>
                      </span>
                    </td>
                    <td className="max-w-[230px] px-5 py-4">
                      <button type="button" onClick={() => toggle("nomeCredor", item.nomeCredor)} className={`${filterButton} block max-w-full text-[13px] font-semibold leading-snug text-[#0B2341] hc-text-destaque`}>
                        {item.nomeCredor}
                      </button>
                      <span className="mt-1 block text-[12px] tabular-nums text-[#42536b] hc-text-destaque">
                        {maskDocument(item.documentoCredor)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button type="button" onClick={() => toggle("municipio", item.municipio)} className={`${filterButton} text-[14px] font-semibold text-[#0B2341] hc-text-destaque`}>
                        {item.municipio}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <button type="button" onClick={() => toggle("ciclo", item.ciclo)} className={`hc-pilula ${filterButton} text-[14px] text-[#0B2341]`}>
                        {item.ciclo}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <span className="block text-[14px] font-semibold tabular-nums text-[#0B2341] hc-text-destaque">
                        {item.dataEvento}
                      </span>
                      <span className="mt-1 block text-[12px] text-[#42536b] hc-text-destaque">
                        {t.panelSection.table.deadline} <span className="tabular-nums">{deadline(item)}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <span className="hc-valor numero-placa text-2xl leading-none text-[#0B2341]">
                        {formatCurrency(item.valor, t.locale)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {aindaTemMaisResultados && (
        <div className="border-t-2 border-[#0B2341] px-5 py-4 md:px-7">
          <button
            type="button"
            onClick={onShowMore}
            className="letreiro hc-text-destaque inline-flex min-h-12 w-full items-center justify-center rounded-[3px] border-2 border-[#0B2341] px-6 text-xl text-[#0B2341] transition-colors hover:bg-[#0B2341] hover:text-white md:w-auto"
          >
            {isEnglish ? "Show more" : "Mostrar mais"}
          </button>
        </div>
      )}
    </div>
  );
}
