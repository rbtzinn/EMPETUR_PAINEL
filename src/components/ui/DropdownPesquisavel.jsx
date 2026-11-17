import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Search, X, ChevronDown, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "../../contexts/LanguageContext";

function DropdownPesquisavel({ label, value, onChange, options, compact = false, variant }) {
  // "placa": versão da home (letreiro), cantos retos e rótulo legível. O /dashboard não usa.
  // "lateral": mesma placa, com rótulo claro para a sidebar azul do /dashboard.
  const lateral = variant === "lateral" && !compact;
  const placa = (variant === "placa" || lateral) && !compact;
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const wrapperRef = useRef(null);
  const { t } = useLanguage();
  const isActive = Boolean(value);
  const compactDisplayValue = value || t.common.showAll;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const normalizedSearch = searchTerm.toLowerCase();

    return options.filter((option) => {
      const optionLabel =
        typeof option === "string" ? option : option.label || option.value;
      return optionLabel.toLowerCase().includes(normalizedSearch);
    });
  }, [options, searchTerm]);

  const dropdownContent = (
    <>
      <button
        type="button"
        className={placa ? "flex w-full items-center gap-2 border-b-2 border-dotted border-[#0B2341]/25 px-4 py-3 text-left text-sm font-semibold text-[#0B2341] transition-colors hover:bg-[#E6F7FD] hc-tabela-linha hc-text-destaque" : "flex w-full items-center gap-2 border-b border-slate-50 px-4 py-3 text-left text-sm font-bold text-slate-500 transition-colors hover:bg-slate-50 hc-tabela-linha hc-text-destaque"}
        onClick={() => {
          onChange("");
          setIsOpen(false);
          setSearchTerm("");
        }}
      >
        <RotateCcw
          strokeWidth={2.5}
          className="h-4 w-4 text-[#00AEEF] hc-text-destaque"
        />
        {t.common.showAll}
      </button>

      {filteredOptions.length > 0 ? (
        <div className="py-1">
          {filteredOptions.map((option) => {
            const optionLabel =
              typeof option === "string"
                ? option
                : option.label || option.value;
            const optionValue =
              typeof option === "string" ? option : option.value;

            return (
              <button
                key={String(optionValue)}
                type="button"
                className={`w-full px-4 py-3 text-left text-sm transition-colors hc-tabela-linha hc-text-destaque ${
                  value === optionValue
                    ? placa ? "bg-[#00AEEF] font-semibold text-[#0B2341]" : "bg-blue-50/50 font-black text-[#00AEEF]"
                    : placa ? "font-medium text-[#0B2341] hover:bg-[#E6F7FD]" : "font-medium text-[#0B2341] hover:bg-slate-50"
                }`}
                onClick={() => {
                  onChange(optionValue);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                {optionLabel}
              </button>
            );
          })}
        </div>
      ) : (
        <div className={`flex flex-col items-center justify-center gap-2 px-4 py-6 text-center text-sm font-medium hc-text-destaque ${placa ? "text-[#42536b]" : "text-slate-400"}`}>
          <Search strokeWidth={1.5} className="h-6 w-6 text-slate-300" />
          {t.common.noResultsFor.replace("{term}", searchTerm)}
        </div>
      )}
    </>
  );

  return (
    <>
      <style>{`
        @keyframes filter-status-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
            box-shadow: 0 0 0 0 rgba(0, 174, 239, 0.35);
          }
          50% {
            transform: scale(1.08);
            opacity: 0.9;
            box-shadow: 0 0 0 6px rgba(0, 174, 239, 0);
          }
        }
        .hc-filter-active-dot {
          animation: filter-status-pulse 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hc-filter-active-dot {
            animation: none !important;
          }
        }
        body.contraste-negativo .hc-filter-shell[data-active="true"] {
          border-color: #ffea00 !important;
          box-shadow: 0 0 0 1px rgba(255,234,0,0.7), 0 0 0 4px rgba(255,234,0,0.12) !important;
        }
        body.contraste-negativo .hc-filter-active-dot {
          background-color: #ffea00 !important;
          box-shadow: 0 0 0 2px #000 !important;
        }
        body.contraste-negativo .hc-filter-active-bar {
          background: linear-gradient(90deg, #ffea00 0%, #fff27a 100%) !important;
        }
        body.contraste-negativo .hc-filter-active-badge {
          background-color: #ffea00 !important;
          color: #000 !important;
          border-color: #ffea00 !important;
        }
        body.contraste-negativo .hc-filter-floating-label {
          color: #ffea00 !important;
        }
      `}</style>

      <div
        className={`relative w-full ${compact ? "" : "mb-5"} ${isOpen ? "z-[160]" : "z-10"}`}
        ref={wrapperRef}
      >
      {!compact && (
        <label className={placa ? `mb-2 block text-[13px] font-semibold hc-text-destaque ${lateral ? "text-[#D6E8F4]" : "text-[#0B2341]"}` : "block px-1 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 hc-text-destaque"}>
          {label}
        </label>
      )}

      <div
        data-active={isActive ? "true" : "false"}
        className={placa ? `hc-filter-shell relative flex w-full items-center overflow-hidden rounded-[3px] border-2 bg-white transition-colors hc-card ${
          isOpen || isActive ? "border-[#00AEEF]" : "border-[#0B2341] hover:border-[#0077B6]"
        }` : `hc-filter-shell relative flex w-full items-center overflow-hidden ${compact ? "rounded-lg" : "rounded-2xl"} border bg-slate-50 shadow-sm transition-all hc-card ${
          isOpen
            ? "border-[#00AEEF] bg-white ring-4 ring-[#00AEEF]/10"
            : isActive
              ? "border-[#00AEEF] bg-white shadow-[0_0_0_1px_rgba(0,174,239,0.34),0_12px_28px_-18px_rgba(0,174,239,0.8)]"
              : "border-slate-200 hover:border-slate-300 hover:bg-slate-100"
        }`}
        title={isActive ? `${label}: ${value}` : label}
      >
        {isActive && !placa && (
          <>
            <div className={`hc-filter-active-bar absolute inset-x-0 top-0 rounded-t-[inherit] bg-gradient-to-r from-[#00AEEF] via-sky-400 to-[#0B2341] ${compact ? "h-[2px]" : "h-[3px]"}`} />
            <span
              className={`hc-filter-active-dot absolute z-[2] rounded-full bg-[#00AEEF] ${compact ? "right-1.5 top-1.5 h-2 w-2" : "right-2.5 top-2.5 h-2.5 w-2.5"}`}
              aria-hidden="true"
            />
          </>
        )}

        {compact && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start px-9 pt-1.5">
            <div className="flex min-w-0 items-center gap-1.5 pr-16">
              <span
                className={`hc-filter-floating-label truncate text-[7px] font-black uppercase tracking-[0.16em] ${
                  isActive ? "text-[#00AEEF]" : "text-slate-400"
                }`}
              >
                {label}
              </span>

              {isActive && !isOpen && (
                <span className="hc-filter-active-badge shrink-0 rounded-full border border-[#00AEEF]/20 bg-[#00AEEF]/10 px-1.5 py-[1px] text-[7px] font-black uppercase tracking-[0.16em] text-[#00AEEF]">
                  {t.dashboard.filters.badge}
                </span>
              )}
            </div>
          </div>
        )}

        <div className={`pointer-events-none absolute left-3 hc-text-destaque ${placa ? "text-[#0B2341]" : "text-slate-400"}`}>
          <Search strokeWidth={2.5} className="h-3.5 w-3.5" />
        </div>

        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={isOpen}
          aria-autocomplete="list"
          className={`w-full cursor-text truncate bg-transparent text-[#0B2341] outline-none hc-text-destaque ${placa ? "font-semibold placeholder:text-[#4E5F77]" : "font-bold capitalize placeholder-slate-400"} ${
            compact
              ? "h-[48px] pt-4 pl-9 pr-16 pb-1 text-[11px]"
              : lateral
                ? "py-3 pl-10 pr-10 text-sm"
                : "py-3.5 pl-12 pr-14 text-sm"
          }`}
          placeholder={compact ? (isOpen ? t.common.searchOrSelect : "") : (value || t.common.searchOrSelect)}
          value={compact ? (isOpen ? searchTerm : "") : (isOpen ? searchTerm : value || "")}
          onClick={() => setIsOpen(true)}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setIsOpen(true);
          }}
        />

        {compact && !isOpen && (
          <div className="pointer-events-none absolute inset-y-0 left-9 right-14 flex items-end pb-1.5">
            <span
              className={`truncate text-[11px] font-black capitalize ${
                isActive ? "text-[#0B2341]" : "text-slate-400"
              }`}
            >
              {compactDisplayValue}
            </span>
          </div>
        )}

        <div className="absolute right-3 flex items-center gap-1">
          {value && !isOpen && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onChange("");
                setSearchTerm("");
              }}
              className={`text-slate-400 transition-colors hover:text-red-500 hc-text-destaque ${compact ? 'p-0.5' : 'rounded-full p-1.5 hover:bg-red-50'}`}
              title={t.common.clear}
              aria-label={`${t.common.clear}: ${label}`}
            >
              <X strokeWidth={2.5} className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
            </button>
          )}

          <button
            type="button"
            className={`transition-colors hc-text-destaque ${
              compact
                ? `p-0.5 ${isOpen ? 'text-[#00AEEF]' : 'text-slate-400'}`
                : `rounded-full p-1.5 ${
                    isOpen
                      ? 'bg-blue-50 text-[#00AEEF]'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`
            }`}
            onClick={() => setIsOpen((open) => !open)}
            aria-label={label}
            aria-expanded={isOpen}
          >
            <ChevronDown
              strokeWidth={2.5}
              className={`h-4 w-4 transition-transform duration-300 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={placa ? "absolute left-0 right-0 z-[160] mt-1 max-h-64 w-full overflow-y-auto rounded-[3px] border-2 border-[#0B2341] bg-white py-1 shadow-[0_16px_32px_-16px_rgba(11,35,65,0.45)] scrollbar-moderna hc-card" : "absolute left-0 right-0 z-[160] mt-2 max-h-64 w-full overflow-y-auto rounded-2xl border border-slate-100 bg-white py-2 shadow-xl scrollbar-moderna hc-card"}
          >
            {dropdownContent}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
}

export default memo(DropdownPesquisavel);
