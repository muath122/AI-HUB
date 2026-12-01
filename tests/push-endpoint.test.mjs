import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowedEndpoint } from '../lib/push-endpoint.mjs';

test('accepts HTTPS browser push providers', () => {
  assert.equal(allowedEndpoint('https://fcm.googleapis.com/fcm/send/example'), true);
  assert.equal(allowedEndpoint('https://web.push.apple.com/example'), true);
});

test('rejects arbitrary hosts, disallowed protocols, ports and embedded credentials', () => {
  for (const url of [
    'https://127.0.0.1/push',
    'https://fcm.googleapis.com.example.net/push',
    'https://fcm.googleapis.com@localhost/push',
    'https://name@fcm.googleapis.com/push',
    'https://fcm.googleapis.com:8443/push',
    'http://fcm.googleapis.com/push',
    'not-an-endpoint',
  ]) assert.equal(allowedEndpoint(url), false, url);
});
