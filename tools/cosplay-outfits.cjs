#!/usr/bin/env node
// Canonical cosplay candidates and derived runtime rows. Ordinary outfits are never rewritten.
'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), CO = require('../lib/cosplay-outfits.js');
const SIB = ['pkm', 'element', 'sam', 'city', 'bestiary'].map(x => x + '-atelier');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, x) => fs.writeFileSync(p, JSON.stringify(x, null, 1) + '\n');
function check() {
  const G = read(path.join(ROOT, 'data/game-cosplay.json')), A = read(path.join(ROOT, 'data/anime-cosplay.json'));
  assert.deepEqual(G.cuts, A.cuts, 'game/anime tailoring and candidate parity');
  assert.equal(CO.active(G).length, 21);
  assert.deepEqual(G.cuts.filter(c => c.legacy).map(c => c.key), ['bikini', 'one_piece', 'micro_bikini']);
  const tree = read(path.join(ROOT, 'data/casual-tree.json')), keys = new Set();
  for (const c of CO.active(G)) {
    if (c.key === 'faithful') { assert(!c.outfits, 'faithful keeps the original costume'); continue; }
    assert(c.outfits.length >= 3, c.key + ' needs concrete candidates');
    for (const o of c.outfits) {
      assert(o.key.startsWith('gc_' + c.key + '__') && !keys.has(o.key), o.key); keys.add(o.key);
      assert(o.en && o.ko && o.design && Array.isArray(o.features), o.key + ' metadata');
      if (o.ref) {
        const f = tree.outfits.find(f => f.key === o.ref.family), i = f && f.items.find(i => i.key === o.ref.item);
        assert(i, o.key + ' source reference');
        if (o.kind === 'linked') assert.equal(o.en, i.en, o.key + ' linked description');
      }
      assert(CO.valid(G, { cut: c.key, outfit: o }));
    }
  }
  const swim = G.cuts.find(c => c.key === 'swim');
  assert(swim.outfits.some(o => o.group === 'bikini') && swim.outfits.some(o => o.group === 'onepiece'));
  console.log('PASS cosplay wardrobe: 21 active cuts · ' + keys.size + ' candidates · 3 legacy swim cuts · references');
}
function sync() {
  check();
  const G = read(path.join(ROOT, 'data/game-cosplay.json')), helper = fs.readFileSync(path.join(ROOT, 'lib/cosplay-outfits.js'), 'utf8');
  for (const name of SIB) {
    const dir = path.join(ROOT, '..', name); if (!fs.existsSync(dir)) continue;
    for (const f of ['game-cosplay.json', 'anime-cosplay.json']) fs.copyFileSync(path.join(ROOT, 'data', f), path.join(dir, 'data', f));
    fs.writeFileSync(path.join(dir, 'lib/cosplay-outfits.js'), helper);
    if (name === 'pkm-atelier') {
      const p = path.join(dir, 'lib/game-cosplay.js'), s = fs.readFileSync(p, 'utf8');
      const block = '/* BEGIN generated cosplay-outfits runtime */\n' + helper + '/* END generated cosplay-outfits runtime */\n';
      fs.writeFileSync(p, /\/\* BEGIN generated cosplay-outfits runtime \*\/[\s\S]*?\/\* END generated cosplay-outfits runtime \*\/\n/.test(s) ? s.replace(/\/\* BEGIN generated cosplay-outfits runtime \*\/[\s\S]*?\/\* END generated cosplay-outfits runtime \*\/\n/, () => block) : block + s);
    }
    const p = path.join(dir, 'data/casual-tree.json'), vp = path.join(dir, 'data/casual-tree-v2.json');
    const tree = read(p), v = read(vp), fam = tree.outfits.find(f => f.key === 'game_cosplay');
    if (!fam) continue;
    fam.items = fam.items.filter(i => !i.outfit);
    fam.items.forEach(i => { if ((i.cut || i.key.replace(/^gcm?_/, '')) !== 'faithful') i.legacy = true; });
    fam.classes = CO.active(G).map(c => ({ key: c.key, ko: c.ko }));
    const defaults = v.outfit_features.defaults.game_cosplay || [];
    for (const c of CO.active(G)) for (const o of c.outfits || []) {
      fam.items.push({ key: o.key, ko: o.ko, en: o.en, cut: c.key, cls: c.key, adult: true, outfit: o });
      v.outfit_features.add[o.key] = o.features.filter(f => !defaults.includes(f));
      v.outfit_features.remove[o.key] = defaults.filter(f => !o.features.includes(f));
    }
    write(p, tree); write(vp, v);
  }
}
module.exports = { check, sync };
if (require.main === module) (process.argv[2] === 'sync' ? sync : check)();
