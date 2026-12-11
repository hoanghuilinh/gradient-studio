import { PALETTES, colourName } from '../data/palettes';
import { MAX_COLOURS, MIN_COLOURS, type Design } from '../state/design';
import { Icon } from './Icon';

interface Props {
  design: Design;
  onColour: (index: number, hex: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onPreset: (id: string) => void;
}

export function ColourPanel({ design, onColour, onAdd, onRemove, onPreset }: Props) {
  const { colours } = design;
  return (
    <div className="colour-panel">
      <div className="swatches">
        {colours.map((c, i) => (
          <div className="swatch" key={i}>
            <label className="swatch-chip" style={{ background: c.hex }} title={`${colourName(c.hex) ?? 'Custom'} · ${c.hex}`}>
              <input
                type="color"
                value={c.hex.toLowerCase()}
                onChange={(e) => onColour(i, e.target.value.toUpperCase())}
                aria-label={`Colour ${i + 1}`}
              />
            </label>
            {colours.length > MIN_COLOURS && (
              <button className="swatch-remove" onClick={() => onRemove(i)} aria-label={`Remove colour ${i + 1}`}>
                <Icon name="xmark" size={10} />
              </button>
            )}
            <span className="swatch-hex">{c.hex.replace('#', '')}</span>
          </div>
        ))}
        {colours.length < MAX_COLOURS && (
          <div className="swatch">
            <button className="swatch-chip swatch-add" onClick={onAdd} aria-label="Add colour">
              <Icon name="plus" size={16} />
            </button>
            <span className="swatch-hex">&nbsp;</span>
          </div>
        )}
      </div>

      <div className="presets" aria-label="Colour presets">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            className={`preset ${design.paletteName === p.name ? 'is-on' : ''}`}
            onClick={() => onPreset(p.id)}
            title={p.name}
          >
            <span className="preset-strip">
              {p.colours.map((c) => <span key={c.hex} style={{ background: c.hex }} />)}
            </span>
            <span className="preset-name">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
