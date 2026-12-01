const providers = new Set([
  'fcm.googleapis.com',
  'updates.push.services.mozilla.com',
  'push.services.mozilla.com',
  'web.push.apple.com',
  'wns2-par02p.notify.windows.com',
]);

export function allowedEndpoint(value) {
  try {
    const url = new URL(value);
    return value.length <= 2048 && url.protocol === 'https:' &&
      !url.username && !url.password && !url.port && !url.hash &&
      providers.has(url.hostname) && url.pathname.length > 1;
  } catch {
    return false;
  }
}
