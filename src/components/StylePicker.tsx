import { useState } from 'react';
import { FAMILIES, STYLES, type Family, type StyleDef, type StyleId } from '../data/styles';
import { Icon } from './Icon';

interface Props {
  value: StyleId;
  thumbs: Partial<Record<StyleId, string>>;
  onPick: (id: StyleId) => void;
}

export function StylePicker({ value, thumbs, onPick }: Props) {
  const [family, setFamily] = useState<Family | 'all'>('all');
  const groups = FAMILIES.filter((f) => family === 'all' || f.id === family).map((f) => ({
    ...f,
    styles: STYLES.filter((s) => s.family === f.id),
  }));

  const card = (s: StyleDef) => (
    <button
      key={s.id}
      className={`style-card ${value === s.id ? 'is-on' : ''}`}
      onClick={() => onPick(s.id)}
      aria-pressed={value === s.id}
      title={s.hint}
    >
      <span className="style-thumb">
        {thumbs[s.id] ? <img src={thumbs[s.id]} alt="" draggable={false} /> : null}
        {s.pro && (
          <span className="pro-mark" aria-label="Pro">
            <Icon name="crown" size={12} fill />
          </span>
        )}
      </span>
      <span className="style-name">{s.name}</span>
    </button>
  );

  return (
    <div className="style-picker">
      <div className="chips" role="tablist" aria-label="Filter styles">
        {[{ id: 'all' as const, label: 'All' }, ...FAMILIES].map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={family === f.id}
            className={`chip ${family === f.id ? 'is-on' : ''}`}
            onClick={() => setFamily(f.id)}
            title={'hint' in f ? f.hint : undefined}
          >
            {f.label}
          </button>
        ))}
      </div>
      {groups.map((g) => (
        <div className="style-group" key={g.id}>
          {family === 'all' && <div className="style-group-head">{g.label} <span>{g.hint}</span></div>}
          <div className="style-grid">{g.styles.map(card)}</div>
        </div>
      ))}
    </div>
  );
}
