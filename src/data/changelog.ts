// Newest first. Dates are YYYY-MM-DD.
export interface Release {
  version: string;
  date: string;
  title: string;
  items: { tag: 'new' | 'improved' | 'removed'; text: string }[];
}

export const CHANGELOG: Release[] = [
  {
    version: '1.0',
    date: '2026-12-11',
    title: 'A fresh studio',
    items: [
      { tag: 'new', text: 'All 34 styles in one visual grid, grouped as Soft, Lines, Shapes and Scenes.' },
      { tag: 'new', text: 'Video export in 720p, 1080p and phone size.' },
      { tag: 'new', text: 'Gallery with 24 ready-made starting points you can open and edit.' },
      { tag: 'new', text: 'Palettes page: every colour has a name, and one click copies its hex code.' },
      { tag: 'new', text: 'Centre ring for Radial, Conic, Rings, Blocks and Forms.' },
      { tag: 'new', text: 'Copy image: put a PNG on the clipboard (canvas size, wide or square) and paste it into Figma, Notion or a chat. Cmd or Ctrl+C in the studio copies it too.' },
      { tag: 'improved', text: 'Colours blend in OKLab, so mixes stay bright instead of turning grey.' },
      { tag: 'improved', text: 'The panel follows your work: 1 Style, 2 Colours, 3 Adjust.' },
      { tag: 'improved', text: 'Your draft comes back on its own, without a pop-up over the canvas.' },
      { tag: 'improved', text: 'Everything is free: every style, every export size, unlimited saves. The code is open source under the MIT licence.' },
      { tag: 'removed', text: 'The Text and Image tabs.' },
      { tag: 'removed', text: 'The Pro plan.' },
    ],
  },
];
