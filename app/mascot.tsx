'use client';

import { useState } from 'react';
import Image from 'next/image';

export function Mascot() {
  const [moves, setMoves] = useState(0);
  return <div className="mascot-dock">
    <button type="button" className="mascot-button" onClick={() => setMoves((count) => count + 1)} aria-label="AI HUB mascot">
      <span key={moves} className={moves ? 'mascot-motion mascot-dance' : 'mascot-motion'} aria-hidden="true">
        <span className="mascot-arm mascot-arm-left"/><span className="mascot-arm mascot-arm-right"/>
        <span className="mascot-body">
          <span className="mascot-face"><i/><i/></span>
          <Image src="/icon-192.png" width={21} height={21} alt=""/>
        </span>
        <span className="mascot-foot mascot-foot-left"/><span className="mascot-foot mascot-foot-right"/>
      </span>
    </button>
  </div>;
}
