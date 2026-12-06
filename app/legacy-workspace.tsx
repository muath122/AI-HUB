'use client';

import { useEffect } from 'react';
import { workspaceEntry } from '../lib/workspace-entry';

export function LegacyWorkspace() {
  useEffect(() => {
    // Older installed icons can still launch the original root URL.
    const ios = navigator as Navigator & { standalone?: boolean };
    const standalone = ios.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    const destination = workspaceEntry(window.location.hash, standalone);
    if (destination) window.location.replace(destination);
  }, []);
  return null;
}
