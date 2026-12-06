const workspaceAnchors = new Set(['#home', '#skills', '#announcements', '#settings', '#admin', '#members']);

export function workspaceEntry(hash: string, standalone: boolean) {
  if (workspaceAnchors.has(hash)) return '/builders' + hash;
  return standalone && !hash ? '/builders' : null;
}
