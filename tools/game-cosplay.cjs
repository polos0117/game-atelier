#!/usr/bin/env node
/* 게임 코스프레 목록(data/game-cosplay.json, 2026-11-15) — 원본은 이 저장소. 다섯 공방(pkm · 원소 · 삼국지 · 도시 · 이물)의 data/game-cosplay.json 은 같은 사본.
   node tools/game-cosplay.cjs check   목록 꼴(게임 열쇠가 설계표에 있다 — 코스튬 전용 작품 cosplay_only: true 는 빼고 · many 면 roster · 아니면 character · outfit · 한글 이름(ko · character_ko))
   node tools/game-cosplay.cjs sync    옆 저장소 다섯(../pkm-atelier · ../element-atelier · ../sam-atelier · ../city-atelier · ../bestiary-atelier)에 그대로 쓴다(커밋은 그 저장소에서) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'data/game-cosplay.json'), SIB = ['pkm-atelier', 'element-atelier', 'sam-atelier', 'city-atelier', 'bestiary-atelier'];
function check() {
  if (JSON.parse(fs.readFileSync(SRC, 'utf8')).outfit_version) require('./cosplay-outfits.cjs').check();
  const d = JSON.parse(fs.readFileSync(SRC, 'utf8')), G = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-design.json'), 'utf8'));
  const keys = new Set((G.games || G.cards).map(g => g.key)), bad = [];
  /* 재단 열하나 + 열두째 faithful(원작 그대로 — modest 캐릭터만, 2026-12-01 토오사카 린) */
  const cuts = d.cuts || [], mods = cuts.filter(c => c.modest_ok === true);   /* 노출 재단 열하나 + 덮는 재단(modest_ok — 2026-12-01 「중간정도 의상」) */
  const nExp = cuts.length - mods.length;   /* 노출 재단(성인 캐릭터만) 먼저, 덮는 재단 뒤 — 2026-12-01 「성인케릭터는 더 풀어줘」 로 노출 열일곱 */
  if (nExp < 11 || cuts.slice(0, nExp).some(c => c.modest_ok) || !mods.some(c => c.key === 'faithful')) bad.push('재단은 노출 재단(열하나 이상) 먼저 + 덮는 재단(faithful 포함)');
  for (const c of cuts) if (!c.key || !c.ko || !/^cut as /.test(c.en || '')) bad.push('재단 ' + c.key);
  for (const c of cuts) if ('en_adult' in c && (!c.modest_ok || !/^cut as /.test(c.en_adult || ''))) bad.push('재단 ' + c.key + ' en_adult(덮는 재단만 · 「cut as …」)');   /* 성인 캐릭터용 글(2026-12-01) */
  if (!/\{modest\}/.test((d.text || {}).modest || '') || !String(d.modest_text || '').trim() || /[가-힣]/.test(d.modest_text || '')) bad.push('modest 글(text.modest 의 {modest} · modest_text 영어 한 줄)');
  for (const g of d.games || []) for (const c of g.characters || []) if ('modest' in c) bad.push(g.key + ' ' + c.name + ' 캐릭터별 modest 지정은 사용하지 않는다');
  for (const g of d.games || []) {
    /* 코스튬 전용 작품(2026-12-14 사용자 — 설계표에 없는 작품을 코스프레 목록에만): cosplay_only: true 면 설계표 등록만 안 본다(나머지 꼴 검사는 그대로).
       설계표에 들어오면 플래그를 빼게 멈춘다 — 낡은 예외가 남지 않게 */
    if ('cosplay_only' in g) {
      if (g.cosplay_only !== true) bad.push(g.key + ' cosplay_only 는 true 만(아니면 칸을 뺀다)');
      if (keys.has(g.key)) bad.push(g.key + ' 는 설계표에 있다 — cosplay_only 를 뺀다');
    } else if (!keys.has(g.key)) bad.push('설계표에 없는 게임 ' + g.key + ' — 코스튬 전용이면 cosplay_only: true');
    if (!g.en || !g.ko) bad.push(g.key + ' 이름');
    if (g.many ? !(g.roster > 0) : !(g.character && g.outfit)) bad.push(g.key + (g.many ? ' roster' : ' character · outfit'));
    if (g.many && (!Array.isArray(g.characters) || g.characters.length !== g.roster || new Set(g.characters.map(c => c.name)).size !== g.characters.length || g.characters.some(c => !c.name || typeof c.female !== 'boolean'))) bad.push(g.key + ' characters(이름 · female · 겹침 없음 · roster = 수)');
    /* 한글 이름(2026-11-17 사용자 「캐릭터 한글 이름도 채워줘」) — 허브 일상컷 목록 · 세 공방 색인(cosplay.characterKo)이 읽는다. 주인공 하나는 character_ko */
    if (g.many) for (const c of g.characters || []) if (!String(c.ko || '').trim()) bad.push(g.key + ' ' + c.name + ' 한글 이름(ko)');
    /* aka — 다른 표기(2026-11-17, 기록 · 계획 이름 맞추기). 문자열 목록이고, 같은 게임의 다른 캐릭터 이름 · aka 와 겹치지 않는다(대소문자 · 빈칸 무시) */
    if (g.many) { const seen = {}, nk = x => String(x || '').trim().toLowerCase().replace(/\s+/g, ' ');
      for (const c of g.characters || []) for (const n of [c.name].concat(c.aka || [])) { if (typeof n !== 'string' || !n.trim()) bad.push(g.key + ' ' + c.name + ' aka 는 글자 목록'); else if (seen[nk(n)] && seen[nk(n)] !== c.name) bad.push(g.key + ' 이름 ' + n + ' 가 ' + seen[nk(n)] + ' · ' + c.name + ' 둘에'); else seen[nk(n)] = c.name; } }
    if (!g.many && !String(g.character_ko || '').trim()) bad.push(g.key + ' character_ko');
    if (!g.many && typeof g.female !== 'boolean') bad.push(g.key + ' female(주인공 하나 — 캐릭터 위주 고르기의 여자 2 · 남자 1 무게, 2026-12-14)');
  }
  const cutKeys = new Set((d.cuts || []).map(c => c.key));
  for (const k of ['fixed', 'pick', 'again', 'none', 'assigned']) if (!(d.text || {})[k]) bad.push('글 ' + k);
  /* 설계표의 게임은 목록(games)이나 뺌(excluded — 까닭)에 꼭 있다(2026-11-16 사용자 「게임 자료를 늘리면 … 게임코스튬 갈래도 더 추가되게」).
     새 게임을 설계표에 넣으면 여기서 멈춘다 — 주인공 하나(character · outfit) · 등장인물 많음(characters) · 뺌(까닭) 가운데 하나를 사용자와 정하고 sync */
  const inList = new Set((d.games || []).map(g => g.key)), ex = d.excluded || {};
  for (const k of keys) if (!inList.has(k) && !(k in ex)) bad.push('코스프레를 정하지 않은 새 게임 ' + k + ' — games(주인공 하나 · 등장인물 많음) 나 excluded(까닭) 에 넣는다');
  for (const [k, why] of Object.entries(ex)) {
    if (!keys.has(k)) bad.push('excluded 의 ' + k + ' 는 설계표에 없다');
    if (inList.has(k)) bad.push(k + ' 가 games 와 excluded 에 둘 다');
    if (!String(why || '').trim()) bad.push('excluded.' + k + ' 까닭이 비었다');
  }
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  console.log('PASS 게임 코스프레 목록: 게임 ' + d.games.length + '(등장인물 많음 ' + d.games.filter(g => g.many).length + ') · 뺌 ' + Object.keys(d.excluded || {}).length + ' · 코스튬 전용 ' + d.games.filter(g => g.cosplay_only === true).length + ' · 설계표 ' + keys.size + ' 다 정함 · 활성 재단 ' + d.cuts.filter(c => !c.legacy).length + ' · 기록 호환 재단 ' + d.cuts.filter(c => c.legacy).length);
}
function sync() {
  if (JSON.parse(fs.readFileSync(SRC, 'utf8')).outfit_version) { require('./cosplay-outfits.cjs').sync(); return; }
  const t = fs.readFileSync(SRC, 'utf8');
  for (const s of SIB) { const dir = path.join(ROOT, '..', s, 'data'); if (!fs.existsSync(dir)) { console.log('없음 ' + s); continue; } fs.writeFileSync(path.join(dir, 'game-cosplay.json'), t); console.log('→ ' + s + '/data/game-cosplay.json'); }
}
({ check, sync }[process.argv[2] || 'check'] || check)();
