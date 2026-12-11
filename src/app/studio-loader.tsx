'use client';

import dynamic from 'next/dynamic';

// The 1.0 studio reads window and WebGL as soon as it loads, so it only renders in the
// browser. Step 2 of docs/ke-hoach-v2.md replaces it with the new layout.
const LegacyApp = dynamic(() => import('@/legacy/App').then((m) => m.App), { ssr: false });

export function StudioLoader() {
  return <LegacyApp />;
}
