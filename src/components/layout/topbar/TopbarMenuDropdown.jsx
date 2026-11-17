import React from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import LanguageSwitcher from "../../ui/LanguageSwitcher";
import { TopbarMenuLinks } from "./TopbarNavLinks";

export default function TopbarMenuDropdown({
  isOpen,
  navLinks,
  activeSection,
  onNavigate,
  lookerShareUrl,
  accessPanelLabel,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="hc-topbar-dropdown absolute right-4 top-full w-[300px] border-x-[3px] border-b-[3px] border-[#00AEEF] bg-[#0B2341] px-5 pb-5 pt-2 sm:right-6 lg:right-10"
        >
          <div className="flex flex-col gap-1">
            <TopbarMenuLinks
              links={navLinks}
              activeSection={activeSection}
              onNavigate={onNavigate}
            />

            <div className="my-3" />

            <LanguageSwitcher className="justify-center" />

            <Link
              to={lookerShareUrl}
              className="hc-topbar-btn letreiro mt-3 flex items-center justify-center gap-2 rounded-[3px] bg-[#00AEEF] px-5 py-3.5 text-xl text-[#0B2341] transition-colors hover:bg-white sm:hidden"
            >
              {accessPanelLabel}
              <ExternalLink size={14} strokeWidth={2.5} />
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
