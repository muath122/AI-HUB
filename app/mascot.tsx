'use client';

import { useState } from 'react';

const sprite = [
  '.......h........', '......hwh.......', '.......h........',
  '....dddddddd....', '...dhhhhhhhbd...', '..dhwwwwhhhbbd..',
  '..dhdddddddbbd..', '..dhdwddwddbbd..', '..dhdwddwddbbd..',
  '..dhdddddddbbd..', '...dhhwwhhbd....', '....dbbbbd......',
  '....dbhhbd......', '....dddddd......', '....dd..dd......',
];

export function Mascot({ locale }: { locale: 'ar' | 'en' }) {
  const [moves, setMoves] = useState(0);
  return <div className="mascot-dock">
    <button type="button" className="mascot-button" onClick={() => setMoves((count) => count + 1)}
      aria-label={locale === 'ar' ? 'شخصية AI HUB، شغّل حركة 6–7' : 'AI HUB mascot, play 6–7 animation'}>
      <span key={moves} className={moves ? 'pixel-stage pixel-playing' : 'pixel-stage'} aria-hidden="true" dir="ltr">
        <span className="pixel-hand pixel-hand-left"/><span className="pixel-hand pixel-hand-right"/>
        <span className="pixel-sprite">{sprite.join('').split('').map((pixel, index) =>
          <i key={index} data-pixel={pixel}/>)}</span>
        <span className="pixel-number pixel-six">6</span><span className="pixel-number pixel-seven">7</span>
      </span>
    </button>
  </div>;
}
