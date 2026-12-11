import { useState } from 'react';
import { PALETTES, type Palette } from '../data/palettes';
import { wantsLightText } from '../engine/color';
import { Icon } from './Icon';

interface Props {
  current: string; // palette name in use
  onUse: (p: Palette) => void;
  onCopy: (text: string, msg: string) => void;
}

export function PaletteView({ current, onUse, onCopy }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (hex: string) => {
    onCopy(hex, `${hex} copied`);
    setCopied(hex);
    setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1200);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Palettes</h2>
          <p>Click a colour to copy its hex code. Use a palette to send it to the studio.</p>
        </div>
      </div>
      <div className="palette-list">
        {PALETTES.map((p) => (
          <div className={`palette-row ${current === p.name ? 'is-on' : ''}`} key={p.id}>
            <div className="palette-head">
              <strong>{p.name}</strong>
              <div className="palette-actions">
                <button className="text-btn" onClick={() => onCopy(p.colours.map((c) => c.hex).join(', '), 'All hex codes copied')}>
                  <Icon name="copy" size={14} /> Copy all
                </button>
                <button className="btn btn-sm" onClick={() => onUse(p)}>
                  {current === p.name ? <><Icon name="check" size={14} /> In use</> : 'Use in studio'}
                </button>
              </div>
            </div>
            <div className="palette-swatches">
              {p.colours.map((c) => {
                const dark = wantsLightText(c.hex);
                return (
                  <button
                    key={c.hex}
                    className={`p-swatch ${dark ? 'is-dark' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => copy(c.hex)}
                    aria-label={`Copy ${c.name} ${c.hex}`}
                  >
                    <span className="p-label">
                      <span className="p-name">{c.name}</span>
                      <span className="p-hex">
                        {copied === c.hex ? <><Icon name="check" size={12} /> Copied</> : c.hex}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
