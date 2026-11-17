import React from "react";

export default function TopbarBrand({ scrolled, onOpenModal, transparency, officialPanel }) {
  return (
    <div className="flex items-center gap-3 sm:gap-5">
      <button
        type="button"
        onClick={onOpenModal}
        className="flex items-center rounded-[3px]"
      >
        <img
          src="/images/empeturlogobranca.png"
          alt="EMPETUR"
          className={`w-auto transition-all duration-300 ${
            scrolled ? "h-10 sm:h-12" : "h-12 sm:h-14"
          }`}
        />
      </button>

      <div className="hidden h-8 w-[1px] bg-white/20 sm:block" />

      <div className="hidden flex-col xs:flex hc-topbar-text">
        <span className="letreiro text-base leading-none text-white hc-topbar-text sm:text-lg">
          {transparency}
        </span>
        <span className="mt-0.5 text-xs font-medium leading-tight text-[#00AEEF] hc-topbar-text">
          {officialPanel}
        </span>
      </div>
    </div>
  );
}
