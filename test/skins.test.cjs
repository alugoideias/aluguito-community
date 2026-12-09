const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { builtins, skinList, activeSkinId, imageFormat } = require('../src/skins.cjs');

test('the public edition bundles one transparent capybara', () => {
 assert.deepEqual(skinList({}), [{id:'capivara', name:'Capivara (Comunidade)'}]);
 const png = fs.readFileSync(path.join(__dirname, '../assets', builtins[0].file));
 assert.equal(png.subarray(1, 4).toString(), 'PNG');
 assert.equal(png[25], 6);
 assert.equal(imageFormat({width:png.readUInt32BE(16), height:png.readUInt32BE(20)}), 'static');
});

test('the capybara replaces legacy built-ins without changing imported skin choices', () => {
 for (const skinId of [undefined, 'default', 'missing', 'pixel', 'frontal', 'natal', 'aventureiro', 'cientista']) {
  assert.equal(activeSkinId({skinId}), 'capivara');
 }
 assert.equal(activeSkinId({skinId:'custom', skins:[{id:'custom', name:'Meu mascote'}]}), 'custom');
});

test('the supported imported atlas layouts continue to be recognized', () => {
 for (const height of [1872, 2288]) {
  assert.equal(imageFormat({width:1536,height}), 'original');
 }
 assert.equal(imageFormat({width:1536,height:1024}), 'atlas24');
 assert.equal(imageFormat({width:512,height:512}), 'static');
});
