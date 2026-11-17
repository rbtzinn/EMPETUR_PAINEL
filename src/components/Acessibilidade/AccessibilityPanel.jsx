import {
  X,
  Contrast,
  Type,
  Palette,
  Link2,
  ImageOff,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import ToggleCard from "./ToggleCard";
import ControlRow from "./ControlRow";

const opcoesVisuais = [
  { id: "altoContraste", Icon: Contrast },
  { id: "fonteLegivel", Icon: Type },
  { id: "escalaCinza", Icon: Palette },
  { id: "destacarLinks", Icon: Link2 },
  { id: "ocultarImagens", Icon: ImageOff },
];

const ajustesDeTexto = [
  { id: "tamanhoFonte", min: 80, max: 150 },
  { id: "espacamento", min: 100, max: 150 },
  { id: "alturaLinha", min: 100, max: 200 },
];

export default function AccessibilityPanel({
  painel,
  config,
  atualizarConfig,
  ajustarNumero,
  redefinirTudo,
}) {
  const { t } = useLanguage();
  const textos = t.accessibility;

  return (
    <dialog
      ref={painel}
      id="accessibility-panel"
      className="access-dialog"
      aria-labelledby="accessibility-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) painel.current.close();
      }}
    >
      <header className="access-heading">
        <SlidersHorizontal size={22} className="access-heading-icon" aria-hidden="true" />
        <h2 id="accessibility-title">{textos.title}</h2>
        <button
          type="button"
          className="access-close"
          aria-label={t.common.close}
          onClick={() => painel.current.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="access-content">
        <section aria-labelledby="accessibility-display">
          <h3 id="accessibility-display">{textos.display}</h3>
          <div className="access-options">
            {opcoesVisuais.map(({ id, Icon }) => (
              <ToggleCard
                key={id}
                ativo={config[id]}
                label={textos[id]}
                Icon={Icon}
                onClick={() => atualizarConfig(id, !config[id])}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="accessibility-text">
          <h3 id="accessibility-text">{textos.typography}</h3>
          <div className="access-text-options">
            {ajustesDeTexto.map(({ id, min, max }) => (
              <ControlRow
                key={id}
                label={textos[id]}
                increaseLabel={textos.increase}
                decreaseLabel={textos.decrease}
                value={config[id]}
                min={min}
                max={max}
                onDecrease={() => ajustarNumero(id, -10, min, max)}
                onIncrease={() => ajustarNumero(id, 10, min, max)}
              />
            ))}
          </div>
        </section>
      </div>

      <footer className="access-footer">
        <button type="button" onClick={redefinirTudo}>
          <RotateCcw size={17} aria-hidden="true" />
          {textos.reset}
        </button>
      </footer>
    </dialog>
  );
}
