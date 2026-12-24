import test from 'node:test';
import assert from 'node:assert/strict';
import { pickVirtualization, priceNoteFor, OPTION_BY_ID, VIRT_OPTIONS } from '../src/lib/applevirt.ts';
import { toolBySlug } from '../src/data/tools.ts';

test('applevirt: building a VM app always picks Apple Virtualization framework', () => {
  const pick = pickVirtualization({ need: 'build-app', budget: 'free', use: 'commercial' });
  assert.equal(pick.winner.id, 'apple-virtualization');
  assert.equal(pick.runnerUp.id, 'utm');
});

test('applevirt: Windows apps on a paid budget pick Parallels', () => {
  const pick = pickVirtualization({ need: 'windows-apps', budget: 'paid', use: 'personal' });
  assert.equal(pick.winner.id, 'parallels');
  assert.equal(pick.runnerUp.id, 'utm');
});

test('applevirt: free budget for Windows apps picks UTM', () => {
  const pick = pickVirtualization({ need: 'windows-apps', budget: 'free', use: 'personal' });
  assert.equal(pick.winner.id, 'utm');
});

test('applevirt: macOS VM on a free budget picks UTM over Apple framework', () => {
  const pick = pickVirtualization({ need: 'macos-vm', budget: 'free', use: 'personal' });
  assert.equal(pick.winner.id, 'utm');
  assert.equal(pick.runnerUp.id, 'apple-virtualization');
});

test('applevirt: containers for personal use pick OrbStack, for a team pick Docker Desktop', () => {
  const personal = pickVirtualization({ need: 'containers', budget: 'free', use: 'personal' });
  assert.equal(personal.winner.id, 'orbstack');
  const team = pickVirtualization({ need: 'containers', budget: 'paid', use: 'team' });
  assert.equal(team.winner.id, 'docker-desktop');
});

test('applevirt: commercial Linux VM with a free budget falls back to UTM', () => {
  const pick = pickVirtualization({ need: 'linux-vm', budget: 'free', use: 'commercial' });
  assert.equal(pick.winner.id, 'utm');
});

test('applevirt: price notes and registry entry are wired', () => {
  assert.match(priceNoteFor(OPTION_BY_ID.orbstack, 'commercial'), /\$8\/user\/mo/);
  assert.match(priceNoteFor(OPTION_BY_ID['docker-desktop'], 'team'), /small businesses/);
  assert.equal(VIRT_OPTIONS.length, 5);
  assert.equal(toolBySlug('apple-virtualization')?.guideOnly, true);
});
