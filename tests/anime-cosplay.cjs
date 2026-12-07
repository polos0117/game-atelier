require('./cosplay-catalog.cjs');
/* 애니 · 만화 코스프레 목록(2026-12-01) — tools/anime-cosplay.cjs 의 검사가 진짜로 막는지 */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const A = require('../tools/anime-cosplay.cjs');
const ROOT = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/anime-cosplay.json'), 'utf8'));
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8'));
const clone = x => JSON.parse(JSON.stringify(x));

assert.deepEqual(A.problems(d, G), [], '지금 목록은 통과');
// 현재 목록은 모두 일반 규칙. 옛 제한 모드는 가상 자료로만 호환성을 검사한다.
for (const list of [d, G]) for (const g of list.games) for (const c of [g, ...(g.characters || [])]) {
  assert(!Object.hasOwn(c, 'modest'), (c.name || g.key) + ' 캐릭터별 제한 없음');
  assert.equal(A.cutsFor(list, c).length, list.cuts.length, '전체 재단 선택 가능');
}
const legacy = { name: 'Legacy adult costume fixture', modest: true };
assert.deepEqual(A.cutsFor(d, legacy), ['faithful', 'street', 'winter', 'festival', 'formal', 'sporty', 'swim'], '옛 자료 호환');

let x = clone(d); x.cuts = x.cuts.filter(c => c.key !== 'faithful'); assert(A.problems(x, G).length, 'faithful 이 빠지면 막는다');
x = clone(d); x.cuts[0].modest_ok = true; assert(A.problems(x, G).length, '노출 재단에 modest_ok 를 붙이면 막는다');
x = clone(d); x.cuts[0].en = 'cut as something else'; assert(A.problems(x, G).length, '재단 열하나는 게임 목록과 같다');
x = clone(d); x.games[0].characters.push(clone(x.games[0].characters[0])); x.games[0].roster++; assert(A.problems(x, G).length, '이름 겹침');
x = clone(d); x.games[0].characters[0].ko = ''; assert(A.problems(x, G).length, 'ko 빠짐');
x = clone(d); x.games[0].roster++; assert(A.problems(x, G).length, 'roster = 수');
x = clone(d); x.games[0].key = G.games[0].key; assert(A.problems(x, G).length, '게임 열쇠와 겹침');
x = clone(d); x.games[0].characters[0].modest = false; assert(A.problems(x, G).length, 'false 도 캐릭터별 제한 필드로 저장하지 않는다');
x = clone(d); x.games[0].characters[0].modest = true; assert(A.problems(x, G).length, '캐릭터별 제한 재도입을 막는다');
x = clone(d); x.modest_text = '한글'; assert(A.problems(x, G).length, 'modest_text 는 영어');

/* 기존 해제 항목 및 목록 제외 조건 */
const by = (k, n) => d.games.find(w => w.key === k).characters.find(c => c.name === n);
for (const [k, n] of [['fullmetal_alchemist', 'Edward Elric'], ['fullmetal_alchemist', 'Alphonse Elric (the armor)'], ['frieren', 'Frieren'], ['frieren', 'Fern'], ['frieren', 'Stark'], ['frieren', 'Himmel'], ['frieren', 'Flamme'], ['evangelion', 'Misato Katsuragi'], ['re_zero', 'Roswaal L. Mathers'], ['frieren', 'Übel'], ['violet_evergarden', 'Cattleya Baudelaire'], ['demon_slayer', 'Shinobu Kocho']]) assert(!by(k, n).modest, n + ' 는 modest 아님');
assert(!d.games.find(w => w.key === 're_zero').characters.some(c => /Beatrice/.test(c.name)), '베아트리스 없음');
assert(!d.games.find(w => w.key === 'marvel_endgame').characters.some(c => /Shuri/.test(c.name)), '슈리 없음');
assert(/No Way Home/.test(d.games.find(w => w.key === 'marvel_endgame').characters.find(c => (c.aka || []).includes('Spider-Man')).name), '스파이더맨은 노 웨이 홈 어른');
console.log('PASS 게임·애니 전체 캐릭터 제한 없음 · 전체 재단 · 옛 자료 호환 · 목록 검사');
