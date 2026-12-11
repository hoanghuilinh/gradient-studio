import { CHANGELOG } from '@/data/changelog';

const LABEL = { new: 'New', improved: 'Improved', removed: 'Removed' } as const;

export function NewsView() {
  return (
    <div className="page news">
      <div className="page-head">
        <div>
          <h2>What&apos;s new</h2>
          <p>Changes to Gradient Studio, newest first.</p>
        </div>
      </div>
      {CHANGELOG.map((r) => (
        <article className="release" key={r.version}>
          <header>
            <span className="release-version">{r.version}</span>
            <time dateTime={r.date}>{new Date(`${r.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
          </header>
          <h3>{r.title}</h3>
          <ul>
            {r.items.map((it, i) => (
              <li key={i}>
                <span className={`tag tag-${it.tag}`}>{LABEL[it.tag]}</span>
                <span>{it.text}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
