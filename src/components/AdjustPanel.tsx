import { styleById } from '../data/styles';
import { paramsOf, type Design } from '../state/design';
import { Icon } from './Icon';
import { Slider } from './Slider';

interface Props {
  design: Design;
  onParam: (index: number, v: number) => void;
  onChange: (patch: Partial<Design>) => void;
}

export function AdjustPanel({ design, onParam, onChange }: Props) {
  const style = styleById(design.style);
  const values = paramsOf(design);
  return (
    <div className="adjust">
      {style.params.map((p, i) => (
        <Slider key={`${style.id}-${p.key}`} label={p.label} value={values[i]} defaultValue={p.def} format={p.format} onChange={(v) => onParam(i, v)} />
      ))}
      <Slider label="Grain" value={design.grain} defaultValue={0.15} onChange={(v) => onChange({ grain: v })} />
      <div className="motion-row">
        <button
          className={`toggle ${design.motion ? 'is-on' : ''}`}
          onClick={() => onChange({ motion: !design.motion })}
          aria-pressed={design.motion}
        >
          <Icon name={design.motion ? 'media-pause' : 'media-play'} size={14} />
          {design.motion ? 'Moving' : 'Still'}
        </button>
        {design.motion && (
          <Slider label="Speed" value={design.speed} defaultValue={0.35} onChange={(v) => onChange({ speed: v })} />
        )}
      </div>
    </div>
  );
}
