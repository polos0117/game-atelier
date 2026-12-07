# 코스튬 재단과 실제 의상

2026-12-07: 애니·게임 코스튬은 **재단 → 실제 의상 → 원작 색·무늬·상징 소품** 순서로 정한다. 입는 사람의 외모는 각 공방의 성인 인물이다.

- 활성 재단 21개. `faithful`은 원작 의상 그대로이며 후보를 덧붙이지 않는다.
- 나머지 20개 재단에 실제 의상 65개. 수영복은 비키니 4개·원피스 4개, 나머지는 재단마다 3개다.
- 기존 일반 의상과 같은 디자인은 `kind: linked`, `ref: {family, item}`으로 연결한다. 후보가 부족하거나 기존 글에 다른 의상이 포함되면 `variation` 또는 `dedicated` 디자인을 쓴다. 일반 의상 원본은 바꾸지 않는다.
- 겨울·일상·축제·정장·운동·로브 등의 후보도 열린 목선, 짧은 길이, 등·옆선 등 디자인에 맞는 형태로 구성한다. `modest_ok`는 기존 재단 선택 무게를 보존하는 분류이며 캐릭터별 제한이 아니다.

## 저장과 선택

목록 원본은 이 저장소의 `data/game-cosplay.json`과 `data/anime-cosplay.json`이다. 두 목록의 `cuts[].outfits`는 같다. 후보에는 `key`, `design`, `ko`, `en`, `features`, `kind`를 저장한다. 기존 옷을 참조하면 `ref`, 수영복이면 `group`도 저장한다.

새 계획은 `scene.item = 후보 key`와 `scene.cosplay.outfit = 후보 스냅샷`을 함께 기록한다. 스냅샷의 의상 글과 특징을 프롬프트·자세·사건 검사에서 사용한다. 저장한 의상을 다시 무작위로 고르지 않는다. `generation.cosplay`가 간략한 기록이어도 같은 작품·인물·재단의 장면에 스냅샷이 있으면 사용 기록에 복구한다.

같은 씨앗과 같은 사용 기록이면 같은 후보가 나온다. 같은 `design`은 재단이 달라도 사용 횟수를 합산하고, 적게 쓴 것 → 오래전에 쓴 것 → 씨앗 순서로 선택한다. 수영복은 먼저 비키니·원피스 사용량을 균형 있게 맞춘다. 도시·이물공방은 세계별 허용 표현에 맞는 후보만 고른다.

새 프롬프트는 선택한 의상의 정확한 모양에 원작 색·무늬·상징 소품을 입힌다. 원작 의상 전체 설명을 뒤에 붙여 비키니와 긴 코트 등 서로 다른 의상이 겹치게 하지 않는다.

## 이전 기록

`bikini`, `one_piece`, `micro_bikini` 재단과 기존 `gc_…`, `gcm_…` 의상 행은 삭제하지 않는다. 새 선택 목록에서는 숨기고, 해당 의상을 저장한 기록에서는 계속 읽는다. 후보 스냅샷이 없는 기록은 이전 프롬프트 조립 방식을 사용한다. 사용 횟수를 셀 때만 이전 수영복 재단 셋을 `swim`으로 묶는다.

한 번 배포한 후보 ID는 다른 디자인으로 재사용하지 않는다. 디자인을 바꿀 때는 새 ID를 추가하고 과거 기록이 가리키는 ID를 유지한다. 기존 스냅샷 글은 현재 목록과 다르더라도 보존한다.

## 동기화와 검사

```sh
node tools/cosplay-outfits.cjs check
node tools/cosplay-outfits.cjs sync
node tests/cosplay-outfits.cjs
```

`sync`는 포켓몬·원소·삼국지·도시·이물공방에 두 목록과 선택 모듈을 복사하고 `game_cosplay` 의상 행·의상 특징을 생성한다. 포켓몬의 독립 실행형 `lib/game-cosplay.js` 안 선택 모듈도 함께 갱신한다. 기존 `game-cosplay.cjs sync`, `anime-cosplay.cjs sync`도 같은 경로를 사용한다. 일반 의상 행은 동기화 대상이 아니다.

공용 트리 런타임의 원본은 `style-atelier/shared/lib/casual-tree-v2.js`이며, 다섯 공방에 동일하게 배포한다. 게임공방 자체의 일반 일상컷·`hero_costume` 생성기는 이번 코스프레 소비자 변경 대상에 포함하지 않는다.

소비자 확인: 포켓몬 `tests/casual-plan-v2.cjs`, `tests/cosplay-outfits-screen.cjs`; 원소 `tests/casual-cosplay.cjs`; 삼국지 `tests/cosplay-runtime.cjs`; 도시·이물 `tests/casual-plan.cjs`; 공용 `style-atelier/tests/shared.cjs`.
