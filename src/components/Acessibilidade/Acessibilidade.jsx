import { useEffect, useRef } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { useDraggableButton } from "./hooks/useDraggableButton";
import { useAccessibilityConfig } from "./hooks/useAccessibilityConfig";
import AccessibilityButton from "./AccessibilityButton";
import AccessibilityPanel from "./AccessibilityPanel";
import "./accessibility.css";

export default function Acessibilidade() {
  const { t } = useLanguage();
  const painel = useRef(null);
  const { posicaoY, eventos, arrastou } = useDraggableButton();
  const { config, atualizarConfig, ajustarNumero, redefinirTudo } =
    useAccessibilityConfig();

  useEffect(() => {
    const estilo = document.documentElement.style;
    if (posicaoY !== null) {
      estilo.setProperty("--access-toolbar-y", `${posicaoY}px`);
    }
    return () => estilo.removeProperty("--access-toolbar-y");
  }, [posicaoY]);

  useEffect(() => {
    if (!window.VLibras) return undefined;

    const html = document.documentElement;
    let estilosVLibras;

    const alinharVLibras = () => {
      const raiz = window.VLibrasWidget?.initBtn?.getRootNode();
      if (!(raiz instanceof ShadowRoot) || !raiz.getElementById("vlibras-access")) return;

      // Move o contêiner inteiro para que a área do widget não cubra as preferências.
      estilosVLibras = document.createElement("style");
      estilosVLibras.textContent = `
        #vlibras-access {
          top: calc(var(--access-toolbar-top) + 2px) !important;
          right: calc(var(--access-toolbar-right) + var(--access-toolbar-step)) !important;
          pointer-events: none;
        }
        #vlibras-button {
          pointer-events: auto;
        }
      `;
      raiz.append(estilosVLibras);
      html.classList.add("vlibras-alinhado");
      observador.disconnect();
    };

    const observador = new MutationObserver(alinharVLibras);
    observador.observe(document.body, { childList: true, subtree: true });
    alinharVLibras();

    return () => {
      observador.disconnect();
      estilosVLibras?.remove();
      html.classList.remove("vlibras-alinhado");
    };
  }, []);

  return (
    <>
      <AccessibilityButton
        label={t.accessibility.title}
        {...eventos}
        onClick={(event) => {
          if (event.detail === 0 || !arrastou.current) painel.current.showModal();
        }}
      />
      <AccessibilityPanel
        painel={painel}
        config={config}
        atualizarConfig={atualizarConfig}
        ajustarNumero={ajustarNumero}
        redefinirTudo={redefinirTudo}
      />
    </>
  );
}
