/* Concrete cosplay garments: source contracts and installed workshop integration. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..'), SIB = path.dirname(ROOT);
const CO = require('../lib/cosplay-outfits.js'), G = require('../data/game-cosplay.json');
require('../tools/cosplay-outfits.cjs').check();
const clone = x => JSON.parse(JSON.stringify(x));
const rng = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const cosplay = cut => ({ game: 'overwatch', character: 'Mercy', source: 'game', cut, round: 1 });
const seq = seed => { const used = [], r = rng(seed); for (let i = 0; i < 24; i++) used.push(CO.choose(G, cosplay('swim'), used, r)); return used; };
const swim = seq(42);
assert.deepEqual(swim, seq(42), 'seed fixes the garment as well as the tailoring');
for (let n = 1; n <= swim.length; n++) {
  const half = swim.slice(0, n), bikini = half.filter(c => c.outfit.group === 'bikini').length;
  assert(Math.abs(2 * bikini - n) <= 1, 'swimwear types stay balanced');
  if (n > 1) assert.notEqual(swim[n - 1].outfit.key, swim[n - 2].outfit.key, 'avoid immediate repeats');
}
assert.equal(new Set(swim.slice(0, 8).map(c => c.outfit.key)).size, 8, 'all swim garments before repetition');
const shared = G.cuts.find(c => c.key === 'slit_gown').outfits.find(o => o.design === 'evening.high_slit_gown');
assert(shared, 'fixture shared by slit and formal');
assert.notEqual(CO.choose(G, cosplay('formal'), [{ outfit: shared }], () => 0).outfit.design, shared.design, 'same ordinary garment counts across cuts');
const old = { game: 'overwatch', character: 'Mercy', cut: 'one_piece' }, legacy = JSON.stringify(old);
assert.equal(CO.history(G, [old])[0].cut, 'swim'); assert.equal(JSON.stringify(old), legacy, 'history normalization never mutates old records');
assert.equal(CO.choose(G, cosplay('faithful'), [], () => 0).outfit, undefined);
const first = CO.choose(G, cosplay('mini_dress'), [], () => 0);
assert(!CO.valid(G, { ...first, cut: 'latex' }));
assert(!CO.valid(G, { ...first, outfit: { ...first.outfit, key: 'missing' } }));
assert(!CO.valid(G, { ...first, outfit: { ...first.outfit, features: null } }));
const frozen = clone(first); frozen.outfit.en += ', saved garment detail';
assert(CO.valid(G, frozen), 'historical text is a snapshot, not re-resolved from the current catalogue');
assert.notEqual(first.outfit, G.cuts.find(c => c.key === 'mini_dress').outfits[0]);

let workshops = 0;
for (const name of ['pkm', 'element', 'sam', 'city', 'bestiary']) {
  const dir = path.join(SIB, name + '-atelier'); if (!fs.existsSync(dir)) continue;
  workshops++;
  const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const f of ['game-cosplay.json', 'anime-cosplay.json']) assert.equal(fs.readFileSync(path.join(dir, 'data', f), 'utf8'), fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'), name + ' catalogue parity');
  const tree = read('data/casual-tree.json'), v2 = read('data/casual-tree-v2.json'), fam = tree.outfits.find(f => f.key === 'game_cosplay');
  const ctx = { window: {}, console }; vm.createContext(ctx);
  for (const file of ['casual-tree', 'casual-tree-v2']) vm.runInContext(fs.readFileSync(path.join(dir, 'lib', file + '.js'), 'utf8'), ctx);
  const C2 = ctx.window.AtelierCasualTreeV2, t = C2.make(v2, tree);
  assert.equal(fam.classes.length, 21);
  for (const cut of CO.active(G)) for (const o of cut.outfits || []) {
    const row = fam.items.find(i => i.key === o.key); assert.deepEqual(row.outfit, o, name + ' derived garment');
    const sc = { era: 'now', place: 'arcade_hall', ofam: fam.key, item: o.key, cosplay: { ...cosplay(cut.key), outfit: o } };
    assert.deepEqual(Array.from(C2.sceneFeatures(t, sc)).sort(), [...o.features].sort(), name + ' actual silhouette features');
  }
  const sc = { treeV: 2, era: 'now', place: 'arcade_hall', ofam: fam.key, item: first.outfit.key, cosplay: frozen };
  const offered = Array.from(C2.choices(t, sc, 'item', null));
  assert(offered.includes(first.outfit.key)); assert(!offered.includes('gc_bikini'), 'legacy templates hidden from new choices');
  assert(C2.choices(t, { ...sc, item: 'gc_bikini' }, 'item', null).includes('gc_bikini'), 'saved legacy garment still offered');
  const next = G.cuts.find(c => c.key === 'mini_dress').outfits[1];
  const changed = C2.set(t, sc, 'item', next.key, null, a => a[0]);
  assert.equal(changed.item, next.key); assert.equal(changed.cosplay.outfit.key, next.key);
  assert.equal(sc.cosplay.outfit.en, frozen.outfit.en, 'selection does not mutate previous record');
  const faithful = C2.set(t, changed, 'item', 'gc_faithful', null, a => a[0]);
  assert.equal(faithful.cosplay.cut, 'faithful'); assert(!faithful.cosplay.outfit);
  if (name === 'pkm') {
    const M = require(path.join(dir, 'lib/game-cosplay.js'));
    assert(M.cosplayText(G, frozen).includes(frozen.outfit.en));
    assert.deepEqual(M.cosplayClean(G, clone(frozen)).outfit, frozen.outfit);
    const record = { generation: { cosplay: cosplay('mini_dress') }, scene: { cosplay: frozen } };
    assert.deepEqual(M.cosplayOfRecord(record).outfit, frozen.outfit, 'compact generation recovers stored snapshot');
    for (const cut of CO.active(G)) { const c = M.pickCosplay(G, [], rng(7), { cuts: [cut.key] }); assert.equal(c.cut, cut.key); if (cut.key !== 'faithful') assert(CO.valid(G, c) && c.outfit); }
  } else {
    const M = require(path.join(dir, 'tools/casual-plan.cjs'));
    for (const cut of CO.active(G)) { const c = M.pickCosplay([], rng(7), k => k === cut.key); assert.equal(c.cut, cut.key); if (cut.key !== 'faithful') assert(CO.valid(G, c) && c.outfit); }
    assert.deepEqual(M.cosplayRow({ generation: { cosplay: cosplay('mini_dress') }, scene: { cosplay: frozen } }).outfit, frozen.outfit);
    const card = M.cardOf({ element: 'fe', sam: '초선', city: 'seoul', bestiary: 'gumiho' }[name]); card.world = card.worlds[0];
    const rec = M.record(card, card.world, { ...sc, n: 3, posture: 'stand', support: 'none', frame: 'full', body: 'front', head: 'with_body', right: 'relax', left: 'relax' });
    assert(rec.prompt.includes(frozen.outfit.en), name + ' renderer uses the saved concrete garment');
    assert.deepEqual(JSON.parse(JSON.stringify(rec)).scene.cosplay.outfit, frozen.outfit, name + ' record roundtrip');
    if (name === 'city' || name === 'bestiary') {
      card.world = name === 'city' ? 'fantasy' : card.world;
      for (let seed = 1; seed <= 30; seed++) { const c = M.planCosplay(card, [], [], rng(seed)); if (c.outfit) assert(M.worldOk(card.world, c.outfit.en), name + ' world-compatible candidate'); }
    }
  }
}
console.log('PASS concrete cosplay outfits: seed · balanced swim · history · frozen snapshots · ' + workshops + ' workshop catalogues/features/manual selection/pickers');
