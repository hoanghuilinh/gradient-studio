import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { SPRITE } from './sprite';
import './styles.css';

// Mount the [HL] Icons sprite once; components reference it with <use href="#i-...">.
const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
sprite.setAttribute('width', '0');
sprite.setAttribute('height', '0');
sprite.setAttribute('aria-hidden', 'true');
sprite.style.position = 'absolute';
sprite.innerHTML = `<defs>${SPRITE}</defs>`;
document.body.prepend(sprite);

// Page-view counts on Vercel only (cookie-free). Other hosts never load the script.
if (__VERCEL__) import('@vercel/analytics').then(({ inject }) => inject());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
