#!/usr/bin/env node
/* 애니 · 만화 코스프레 목록(data/anime-cosplay.json, 2026-12-01) — 원본은 이 저장소. 꼴은 data/game-cosplay.json 과 같다(목록 칸도 games — 작품 하나가 게임 하나 자리).
   일상컷 코스프레 한 칸을 게임 / 애니 · 만화가 번갈아 맡는다(1안). 계획기 연결은 나중 — 그때 cutsFor 로 modest 캐릭터는 faithful 재단만 입힌다.
   node tools/anime-cosplay.cjs check   꼴(재단 열하나 = 게임 목록과 같음 + faithful · modest 는 faithful 만 · 이름 겹침 없음 · ko · roster = 수 · 열쇠가 게임 목록과 안 겹침)
   node tools/anime-cosplay.cjs sync    옆 저장소 넷(../pkm-atelier · ../element-atelier · ../sam-atelier · ../city-atelier)의 data/ 에 그대로 쓴다(커밋은 그 저장소에서 — 계획기 연결 때) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'data/anime-cosplay.json'), GAME = path.join(ROOT, 'data/game-cosplay.json');
const SIB = ['pkm-atelier', 'element-atelier', 'sam-atelier', 'city-atelier'];
const FAITHFUL = 'faithful';
/* 한 캐릭터가 입을 수 있는 재단 — modest 는 faithful 하나, 아니면 faithful 을 뺀 열하나 */
function cutsFor(d, c) {
  const all = (d.cuts || []).map(x => x.key);
  return c && c.modest ? all.filter(k => k === FAITHFUL) : all.filter(k => k !== FAITHFUL);
}
function problems(d, gameList) {
  const bad = [], G = gameList || { cuts: [], games: [] };
  const cuts = d.cuts || [], gameCuts = (G.cuts || []).filter(c => c.key !== 'faithful').map(c => JSON.stringify(c));   /* 게임 목록도 2026-12-01 부터 faithful 을 끝에 둔다 — 앞 열하나만 견준다 */
  if (cuts.length !== 12) bad.push('재단은 열둘(게임 목록 열하나 + faithful)');
  if (JSON.stringify(cuts.slice(0, 11).map(c => JSON.stringify(c))) !== JSON.stringify(gameCuts)) bad.push('앞 열하나 재단이 data/game-cosplay.json 과 다르다');
  const f = cuts[11] || {};
  if (f.key !== FAITHFUL || !f.ko || !/^cut as /.test(f.en || '') || f.modest_only !== true) bad.push('열두째 재단은 faithful(ko · en「cut as …」 · modest_only: true)');
  for (const c of cuts) if (!c.key || !c.ko || !/^cut as /.test(c.en || '')) bad.push('재단 ' + c.key);
  for (const k of ['fixed', 'pick', 'again', 'none', 'assigned', 'modest']) if (!(d.text || {})[k]) bad.push('글 ' + k);
  if (!/\{modest\}/.test((d.text || {}).modest || '')) bad.push('text.modest 에 {modest} 자리');
  if (!String(d.modest_text || '').trim() || /[가-힣]/.test(d.modest_text || '')) bad.push('modest_text(영어 한 줄)');
  if (!String(d.note || '').trim()) bad.push('note');
  const gameKeys = new Set((G.games || []).map(g => g.key).concat(Object.keys(G.excluded || {}))), seenKey = new Set();
  for (const w of d.games || []) {
    if (!/^[a-z0-9_]+$/.test(w.key || '')) bad.push('작품 열쇠 ' + w.key);
    if (seenKey.has(w.key)) bad.push('작품 열쇠 겹침 ' + w.key); seenKey.add(w.key);
    if (gameKeys.has(w.key)) bad.push(w.key + ' 가 게임 코스프레 열쇠와 겹친다(쓴 기록 scene.cosplay.game 이 섞인다)');
    if (!w.en || !String(w.ko || '').trim()) bad.push(w.key + ' 이름');
    if (w.many !== true) bad.push(w.key + ' many: true');
    const cs = w.characters;
    if (!Array.isArray(cs) || !cs.length || cs.length !== w.roster) { bad.push(w.key + ' characters · roster = 수'); continue; }
    const seen = {}, nk = x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (new Set(cs.map(c => nk(c.name))).size !== cs.length) bad.push(w.key + ' 캐릭터 이름 겹침');
    for (const c of cs) {
      if (!c.name || typeof c.female !== 'boolean') bad.push(w.key + ' ' + c.name + ' 이름 · female');
      if (!String(c.ko || '').trim()) bad.push(w.key + ' ' + c.name + ' 한글 이름(ko)');
      if ('modest' in c && c.modest !== true) bad.push(w.key + ' ' + c.name + ' modest 는 true 이거나 없다');
      for (const n of [c.name].concat(c.aka || [])) {
        if (typeof n !== 'string' || !n.trim()) bad.push(w.key + ' ' + c.name + ' aka 는 글자 목록');
        else if (seen[nk(n)] && seen[nk(n)] !== c.name) bad.push(w.key + ' 이름 ' + n + ' 가 ' + seen[nk(n)] + ' · ' + c.name + ' 둘에');
        else seen[nk(n)] = c.name;
      }
      const ok = cutsFor(d, c);
      if (c.modest ? !(ok.length === 1 && ok[0] === FAITHFUL) : (!ok.length || ok.includes(FAITHFUL))) bad.push(w.key + ' ' + c.name + ' 재단(modest 는 faithful 만, 아니면 faithful 없이)');
    }
  }
  return bad;
}
function load() { return [JSON.parse(fs.readFileSync(SRC, 'utf8')), JSON.parse(fs.readFileSync(GAME, 'utf8'))]; }
function check() {
  const [d, G] = load(), bad = problems(d, G);
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  const cs = d.games.flatMap(w => w.characters);
  console.log('PASS 애니 · 만화 코스프레 목록: 작품 ' + d.games.length + ' · 캐릭터 ' + cs.length + '(여 ' + cs.filter(c => c.female).length + ' · 남 ' + cs.filter(c => !c.female).length + ' · modest ' + cs.filter(c => c.modest).length + ') · 재단 ' + d.cuts.length + '(faithful 은 modest 만)');
}
function sync() {
  const t = fs.readFileSync(SRC, 'utf8');
  for (const s of SIB) { const dir = path.join(ROOT, '..', s, 'data'); if (!fs.existsSync(dir)) { console.log('없음 ' + s); continue; } fs.writeFileSync(path.join(dir, 'anime-cosplay.json'), t); console.log('→ ' + s + '/data/anime-cosplay.json'); }
}
module.exports = { cutsFor, problems, FAITHFUL };
if (require.main === module) ({ check, sync }[process.argv[2] || 'check'] || check)();
