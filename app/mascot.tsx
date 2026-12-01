'use client';

import { useState } from 'react';

const sprite = [
  '.......h........', '......hwh.......', '.......h........',
  '....dddddddd....', '...dhhhhhhhbd...', '..dhwwwwhhhbbd..',
  '..dhdddddddbbd..', '.ddhdwddwddbbdd.', '.dbhdwddwddbbbd.',
  '..dhdddddddbbd..', '...dhhwwhhbd....', '....dbbbbd......',
  '....dbhhbd......', '....dddddd......', '....dd..dd......',
];
const digits = [
  '11110..11111', '10000..00001', '10000..00010',
  '11110..00100', '10010..01000', '10010..01000', '11110..01000',
];

export function Mascot({ locale }: { locale: 'ar' | 'en' }) {
  const [moves, setMoves] = useState(0);
  return <div className="mascot-dock">
    <button type="button" className="mascot-button" onClick={() => setMoves((count) => count + 1)}
      aria-label={locale === 'ar' ? 'شخصية AI HUB، شغّل حركة 6–7' : 'AI HUB mascot, play 6–7 animation'}>
      <span key={moves} className={moves ? 'pixel-stage pixel-playing' : 'pixel-stage'} aria-hidden="true">
        <span className="pixel-sprite">{sprite.join('').split('').map((pixel, index) =>
          <i key={index} data-pixel={pixel}/>)}</span>
        <span className="pixel-digits" dir="ltr">{digits.join('').split('').map((pixel, index) =>
          <i key={index} data-lit={pixel === '1'}/>)}</span>
      </span>
    </button>
  </div>;
}
