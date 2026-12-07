#!/usr/bin/env node
/* 애니 · 만화 코스프레 목록(data/anime-cosplay.json, 2026-12-01) — 원본은 이 저장소. 꼴은 data/game-cosplay.json 과 같다(목록 칸도 games — 작품 하나가 게임 하나 자리).
   일상컷 코스프레 한 칸을 게임 / 애니 · 만화가 번갈아 맡는다(1안). 계획기 연결은 나중 — 그때 cutsFor 로 modest 캐릭터는 덮는 재단(modest_ok)만 입힌다.
   node tools/anime-cosplay.cjs check   꼴(재단 열하나 = 게임 목록과 같음 + faithful · modest 는 덮는 재단만 · 이름 겹침 없음 · ko · roster = 수 · 열쇠가 게임 목록과 안 겹침)
   node tools/anime-cosplay.cjs sync    옆 저장소 다섯(../pkm-atelier · ../element-atelier · ../sam-atelier · ../city-atelier · ../bestiary-atelier)의 data/ 에 그대로 쓴다(커밋은 그 저장소에서 — 계획기 연결 때) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'data/anime-cosplay.json'), GAME = path.join(ROOT, 'data/game-cosplay.json');
const SIB = ['pkm-atelier', 'element-atelier', 'sam-atelier', 'city-atelier', 'bestiary-atelier'];
const FAITHFUL = 'faithful';
/* 한 캐릭터가 입을 수 있는 재단 — modest 는 덮는 재단(modest_ok — 원작 그대로 · 일상 · 겨울 · 축제 · 예복 · 트레이닝)만, 아니면 모두(2026-12-01 「중간정도 의상」) */
const EXPOSE_N = 11;
function cutsFor(d, c) {
  const cs = d.cuts || [];
  return (c && c.modest ? cs.filter(x => x.modest_ok === true) : cs).map(x => x.key);
}
function problems(d, gameList) {
  const bad = [], G = gameList || { cuts: [], games: [] };
  const cuts = d.cuts || [];
  if (JSON.stringify(cuts.map(c => JSON.stringify(c))) !== JSON.stringify((G.cuts || []).map(c => JSON.stringify(c)))) bad.push('재단이 data/game-cosplay.json 과 다르다(같은 열일곱)');
  const mods = cuts.filter(c => c.modest_ok === true);
  const nExp = cuts.length - mods.length;
  if (nExp < EXPOSE_N || cuts.slice(0, nExp).some(c => c.modest_ok) || !mods.some(c => c.key === FAITHFUL)) bad.push('재단은 노출 재단(열하나 이상) 먼저 + 덮는 재단(modest_ok · faithful 포함)');
  for (const c of cuts) if (!c.key || !c.ko || !/^cut as /.test(c.en || '')) bad.push('재단 ' + c.key);
  for (const c of cuts) if ('en_adult' in c && (!c.modest_ok || !/^cut as /.test(c.en_adult || ''))) bad.push('재단 ' + c.key + ' en_adult(덮는 재단만 · 「cut as …」)');   /* 성인 캐릭터용 글(2026-12-01) */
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
      if ('modest' in c) bad.push(w.key + ' ' + c.name + ' 캐릭터별 modest 지정은 사용하지 않는다');
      for (const n of [c.name].concat(c.aka || [])) {
        if (typeof n !== 'string' || !n.trim()) bad.push(w.key + ' ' + c.name + ' aka 는 글자 목록');
        else if (seen[nk(n)] && seen[nk(n)] !== c.name) bad.push(w.key + ' 이름 ' + n + ' 가 ' + seen[nk(n)] + ' · ' + c.name + ' 둘에');
        else seen[nk(n)] = c.name;
      }
      const ok = cutsFor(d, c);
      if (c.modest ? ok.some(k => !(cuts.find(x => x.key === k) || {}).modest_ok) : ok.length !== cuts.length) bad.push(w.key + ' ' + c.name + ' 재단(modest 는 덮는 재단만)');
    }
  }
  return bad;
}
function load() { return [JSON.parse(fs.readFileSync(SRC, 'utf8')), JSON.parse(fs.readFileSync(GAME, 'utf8'))]; }
function check() {
  if (JSON.parse(fs.readFileSync(SRC, 'utf8')).outfit_version) require('./cosplay-outfits.cjs').check();
  const [d, G] = load(), bad = problems(d, G);
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  const cs = d.games.flatMap(w => w.characters);
  console.log('PASS 애니 · 만화 코스프레 목록: 작품 ' + d.games.length + ' · 캐릭터 ' + cs.length + '(여 ' + cs.filter(c => c.female).length + ' · 남 ' + cs.filter(c => !c.female).length + ' · modest ' + cs.filter(c => c.modest).length + ') · 활성 재단 ' + d.cuts.filter(c => !c.legacy).length + ' · 기록 호환 재단 ' + d.cuts.filter(c => c.legacy).length);
}
function sync() {
  if (JSON.parse(fs.readFileSync(SRC, 'utf8')).outfit_version) { require('./cosplay-outfits.cjs').sync(); return; }
  const t = fs.readFileSync(SRC, 'utf8');
  for (const s of SIB) { const dir = path.join(ROOT, '..', s, 'data'); if (!fs.existsSync(dir)) { console.log('없음 ' + s); continue; } fs.writeFileSync(path.join(dir, 'anime-cosplay.json'), t); console.log('→ ' + s + '/data/anime-cosplay.json'); }
}
module.exports = { cutsFor, problems, FAITHFUL };
if (require.main === module) ({ check, sync }[process.argv[2] || 'check'] || check)();
