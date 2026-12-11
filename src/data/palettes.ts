export interface NamedColour {
  name: string;
  hex: string;
}

export interface Palette {
  id: string;
  name: string;
  colours: NamedColour[];
}

export const PALETTES: Palette[] = [
  { id: 'iridescent', name: 'Iridescent cloud', colours: [
    { name: 'Moon white', hex: '#EAF4FC' }, { name: 'Lapis', hex: '#1E50A2' },
    { name: 'Peach pink', hex: '#F09199' }, { name: 'Ancient purple', hex: '#895B8A' } ] },
  { id: 'opal', name: 'Opal', colours: [
    { name: 'Pearl', hex: '#F6F1F8' }, { name: 'Ice blue', hex: '#9BD9EA' },
    { name: 'Blush', hex: '#F4B6D2' }, { name: 'Lilac', hex: '#C3B5F2' } ] },
  { id: 'lagoon', name: 'Lagoon', colours: [
    { name: 'Foam', hex: '#E9FBF8' }, { name: 'Turquoise', hex: '#2EC4C6' },
    { name: 'Deep sea', hex: '#1D4E89' }, { name: 'Shallows', hex: '#7FD8E6' } ] },
  { id: 'emerald', name: 'Emerald', colours: [
    { name: 'Mint', hex: '#BFF0D4' }, { name: 'Emerald', hex: '#1FA36B' },
    { name: 'Forest', hex: '#0B4F3C' }, { name: 'Jade', hex: '#4CD6A0' } ] },
  { id: 'solar', name: 'Solar flare', colours: [
    { name: 'Butter', hex: '#FFE9A8' }, { name: 'Tangerine', hex: '#FF8A3D' },
    { name: 'Crimson', hex: '#C81D4E' }, { name: 'Plum', hex: '#5B1A4A' } ] },
  { id: 'orchid', name: 'Orchid', colours: [
    { name: 'Orchid', hex: '#D77BD0' }, { name: 'Violet', hex: '#6B3FA0' },
    { name: 'Wisteria', hex: '#A88BE0' }, { name: 'Night', hex: '#2C1B5A' } ] },
  { id: 'peach', name: 'Peach glow', colours: [
    { name: 'Cream', hex: '#FFF1E4' }, { name: 'Peach', hex: '#FFB38A' },
    { name: 'Coral', hex: '#F07C7C' }, { name: 'Rosewood', hex: '#B9527A' } ] },
  { id: 'electric', name: 'Electric tide', colours: [
    { name: 'Sky', hex: '#7FE3FF' }, { name: 'Electric blue', hex: '#3A5BFF' },
    { name: 'Ink', hex: '#121B4A' }, { name: 'Ultraviolet', hex: '#7B4DFF' } ] },
  { id: 'sunset', name: 'Sunset', colours: [
    { name: 'Honey', hex: '#FFC76B' }, { name: 'Flame', hex: '#FF6A3D' },
    { name: 'Magenta', hex: '#C2306B' }, { name: 'Dusk', hex: '#3E2A6B' } ] },
  { id: 'mint', name: 'Mint ice', colours: [
    { name: 'Frost', hex: '#F2FFFB' }, { name: 'Mint', hex: '#9FF2D4' },
    { name: 'Glacier', hex: '#7CC6E8' }, { name: 'Teal', hex: '#2B8C8C' } ] },
  { id: 'midnight', name: 'Midnight bloom', colours: [
    { name: 'Midnight', hex: '#0F1033' }, { name: 'Indigo', hex: '#3B2B8C' },
    { name: 'Bloom', hex: '#E59BD8' }, { name: 'Lavender', hex: '#B29BFF' } ] },
  { id: 'rosegold', name: 'Rose gold', colours: [
    { name: 'Champagne', hex: '#FBE3D2' }, { name: 'Rose gold', hex: '#E7A79A' },
    { name: 'Mauve', hex: '#A8667F' }, { name: 'Blush', hex: '#F4C6C8' } ] },
];

const NAMES = new Map<string, string>();
PALETTES.forEach((p) => p.colours.forEach((c) => NAMES.set(c.hex.toUpperCase(), c.name)));

/** Friendly name for a preset colour, or undefined for a custom one. */
export const colourName = (hex: string) => NAMES.get(hex.toUpperCase());
