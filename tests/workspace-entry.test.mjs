import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workspaceEntry } from '../lib/workspace-entry.ts';

test('opens the private entry point for existing standalone installs', () => {
  assert.equal(workspaceEntry('', true), '/builders');
});

test('keeps the public homepage and public links available in the browser', () => {
  assert.equal(workspaceEntry('', false), null);
  assert.equal(workspaceEntry('#partners', false), null);
  assert.equal(workspaceEntry('#partners', true), null);
});

test('preserves private notification and dashboard anchors', () => {
  assert.equal(workspaceEntry('#announcements', false), '/builders#announcements');
  assert.equal(workspaceEntry('#members', true), '/builders#members');
});
