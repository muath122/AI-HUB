'use client';

import { useEffect } from 'react';

const privateAnchors = new Set(['#home', '#skills', '#announcements', '#settings', '#admin', '#members']);

export function LegacyWorkspace() {
  useEffect(() => {
    if (privateAnchors.has(window.location.hash)) {
      window.location.replace('/builders' + window.location.hash);
    }
  }, []);
  return null;
}
