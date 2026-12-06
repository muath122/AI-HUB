import assert from 'node:assert/strict';
import { test } from 'node:test';
import config from '../next.config.ts';
import manifest from '../app/manifest.ts';

test('opens the private portal from existing installed icons and fresh installations', async () => {
  const [root] = (await config.redirects()).filter((rule) => rule.source === '/');
  assert.equal(root.destination, '/builders');
  assert.equal(manifest().start_url, '/builders');
  assert.equal(manifest().id, '/');
});
