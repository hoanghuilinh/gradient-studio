// Icons come from the [HL] Icons sprite in src/sprite.ts (mounted once in main.tsx).
export type IconName =
  | 'sun' | 'moon' | 'shuffle' | 'magic-wand' | 'undo' | 'redo' | 'keyboard' | 'bookmark' | 'download' | 'expand'
  | 'media-play' | 'media-pause' | 'plus' | 'xmark' | 'trash' | 'copy' | 'check' | 'code'
  | 'image' | 'chevron-down' | 'link' | 'video';

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}
