import { styleById } from '../data/styles';
import type { SavedItem } from '../state/design';
import { Icon } from './Icon';

interface Props {
  items: SavedItem[];
  onOpen: (item: SavedItem) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export function SavedView({ items, onOpen, onDelete, onBack }: Props) {
  if (!items.length) {
    return (
      <div className="empty">
        <Icon name="bookmark" size={40} />
        <h2>Nothing saved yet</h2>
        <p>Press Save in the studio and your gradients will wait for you here.</p>
        <button className="btn btn-primary" onClick={onBack}>Back to studio</button>
      </div>
    );
  }
  return (
    <div className="saved-grid">
      {items.map((it) => (
        <div className="saved-card" key={it.id}>
          <button className="saved-open" onClick={() => onOpen(it)} aria-label={`Open ${it.name}`}>
            <img src={it.thumb} alt="" />
          </button>
          <div className="saved-meta">
            <div>
              <strong>{it.name}</strong>
              <span>{styleById(it.design.style).name} · {new Date(it.savedAt).toLocaleDateString()}</span>
            </div>
            <button className="icon-btn" onClick={() => onDelete(it.id)} aria-label={`Delete ${it.name}`}>
              <Icon name="trash" size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
