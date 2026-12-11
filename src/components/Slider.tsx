import type { CSSProperties } from 'react';

interface Props {
  label: string;
  value: number; // 0..1
  onChange: (v: number) => void;
  format?: (v: number) => string;
  defaultValue?: number;
}

export function Slider({ label, value, onChange, format, defaultValue }: Props) {
  const text = format ? format(value) : `${Math.round(value * 100)}%`;
  return (
    <label className="slider" style={{ '--v': value } as CSSProperties}>
      <span className="slider-label">{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.005}
        value={value}
        aria-valuetext={text}
        onChange={(e) => onChange(+e.target.value)}
        onDoubleClick={() => defaultValue !== undefined && onChange(defaultValue)}
        title={defaultValue !== undefined ? 'Double-click to reset' : undefined}
      />
      <span className="slider-value">{text}</span>
    </label>
  );
}
