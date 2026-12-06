import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { announcementPush } from '../lib/push-contents.ts';

test('displays the published title and Arabic preview from the push payload', async () => {
  const handlers = new Map();
  const received = [];
  const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
  runInNewContext(worker, {
    self: {
      addEventListener: (name, handler) => handlers.set(name, handler),
      registration: { showNotification: (title, options) => received.push([title, options.body]) },
    },
  });
  const payload = announcementPush('موعد الورشة', 'الورشة يوم الأحد.\n\nحضّر جهازك قبل الحضور.');
  handlers.get('push')({ data: { json: () => payload }, waitUntil() {} });
  handlers.get('push')({ data: { json: () => JSON.parse('invalid') }, waitUntil() {} });
  assert.deepEqual(received, [
    ['موعد الورشة', 'الورشة يوم الأحد. حضّر جهازك قبل الحضور.'],
    ['AI HUB', 'New announcement · إعلان جديد'],
  ]);
});

test('bounds a long preview without splitting a Unicode code point', () => {
  const { body } = announcementPush('AI HUB', '🚀'.repeat(500));
  assert.equal(body, '🚀'.repeat(219) + '…');
  assert.ok(Buffer.byteLength(body) < 900);
});

test('notification clicks open the private announcement feed', async () => {
  const handlers = new Map();
  const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
  let closed = false;
  let route;
  runInNewContext(worker, {
    self: {
      addEventListener: (name, handler) => handlers.set(name, handler),
      clients: { openWindow: (url) => { route = url; } },
    },
  });
  handlers.get('notificationclick')({ notification: { close: () => { closed = true; } }, waitUntil() {} });
  assert.equal(closed, true);
  assert.equal(route, '/builders#announcements');
});
