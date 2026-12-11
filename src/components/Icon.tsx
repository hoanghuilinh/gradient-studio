// Icons come from the [HL] Icons sprite in src/sprite.ts (mounted once in main.tsx).
export type IconName =
  | 'sun' | 'moon' | 'shuffle' | 'undo-2' | 'bookmark' | 'share-up-right' | 'download' | 'expand'
  | 'crown' | 'media-play' | 'media-pause' | 'plus' | 'xmark' | 'trash' | 'copy' | 'check' | 'code'
  | 'image' | 'chevron-down' | 'link' | 'sparkle' | 'video';

export function Icon({ name, size = 18, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  return (
    <svg className="icon" width={size} height={size} aria-hidden="true" focusable="false">
      <use href={`#${fill ? 'f' : 'i'}-${name}`} />
    </svg>
  );
}
