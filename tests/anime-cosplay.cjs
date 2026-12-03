/* 애니 · 만화 코스프레 목록(2026-12-01) — tools/anime-cosplay.cjs 의 검사가 진짜로 막는지 */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const A = require('../tools/anime-cosplay.cjs');
const ROOT = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/anime-cosplay.json'), 'utf8'));
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8'));
const clone = x => JSON.parse(JSON.stringify(x));

assert.deepEqual(A.problems(d, G), [], '지금 목록은 통과');
const modest = d.games.flatMap(w => w.characters).find(c => c.modest), plain = d.games.flatMap(w => w.characters).find(c => !c.modest);
assert.deepEqual(A.cutsFor(d, modest), ['faithful', 'street', 'winter', 'festival', 'formal', 'sporty', 'swim'], 'modest 는 덮는 재단 일곱만(2026-12-01 「중간정도 의상」 · 수영복 버전)');
assert(!A.cutsFor(d, modest).some(k => ['bikini', 'lingerie', 'bodysuit', 'leotard', 'crop_set', 'mini_dress', 'one_piece', 'corset'].includes(k)), 'modest 엔 노출 재단 없음');
assert.equal(A.cutsFor(d, plain).length, d.cuts.length); assert(A.cutsFor(d, plain).includes('faithful') && A.cutsFor(d, plain).includes('micro_bikini'), '성인 캐릭터는 모두(노출 열일곱 + 덮는 여섯, 2026-12-01 「성인케릭터는 더 풀어줘」)');
assert(!A.cutsFor(d, modest).some(k => ['micro_bikini', 'sheer_robe', 'cutout_dress', 'backless', 'latex', 'bunny'].includes(k)), 'modest 엔 새 노출 재단도 없음');

let x = clone(d); x.cuts = x.cuts.filter(c => c.key !== 'faithful'); assert(A.problems(x, G).length, 'faithful 이 빠지면 막는다');
x = clone(d); x.cuts[0].modest_ok = true; assert(A.problems(x, G).length, '노출 재단에 modest_ok 를 붙이면 막는다');
x = clone(d); x.cuts[0].en = 'cut as something else'; assert(A.problems(x, G).length, '재단 열하나는 게임 목록과 같다');
x = clone(d); x.games[0].characters.push(clone(x.games[0].characters[0])); x.games[0].roster++; assert(A.problems(x, G).length, '이름 겹침');
x = clone(d); x.games[0].characters[0].ko = ''; assert(A.problems(x, G).length, 'ko 빠짐');
x = clone(d); x.games[0].roster++; assert(A.problems(x, G).length, 'roster = 수');
x = clone(d); x.games[0].key = G.games[0].key; assert(A.problems(x, G).length, '게임 열쇠와 겹침');
x = clone(d); x.games[0].characters[0].modest = false; assert(A.problems(x, G).length, 'modest 는 true 이거나 없다');
x = clone(d); x.modest_text = '한글'; assert(A.problems(x, G).length, 'modest_text 는 영어');

/* 사용자 말 그대로 — 수위를 낮춘 캐릭터 · 어른 쪽 */
const by = (k, n) => d.games.find(w => w.key === k).characters.find(c => c.name === n);
for (const [k, n] of [['demon_slayer', 'Tanjiro Kamado'], ['demon_slayer', 'Nezuko Kamado'], ['demon_slayer', 'Zenitsu Agatsuma'], ['violet_evergarden', 'Violet Evergarden'], ['evangelion', 'Rei Ayanami']]) assert.equal(by(k, n).modest, true, n + ' modest');
for (const [k, n] of [['fullmetal_alchemist', 'Edward Elric'], ['fullmetal_alchemist', 'Alphonse Elric (the armor)'], ['frieren', 'Frieren'], ['frieren', 'Fern'], ['frieren', 'Stark'], ['frieren', 'Himmel'], ['frieren', 'Flamme'], ['evangelion', 'Misato Katsuragi'], ['re_zero', 'Roswaal L. Mathers'], ['frieren', 'Übel'], ['violet_evergarden', 'Cattleya Baudelaire'], ['demon_slayer', 'Shinobu Kocho']]) assert(!by(k, n).modest, n + ' 는 modest 아님');
assert(!d.games.find(w => w.key === 're_zero').characters.some(c => /Beatrice/.test(c.name)), '베아트리스 없음');
assert(!d.games.find(w => w.key === 'marvel_endgame').characters.some(c => /Shuri/.test(c.name)), '슈리 없음');
assert(/No Way Home/.test(d.games.find(w => w.key === 'marvel_endgame').characters.find(c => (c.aka || []).includes('Spider-Man')).name), '스파이더맨은 노 웨이 홈 어른');
console.log('PASS 애니 · 만화 코스프레: 검사 막기 아홉 · modest 재단 · 사용자 말(수위 · 어른 · 뺀 캐릭터)');
