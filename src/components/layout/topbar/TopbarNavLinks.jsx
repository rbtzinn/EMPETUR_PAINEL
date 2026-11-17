import React from "react";

export function TopbarDesktopNav({ links, activeSection, onNavigate }) {
  return (
    <nav className="mr-2 hidden items-center gap-3 lg:flex">
      {links.slice(0, 3).map((link) => {
        const isActive = activeSection === link.id;

        return (
          <a
            key={link.id}
            href={`#${link.id}`}
            onClick={(event) => onNavigate(event, link.id)}
            aria-current={isActive ? "location" : undefined}
            className={`hc-topbar-link border-b-2 px-3 py-1.5 text-[15px] font-semibold transition-colors ${
              isActive
                ? "hc-topbar-link-active border-[#00AEEF] text-white"
                : "border-transparent text-[#D6E8F4] hover:border-white/40 hover:text-white"
            }`}
          >
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}

export function TopbarMenuLinks({ links, activeSection, onNavigate }) {
  return (
    <>
      {links.map((link) => {
        const isActive = activeSection === link.id;

        return (
          <a
            key={link.id}
            href={`#${link.id}`}
            onClick={(event) => onNavigate(event, link.id)}
            aria-current={isActive ? "location" : undefined}
            className={`hc-topbar-link letreiro flex items-center justify-between border-b border-white/10 px-1 py-3.5 text-2xl transition-colors ${
              isActive
                ? "hc-topbar-link-active text-[#00AEEF]"
                : "text-white hover:text-[#00AEEF]"
            }`}
          >
            {link.label}
          </a>
        );
      })}
    </>
  );
}
