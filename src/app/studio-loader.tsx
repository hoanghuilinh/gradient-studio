'use client';

import dynamic from 'next/dynamic';

// The studio reads window, localStorage and WebGL as soon as it loads, so it only renders
// in the browser.
const App = dynamic(() => import('@/components/app').then((m) => m.App), { ssr: false });

export function StudioLoader() {
  return <App />;
}
