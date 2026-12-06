/* 프롬프트 자료 표 — 생성기에 나가는 영어 문구와 화면이 읽는 선택지가 전부 여기 있다.
   book-atelier 의 lib/prompt-spec.js 에서 왔다(그쪽은 pkm-atelier 에서). 2026-10-26.
   - 외형(PARAM_*)·체형/머리 도식·표정·자세·방향·구도·렌즈·일상컷 세 축·연출(ACTION_*)은 pkm·book 과 열쇠가 같다.
   - 일상컷의 장면(시대·장소·하는 일·의상)은 여기 없다 — data/casual-tree.json(트리 표)·lib/casual-tree.js 가 쥔다(2026-10-29).
     pkm·book 에서 온 일상컷 갈래·예시 표(CATS·EXAMPLE_MAP·EX_NOTE·CAT_KO·EXAMPLE_DETAIL)는 트리의 추천 조합·옷으로 옮기고 지웠다.
   - 화풍 문장은 여기 없다. data/style.json 의 판(versions[current].text)이 정본이고 생성기가 그대로 싣는다.
   - 게임마다 다른 것(인격·능력·폼 모습·명장면·실루엣·얼굴·그리지 않을 것)은 data/game-design.json 이 쥔다. 여기는 그것을
     영어 문장에 싣는 틀(GAME_LINES)과 정한 말의 영어 풀이(VOCAB_EN) 뿐이다.

   lib/words.js 와 같은 취급을 받는다 — tests/words.cjs 의 한글 검사에서 빠지고, 대신 "표 말고 아무것도 없나"를 본다. */
(function (root) {
  'use strict';

  /* ══ 게임 문장 ══
     첫 그림(인물 기준, 첨부 없음)은 고른 폼 하나로 만든다. 나머지 폼은 그 그림을 첨부하고 의상만 바꾼다.
     개방은 그 폼 그림을 첨부하고 같은 그림에서 둘레의 세계만 명장면으로 바꾼다. 일상은 확정한 그림을 첨부한다.
     설계표의 글(모습·명장면·인격·그리지 않을 것)은 한국어 그대로 싣는다 — 그림 모델은 읽지만 글자로 그리지 말라고 같이 적는다.
     book-atelier 의 BOOK_LINES 에서 왔다. 책 몸(책장·제본) 말은 빼고, 게임 몫 넷을 더했다:
     게임 속 캐릭터를 그리지 않는다(trademark·avoid) · 시대 그래픽 감각(eraLook) · 핵심 조작(mechanic) · 화면에 게임이 안 뜬다(screens) */
  const GAME_LINES = {
    /* 폼 표정(2026-11-01 — 단계마다 표정이 비슷했다: 첫 폼 AGE 줄의 「soft smile」 이 박히고, 다음 폼은 첨부 그림의 얼굴을 그대로 따랐다).
       설계표 forms.<단계>.expr(EXPRESSION_DETAIL 열쇠) — 생성기에서 표정을 고르면 그것이 이긴다 */
    formExpression: "EXPRESSION ({stage_en}): {detail} — the mood of this stage, on her own face.",
    formExpressionRef: "EXPRESSION ({stage_en}): {detail} — the mood of this stage. This expression replaces the attached image's; keep only who she is.",
    createInput: "INPUT: text only — no reference image is needed; do not reuse earlier conversation images.",
    createInputRef: "INPUT: attach only the style reference image — it is not this character; do not reuse earlier conversation images.",
    styleRefInput: "Also attach the style reference image.",
    styleRef: "STYLE REFERENCE: the attached style reference shows rendering only — shading, color handling, highlights, light. Never take its face, hair, costume, exposure, props, pose or background; her face follows FACE or her own approved image.",
    referenceInput: "INPUT: the attached image is the approved character ({base}); keep her.",
    /* 게임 폼은 플레이가 쌓이며 차림이 바뀐다 — book 처럼 복식 구조를 묶었더니 세 폼이 같은 정장이었다(2026-10-26 테트리스). 재료와 팔레트만 잇는다 */
    garmentKeep: "GARMENT: keep her material family ({material}) and palette, but let the cut change as FORM says — this form must read as a clearly different outfit silhouette from the attached image.",
    /* 폼마다 배경 — 이어가기에 배경 줄이 없어 첨부 그림의 배경·바닥·빛을 그대로 썼다(2026-10-26 테트리스 세 폼) */
    setting: "SETTING (this form): \"{setting}\" — {scene}.",
    /* 개방 — 「the pair … before and after」 가 닫힘·개방 두 장을 좌우로 나란히 그리게 했다(사용자 2026-10-28).
       들어오는 것은 닫힘 한 장(참고용), 나가는 것은 개방 한 장. 둘째 첨부(얼굴용 첫 그림)도 뺐다 — 붙일수록 모음 그림이 된다 */
    openInput: "INPUT: attach this game's {stage} form card image. It is the approved CLOSED state and serves only as the visual reference for the single OPEN image.",
    casualInput: "INPUT: the attached image is the approved character; keep her.",
    notes: "Quoted notes may be Korean; read them as description, never render them as text.",
    game: "GAME: «{title}» ({title_en}){facts}. Genre: {genre}. Graphics era: {era}.",
    /* 게임 속 캐릭터·로고 — 그림 모델은 이름을 보면 마스코트·주인공부터 떠올린다. 늘 싣는다.
       설계표 avoid(그리지 않을 것)는 한국어 그대로 따옴표 안에 */
    /* 원작 알아볼 거리 — 상징을 일반화하니 어느 게임인지 티가 안 났다(사용자 2026-10-28, WoW 12장).
       소품·장소·색·직업과 진영 장비는 알아보게. 원작 인물의 차림새와 UI 모양(무늬·소품으로)도 풀었다(사용자 2026-10-28) —
       인물·괴물의 얼굴과 몸, 로고, 그림 위에 겹친 HUD, 읽히는 글자·숫자는 여전히 그리지 않는다 */
    trademark: "NOT ITS CHARACTERS: an original woman who is the game itself — no face or body of its hero, mascot, characters or creatures (she may wear their outfits); no title logo, box art, real brands, HUD overlay or readable text and numbers. Its items, places, colors, gear and interface shapes may appear recognizably.",
    signature: "SIGNATURE (recognizable, as the game shows them): {items}.",
    casualSignature: "SIGNATURE (one or two at most, as an accessory or an object in the scene — never printed on or woven into the clothes): {items}.",
    formHomage: "GEAR in the game's own style: \"{homage}\".",
    avoid: "NEVER DRAW for this game: {items}.",
    subject: "SUBJECT: one adult woman who personifies the video game itself. Persona: \"{persona}\". Desire: \"{desire}\"; conflict: \"{conflict}\". Its symbols become costume motifs drawn the way the game shows them, worn, not carried, unless her form or pose puts one in hand: {symbols}.",
    /* 핵심 조작 — 카드 능력의 원리. 그림에는 화면 효과·UI 가 아니라 몸가짐과 의상의 작은 부분으로 */
    mechanic: "CORE PLAY: \"{mechanic}\" — shown in her bearing and small costume details, never as effects, numbers or a HUD.",
    /* 시대 그래픽 감각 — 옷감·무늬로 스민다. 그림 자체는 같은 화풍으로(도트 그림이 되면 안 된다) */
    eraLook: "ERA LOOK: {look} — in fabric and trim only, never pixel art or a screenshot.",
    silhouette: "SILHOUETTE: {items}.",
    face: "FACE (her own structure, not the style's default face): {items}.",
    faceAncestry: "broad {ethnicity} ancestry with individual variation, no stereotyped features",
    form: "FORM — {stage_en} ({stage}): \"{look}\". Battle role: {role}. Stage of play: {arc}.",
    card: "Vertical 2:3 frame (1024×1536), full body with head and feet inside the frame and clear margins, nothing in front of her but what she holds, face toward the camera (front or three-quarter, never a back view).",
    createOutput: "OUTPUT: one full-body card image of this form, which also fixes who she is for every later form. {card} Build the background from SETTING; it evokes her game's world without being a screenshot or level map.",
    referenceOutput: "OUTPUT: the {stage_en} form of the woman in the attached image, as a new card image. Keep her face, eye and hair colors, haircut, skin tone, body proportions and palette; change only her costume and bearing, as FORM says. Do not reuse its outer garment or lining artwork — build the costume FORM describes. Build the background, light and camera from SETTING and STANCE — do not reuse the attached image's background, floor, lighting or camera angle. {card}",
    openOutput: "OUTPUT: exactly ONE standalone image showing ONLY the OPEN state — the climactic moment of this stage of play. The attached image is a visual reference, NOT part of the output. Keep the same character, face, hair, body, costume, pose, camera angle, framing and subject scale. Change only the environment, lighting and effects into this moment: \"{scene}\". She is the only person; the moment is carried by objects, environment, light, weather or a formless looming shadow — never a character or creature from the game.",
    openSingle: "FRAME: a single full-frame vertical 2:3 illustration (1024×1536). NEVER include the original CLOSED image, a before-and-after comparison, diptych, split-screen, side-by-side layout, collage, multiple panels or duplicated views. ONE image, ONE character, ONE scene — OPEN state only.",
    /* 「glossy trim, clasps and jewelry(광택 테두리 · 잠금쇠 · 보석)」 → 「trim, clasps and ornaments … in that material's own finish(그 재질 자체의 마감)」(2026-11-11 감사 G1 일부 — 낡은 철 · 해진 천 게임에도 광택 · 보석이 붙었다. 고밀도 · 윤곽광 · 대비는 그대로, 사용자 「g1,b1은 일부만」) */
    presentation: "PRESENTATION: a polished, glamorous adult game card illustration — a beautiful face within her FACE structure; a dense, high-detail costume with trim, clasps and ornaments framing her game's material in that material's own finish; luminous rim light, strong value contrast.",
    stanceForm: "STANCE (this form): \"{pose}\" — {camera}, easy to read as a card.",
    handsPose: "Her hands do only what STANCE says and hold only what it names.",
    stance: "STANCE: a poised heroic card stance seen from a slightly low camera, held still and easy to read; her attitude shows in her bearing and gesture, never as a run, a lunge or a mid-air leap.",
    holdBack: "HOLD BACK: these moments belong to the open images — keep their events out of this setting, even as a distant figure or reflection: {scenes}. An object named in FORM or in her pose stays.",
    sceneRule: "Chosen settings below override the default stance and camera; her identity and form stay fixed.",
    casualCharacter: "CHARACTER: the same woman as the attached image — the personification of the game «{title}» ({genre}). Keep her face, eye and hair colors, haircut, skin tone and body proportions; expression and hair motion may change.",
    casualOutput: "OUTPUT: one standalone off-duty scene of her in the outfit chosen in SCENE; her game shows only through accessories and objects around her — never in the outfit's colours, patterns or cut, never her form costume, its characters or logo. Era, place, activity, outfit, pose and camera follow SCENE (chosen).",
    casualWardrobe: "WARDROBE: change her clothes completely. From the attached image take only her face, hair and body — not its garment, layers, sash, tassels, jewelry, hair ornaments or background. Dress her exactly as SCENE describes; that outfit must read at first glance, keeping its own recognisable colours and parts. Do not carry the attached image's palette, patterns or trim into the outfit; her game belongs in accessories and props, never in the clothes — never restyle the chosen outfit into her own costume, genre or palette.",
    /* 가까운 컷의 옷 줄 — 「옷이 한눈에, 알아볼 부분이 다」 가 크롭 밖 치마·드레스 자락까지 부른다(조조전 일상 1·2, 2026-10-29) */
    casualWardrobeClose: "WARDROBE: change her clothes completely. From the attached image take only her face, hair and body — not its garment, layers, sash, tassels, jewelry, hair ornaments or background. Dress her exactly as SCENE describes; the part of that outfit inside the crop must read at first glance in its own colours. Do not carry the attached image's palette, patterns or trim into the outfit; her game belongs in accessories and props, never in the clothes — never restyle the chosen outfit into her own costume, genre or palette.",
    /* 폼 자세가 돌아보기면(「몸을 돌려 돌아보는」) — 출력 줄의 「얼굴은 카메라 쪽」 과 겹쳐 몸은 뒤로·얼굴은 정면으로 목이 꺾였다(히어로즈 3 중반, 2026-10-29) */
    formLookBack: "LOOK-BACK: head turns at most a quarter over the shoulder; face three-quarter or profile, never full-front on a turned-away torso.",
    casualLookBack: "LOOK-BACK: her back is toward the camera, so her head turns at most a quarter turn over one shoulder — the face shows in profile or three-quarter view, never full-front on a back-facing torso. Her chin sits just above the near shoulder, the far eye and cheek may be partly hidden, the side of the neck shows the turn and the shoulder line continues behind the head; her eyes, not her whole face, swing toward the camera.",
    casualPose: "ANGLE: the attached image fixes who she is, not how she is posed or shot. Do not copy its head angle, head tilt, gaze direction, face size in frame, camera height or crop — turn her head, set her gaze and place the camera as SCENE describes, and let her face read naturally from that new angle (profile, three-quarter, looking down or away), with her features staying the same.",
    /* 일상컷 트리의 시대(2026-10-29) — 게임 세계 안: 그 세계에서 사는 장면, 무대·환상: 해에 매이지 않는 무대·화보·환상 */
    casualWorld: "WORLD: this scene happens inside the world of «{title}», as if she simply lives there — {place}. Its architecture, props, light and weather show the world; no characters, creatures, logos, on-screen graphics or interface.",
    casualFantasy: "SETTING: a stylised stage, editorial or fantasy set, not bound to a real year — still one real adult woman in a believable space, no creatures.",
    casualSignatureOne: "SIGNATURE (this one only, as an accessory or an object in the scene — never printed on or woven into the clothes): {item}.",
    casualScreens: "SCREENS: any monitor, cabinet, handheld, box or poster shows only abstract colored light, simple shapes or blank art — no recognisable game, character, logo, title or interface, no readable text.",
    /* 출시 당시 — book 의 「원작 시대」 자리. 게임에는 이야기 속 시대가 없으니 출시된 해 무렵의 현실로 옮긴다 */
    casualEra: "ERA: set this scene in the real world around her release — {period}. Clothing, hair, devices and interiors of that time, keeping two or three recognisable parts of the chosen outfit; no smartphones or modern devices that did not exist then. Period everyday fashion only, not her form costume.",
    identity: "IDENTITY (chosen details override the automatic look)",
    measurement: "B/W/H are approximate bust/waist/hip circumferences in cm — proportion guidance within the chosen build, not costume sizes.",
    figure: "ONE FIGURE ONLY. No second character, no text, no lettering, no logo, no watermark, no speech bubble, no frame border, no game interface or score.",
    /* 일상컷 — 붐비는 장소(레드카펫·입장 줄·관중석)는 사람이 같이 나온다. 「한 명만」 과 부딪혀 배경 인물을 허용했다(사용자, 2026-10-29 GTA V) */
    figureCasual: "ONE MAIN FIGURE: she is the only character in focus. Where the place is busy, other people may appear only as small, soft-focus background extras — never posed with her and never a character from her game. No text, no lettering, no logo, no watermark, no speech bubble, no frame border, no game interface or score.",
    anatomy: "ANATOMY: natural adult proportions, about 7.5 heads tall — height from the legs, never a smaller head or a longer neck. The neck is a natural length and the head sits close to the shoulders. No body-part enlargement, no extra limbs.",
    /* 몸 개수 — 팔·다리만 긍정형으로. 손가락·손·발 개수를 박으면 쥐거나 가려져야 할 구도에서도 다 보이려 한다(pkm 2026-10-27) */
    body: "BODY: a normal human body — one head, two arms and two legs, each joined at its natural joint; elbows, knees and wrists bend the human way. Hands and feet may be partly hidden by the pose, what she holds or the frame.",
    /* 손 — "엄지 하나와 손가락 넷, 엄지는 안쪽, 합쳐지거나 … 더 생기지 않게" 는 금지를 늘어놓아 손에 주의를 끌었다. 짧은 긍정형만(pkm 2026-10-27) */
    hands: "HANDS: natural human hands.",
    /* 일상컷 손 — 자세·장면대로, 쉬는 손은 편하게, 가려져도 된다(2026-10-27) */
    handsCasual: "HAND TASK: her hands act naturally for the pose and scene; any idle hand rests in a relaxed, anatomically plausible position. Natural occlusion is allowed; do not force every hand or finger into view.",
    handsDefault: "Keep both hands empty and relaxed — a loose fist, an open palm or resting on something.",
    handsWear: "Her hands keep the same gloves or bare hands as in the attached image, unless FORM names gloves.",
    handsKeep: "HANDS: keep both hands as in the attached image.",
    /* 일상컷 화면비 — 늘 싣는다. 2:3 일 때 빠지면 첨부 그림·생성기 기본값을 따라가 비율이 흔들렸다(사용자 2026-10-28).
       폼·개방은 card 줄과 첨부 그림이 비율을 정한다 */
    casualFrame: "FRAME: {frame} image. Compose the image for this frame; the Framing in SCENE sets how much of her shows.",
    /* 가까운 프레이밍 — 클로즈업에 「발을 받치고 앉기」·「옷이 한눈에」·「가방 들고 노선표 보기」가 함께 실려 서로 부딪혔다(스파2 일상 다시 그리기 전 검토, 2026-10-29) */
    casualCrop: "CROP: {edge}. This crop wins over every other line — pose, outfit, props and activity details apply only to the part that shows, and the outfit reads through its visible neckline, straps, fabric and colour. The lens sets perspective only, never how much of her shows. Do not widen the shot to fit them in. An arm or leg that crosses the edge runs naturally on past it — never cut off, shortened or fading out inside the image.",
    /* 가까운 컷의 몸 줄 — 「7.5 등신·키는 다리에서」 가 전신을 부른다(스파2 일상 1·2·5 가 허리 위·가슴 위·클로즈업으로 안 나왔다, 2026-10-29) */
    anatomyClose: "ANATOMY: natural adult proportions, never a smaller head or a longer neck. The neck is a natural length and the head sits close to the shoulders. No body-part enlargement, no extra limbs.",
    /* 일상컷 트리 버전2(docs/CASUAL_TREE_V2.md 5절) — 하는 일 없이 몸 자세 · 받침 · 구도 · 오른손 · 왼손 · 소품 · 다리 · 시선을 한 줄씩.
       손 · 소품 · 받침의 관계는 PROP 한 줄에서만 정의하고, 다른 줄은 행동을 더하지 않는다. 오른손 · 왼손은 인물 본인 기준 */
    casualOutputV2: "OUTPUT: one standalone off-duty scene of her in the outfit chosen in SCENE; her game shows only through accessories and objects around her — never in the outfit's colours, patterns or cut, never her form costume, its characters or logo. Everything else follows SCENE (chosen).",
    /* 주인공·마스코트 성인 코스튬(의상 계열 costume: true, 2026-11-01 사용자) — 이 컷만 게임이 옷 자체에 드러난다. 위 OUTPUT · WARDROBE 의 「옷에는 게임을 싣지 않는다」 를 이 두 줄로 바꾼다 */
    casualOutputCostume: "OUTPUT: one standalone off-duty scene of her wearing the costume chosen in SCENE — a daring adult costume version of her game's hero or mascot, as worn to a costume party, convention or photo shoot. In this cut her game shows in the outfit itself: its recognisable colours, shapes and parts. Everything else follows SCENE (chosen).",
    casualWardrobeCostume: "WARDROBE: change her clothes completely into the costume SCENE describes. From the attached image take only her face, hair and body — not its garment, jewelry, hair ornaments or background. The costume must read at first glance as that hero's or mascot's look, rebuilt as a glamorous adult outfit; she is a real woman in a costume, not the character — never its face, body, creature shape, logo or readable text.",
    casualFrameV2: "FRAME: {frame} image. Compose the image for this frame; COMPOSITION in SCENE sets how much of her shows.",
    casualCropV2: "CROP: {edge}. This crop wins over every other line: details apply only to the part that shows, and the outfit reads through its visible neckline, straps, fabric and colour. Never widen the framing to show a hidden support, hand or leg; a limb crossing the edge runs naturally on past it, never cut off or fading out inside the image.",
    bodyV2: "BODY: a normal human body — one head, two arms and two legs, each joined at its natural joint; elbows, knees and wrists bend the human way. Hands and feet may be partly hidden by the pose, what she holds or the frame. Right and left mean her own right and left, not the viewer's.",
    handsV2: "HANDS: natural human hands, no extra or duplicated limbs; each visible hand joins through its wrist and forearm to the matching shoulder. A hand may stay outside the crop, and fingers may be partly hidden by a grip.",
    handBusyV2: "her own {side} hand is in PROP",
    propOneV2: "with her own {side} hand she {action}; it is all she holds",
    propBothV2: "with both hands she {action} — her own right hand {right}, her own left hand {left}",
    /* 버전2 돌아보기 — 등이 카메라 쪽이고 고개를 어깨 너머로 돌렸을 때만. 눈이 어디를 보는지는 GAZE 줄이 정한다
       (버전1 줄은 「눈은 카메라 쪽」 이라 말해, 멀어지며 걸으며 먼 곳을 보는 컷에도 카메라 응시를 붙였다 — 검토 2026-10-30) */
    casualLookBackV2: "LOOK-BACK: her back is toward the camera and her head turns at most a quarter turn over one shoulder — the face shows in profile or three-quarter view, never full-front on a back-facing torso. Her chin sits just above the near shoulder, the far eye and cheek may be partly hidden, the side of the neck shows the turn and the shoulder line continues behind the head. Where her eyes go follows GAZE."
  };
  /* 일상컷 화면비 → FRAME 줄. 그림 저장소의 크기는 2:3 이 1024×1536 */
  const ASPECT_FRAME = { "2:3": "a vertical 2:3 (1024×1536)", "3:2": "a horizontal 3:2 (1536×1024)", "1:1": "a square 1:1 (1024×1024)",
    "9:16": "a tall vertical 9:16", "16:9": "a wide horizontal 16:9" };
  /* 출시 당시 — 연도를 받았으면 그 해, 못 받았으면 시대(era)의 대략 */
  const ERA_PERIOD = { arcade: "the early 1980s", "8bit": "the mid-1980s", "16bit": "the early 1990s", early_3d: "the late 1990s", hd: "the late 2000s", modern: "the early 2010s" };
  /* 폼 초상의 노출 — 설계표에는 노출 칸이 없어 "설계를 따른다" 만으로는 보수적인 복장이 나왔다(2026-10-15).
     생성기의 노출 칸이 정한다. 기본은 과감. 폼 의상·재료·팔레트는 그대로 두고 재단으로 드러낸다. 빈 값(자동)은 줄을 안 싣는다 */
  const FORM_EXPOSURE = {
    low: "EXPOSURE (low): a mostly covered version of the FORM costume; face, neck and hands show.",
    moderate: "EXPOSURE (moderate): the FORM costume opens at the collarbone and shows the arms or lower legs; chest and pelvis covered.",
    /* 과감은 의상 구조에 따라 둘 — "폼이 허락하는 곳의 어깨" 를 긴 코트 폼에 걸었더니 코트를 한쪽 어깨만 흘러내렸다.
       높이 선 책장 깃 + 깊은 네크라인은 가슴만 붙여 넣은 듯했고 깃이 목에서 떠 목이 길어 보였다(2026-10-15 코스모스) */
    bold: {
      outer: "EXPOSURE (bold): her outer layer (coat, cloak, robe or armor) stays on both shoulders, worn symmetrically; skin shows through the inner garment — a deep open neckline with natural cleavage, a fitted corset-like waist, slits where the form allows. The collar opens with the neckline in a V or folds down, never standing away from the neck. Nothing slipped off. Chest and pelvis covered; keep the FORM costume, material and palette.",
      open: "EXPOSURE (bold): cut the FORM costume to show skin through its own structure — a deep open neckline with natural cleavage, a fitted corset-like waist, and bare shoulders, arms or thighs where the garment allows, kept symmetrical. The collar opens with the neckline in a V or folds down, never standing away from the neck. Nothing slipped off. Chest and pelvis covered; keep the FORM costume, material and palette."
    }
  };
  /* 설계표 실루엣의 복식 구조 → 과감 줄의 갈래. 없는 값은 open */
  const GARMENT_LAYER = { armor_layered: "outer", robe_overlap: "outer", coat_trousers: "outer", cloak_wrapped: "outer", tailored_suit: "outer", flight_suit: "outer", jacket_shorts: "outer",
    one_piece_dress: "open", layered_skirt: "open", track_set: "open", work_overalls: "open", shirt_vest: "open" };
  /* 나이 — 맨 아래 외형 목록의 "apparent age: 20s" 한 줄로는 약했다. 잉크 선이 팔자·웃음 주름을 그어 30~40대로 보였다(2026-10-15 코스모스).
     SUBJECT 바로 뒤에 싣는다. 자동(빈 값)이면 이 공방의 기본 20대. 이어가기·개방·일상은 첨부 그림의 나이를 지키고 주름을 더하지 않는다 */
  const AGE_DEFAULT = "20s";
  const AGE_LINES = {
    "20s": "AGE: in her twenties — smooth youthful skin; minimal facial lines (no nasolabial folds, crow's feet, under-eye bags or cheek creases) whatever her expression.",
    "youthful adult": "AGE: in her twenties with a youthful face and adult proportions — smooth skin; minimal facial lines (no nasolabial folds, crow's feet, under-eye bags or cheek creases) whatever her expression.",
    "30s": "AGE: a woman in her thirties — restrained age cues; at most faint lines, no deep folds or under-eye bags.",
    "40s": "AGE: a woman in her forties — natural, restrained age cues.",
    "mature adult": "AGE: a mature adult woman — visible but restrained age cues."
  };
  const AGE_KEEP = "AGE: keep her age as in the attached image; add no wrinkles, folds or under-eye shadows, even when she smiles.";
  const FORM_EXPOSURE_KEYS = ["", "low", "moderate", "bold"];
  const FORM_EXPOSURE_DEFAULT = "bold";

  /* 단계 — 화면 이름(타이틀·중반·엔딩)과 플레이의 흐름(docs/GAME_CONCEPT.md 4절) */
  const STAGE_EN = {
    /* scene·camera — 폼마다 빛·구도·카메라가 달라야 한다. 셋 다 "살짝 낮은 카메라, 가만히 선 자세" 였더니
       테트리스 세 폼이 같은 배경·같은 자세로 나왔다(2026-10-26 시범) */
    "타이틀": { name: "Title", arc: "the first power-on — her cleanest look, genre colors most vivid",
      scene: "calm start-screen composition — centered, uncluttered, cool clean light, dark negative space",
      camera: "held still and centered, seen at eye level" },
    "중반": { name: "Midgame", arc: "mid-play mastery — more gear, a sturdier cut",
      scene: "mid-play intensity — diagonal, crowded composition, hot saturated light, motion streaks",
      camera: "caught mid-motion, seen from a low dramatic three-quarter angle" },
    "엔딩": { name: "Ending", arc: "the finished run — most dazzling or most serene",
      scene: "the finale — wide, open composition with space around her, warm golden or afterglow light",
      camera: "a grand final pose, seen from a slightly high, more distant camera" }
  };
  /* ══ 칸 꼴(2026-11-11 3단계 — 사용자 「초안 없이 다 진행해줘」) ══
     폼(새 인물 · 이어가기) · 개방 지시문을 화풍공방 core 칸 틀(AtelierSpec.CORE_FRAME — 머리말 + 다섯 칸, 삼국지 · 원소와 같은 틀)로 짓는 표.
     글은 GAME_LINES 그대로이고 여기는 자리 · 머리 · 자리를 가리키는 말만 쥔다(조립은 lib/prompt-game.js buildSections).
     - costume: 3칸 머리 「3. {costume} — {genre}」 의 {costume}. {genre} 는 단계 영어 이름(STAGE_EN.name 대문자 — TITLE · MIDGAME · ENDING)
     - heads: 옛 줄 머리 → 칸 꼴 줄 머리(삼국지와 같은 낱말). 여기 없는 머리는 첫 글자만 대문자로(HOLD BACK → Hold back)
     - lines: 한 줄을 여러 칸으로 나눌 때 붙는 머리 — SILHOUETTE 줄(몸 · 머리 / 복식 · 재료 / 팔레트 / 태도), FORM 줄의 모습, OUTPUT 줄의 카드 구도
     - refs: 옛 줄 이름(FORM · SETTING · STANCE · FACE)을 가리키던 말 → 칸 자리 말. [옛 말, 새 말]
     - overlap: core 해부 줄(CORE_FRAME.anatomy)과 글자 뜻이 그대로 겹쳐 빼는 조각 — core 줄에 core 조각이 있을 때만 drop 을 뺀다
     켜는 곳: data/style.json 꼭대기 "sections": true(판에 "sections": false 를 적으면 그 판만 옛 꼴). 끄거나 CORE_FRAME 이 없으면 옛 꼴. 일상컷은 그대로 */
  const SECTIONS = {
    costume: "COSTUME",
    heads: {
      "STYLE: ": "",
      "FACE (her own structure, not the style's default face): ": "Face — her own structure, not the style's default face: ",
      "SETTING (this form): ": "Place: ",
      "STANCE (this form): ": "Pose: ",
      "STANCE: ": "Pose: ",
      "ANATOMY: ": "Proportions: ",
      "FRAME: ": "Composition: "
    },
    lines: { costume: "Costume: ", bodyHair: "Body and hair: ", silhouette: "Silhouette: ", colours: "Colours: ", attitude: "Attitude: ", composition: "Composition: " },
    refs: {
      styleRef: ["her face follows FACE or her own approved image", "her face follows the face described below or her own approved image"],
      styleRefKeep: ["her face follows FACE or her own approved image", "her face follows her own approved image"],
      presentation: ["within her FACE structure", "within her face structure below"],
      presentationKeep: ["within her FACE structure", "within her own face structure"],
      createOutput: ["from SETTING", "from the place above"],
      referenceKeep: ["as FORM says", "as the costume below says"],
      referenceCostume: ["the costume FORM describes", "the costume described above"],
      referenceScene: ["from SETTING and STANCE", "from the place and pose above"],
      referenceSceneChosen: ["from SETTING and STANCE", "from the place above and the pose below"],
      garmentKeep: ["as FORM says", "as the costume above says"],
      exposure: ["the FORM costume", "the costume above"],
      handsPose: ["what STANCE says", "what the pose above says"],
      handsWear: ["unless FORM names gloves", "unless the costume above names gloves"],
      holdBack: ["An object named in FORM or in her pose stays.", "An object named in the costume above or in her pose stays."]
    },
    overlap: {
      body: { drop: "one head, two arms and two legs, each joined at its natural joint; ", core: "one head, two arms and two legs, each joined at its natural joint" },
      hands: { drop: "natural human hands.", core: "natural hands" }
    }
  };
  /* 정한 말(data/game-design.json 의 vocab) → 영어. 설계표에 새 말을 더하면 여기도 더한다(tests/prompt-game.cjs 가 맞춰 본다).
     lanky·tall 을 그대로 풀면 목까지 늘어났다(book 2026-10-15) — 키는 다리로, 목은 자연스럽게 */
  const VOCAB_EN = {
    genre: { "액션": "action", "격투": "fighting", "슈팅": "shooter", "플랫폼": "platformer", "RPG": "role-playing game", "액션 RPG": "action role-playing game",
      "시뮬레이션": "simulation", "퍼즐": "puzzle", "전략": "strategy", "어드벤처": "adventure", "샌드박스": "sandbox", "미로": "maze",
      "MMORPG": "massively multiplayer online role-playing game", "전략 RPG": "tactical role-playing game", "오픈월드": "open-world action game", "MOBA": "multiplayer online battle arena",
      "카드": "digital collectible card game", "스포츠": "street basketball sports game", "레이싱": "kart racing game", "호러": "survival horror game", "잠입": "stealth action game", "리듬": "rhythm dance game" },
    /* 시대 — 앞은 GAME 줄의 이름, 뒤(ERA_LOOK)는 옷감·무늬로 스미는 감각 */
    era: { arcade: "golden-age arcade", "8bit": "8-bit console", "16bit": "16-bit console and early PC", early_3d: "early 3D", hd: "HD console", modern: "modern" },
    era_look: { arcade: "golden-age arcade — neon tube piping, glowing outlines on dark fabric, a coin-op sheen",
      "8bit": "8-bit era — small mosaic-like square patterning, a few bold flat colors per garment, crisp blocky trim",
      "16bit": "16-bit era — richer color gradients in the fabric, layered sprite-like accents, saturated jewel tones",
      early_3d: "early 3D era — clean angular tailoring, faceted panels like simple polygons, cool metallic edges",
      hd: "HD era — weathered, finely textured materials, dense layered detail, cinematic light on worn metal",
      /* 최신 — 마인크래프트만 보고 블록 감각을 넣었더니 다른 최신 게임(데이브 더 다이브)에 안 맞았다. 블록은 그 게임의 재질(voxel_felt)이 쥔다(2026-10-28) */
      modern: "modern era — crisp high-resolution finish, clean flat colors with soft gradients, playful stylized trim" },
    role: { "공격": "attacker", "돌파": "breaker", "버티기": "defender", "지원": "support", "정찰": "scout", "교란": "trickster" },
    body: { petite: "petite, small-framed", slender: "slender", lanky: "lean and long-legged, with a natural neck length", athletic: "athletic", curvy: "curvy",
      tall_statuesque: "statuesque, long-legged, with a natural neck length", broad_strong: "broad-shouldered and strong",
      /* 2026-11-12 화풍공방 core v6 — 삼국지에서 만든 두 체형(사용자 「공통으로 다 넣어주면 돼」). 아직 쓴 게임은 없다 — 새 캐릭터부터 */
      lean_toned: "lean and toned — a slim, firm waist with softly defined vertical abs and lightly sculpted arms and shoulders, a full bust",
      petite_voluptuous: "petite and short in stature yet voluptuous — a very full, heavy bust, a narrow waist and generously rounded hips on a small, compact frame, with realistic thighs and legs" },
    hair: { short_crop: "short cropped hair", bob: "a bob", ponytail: "a long ponytail", long_straight: "long straight hair", long_wavy: "long wavy hair",
      updo_bun: "an updo bun", braids: "long braids", voluminous: "voluminous hair", twin_tails: "twin tails", side_swept: "long side-swept hair" },
    garment: { one_piece_dress: "a one-piece dress", armor_layered: "layered armor over clothing", robe_overlap: "an overlapping robe", tailored_suit: "a tailored suit",
      coat_trousers: "a long coat over trousers", layered_skirt: "layered skirts", cloak_wrapped: "a wrapped cloak",
      flight_suit: "a fitted one-piece flight suit with harness straps", track_set: "a satin track jacket over fitted fighting shorts",
      work_overalls: "fitted work overalls over a cropped top", jacket_shorts: "a loose open jacket over a tank top and short shorts", shirt_vest: "a loose shirt under a short fitted vest" },
    material: { neon_tube: "neon-tube piping on dark glossy fabric", pixel_mosaic: "fabric woven in small square color blocks", brick_quilt: "quilted fabric stitched in a brick pattern",
      map_leather: "soft leather tooled with a faded map pattern", chainmail_lace: "fine chainmail worked like lace over cloth", satin_sportswear: "glossy satin sportswear",
      blueprint_print: "blueprint-printed cotton with white drafting lines", crystal_plating: "faceted crystal plates over a fitted suit",
      voxel_felt: "thick felt cut into small cube-like quilting", ashen_iron: "ash-dusted dark iron plates over worn cloth",
      runed_plate: "rune-etched plate armor over an embroidered tabard",
      desert_wrap_leather: "sand-worn leather armor under wrapped desert cloth",
      lacquer_lamellar: "red-lacquered lamellar plates laced with silk cord",
      street_denim: "sun-faded denim and glossy leather streetwear",
      crystal_silk: "bright silk inlaid with glowing magic crystals",
      studded_leather: "worn studded leather with silver buckles and fur trim",
      parchment_brocade: "brocade woven with old map and parchment motifs",
      heraldic_velvet: "heraldic velvet embroidered with gold-thread crests",
      neoprene_piping: "glossy neoprene with bright contrast piping",
      sailcloth_canvas: "weathered sailcloth canvas with brass fittings and rope trim",
      hellforged_leather: "dark tooled leather etched with blood-red runes and bone studs", frostrune_plate: "frosted silver-blue plate engraved with faintly glowing runes",
      pledge_damask: "deep crimson damask embroidered with a silver guild crest", gingham_denim: "soft faded denim patched with gingham check",
      academy_wool: "crimson academy wool with black piping and brass buttons",
      tavern_tapestry: "warm tavern tapestry wool with brass card-frame trim", mesh_jersey: "breathable basketball mesh jersey with bold piping",
      knight_gild_plate: "gilded white plate over an embroidered blue tabard", mako_canvas: "worn industrial canvas and leather with faint green glow along the seams",
      chrono_cotton: "adventurer cotton and suede stitched with clock-gear embroidery", maple_felt: "soft felt and cotton appliquéd with maple-leaf shapes",
      racing_nylon: "glossy racing nylon with checkered panels and light padding", rain_slicker: "rain-soaked police slicker canvas with reflective strips",
      thief_leather: "glossy black thief leather with red gloves and a long tailcoat", sneaking_weave: "tight matte sneaking-suit weave with ribbed panels and straps", painted_brocade: "Belle Époque brocade and fine leather streaked with oil-paint brushstrokes", android_polymer: "seamless white android polymer with thin blue-lit panel seams",
      starfighter_vinyl: "glossy white starfighter vinyl with red cockpit-stripe trim", iron_fist_canvas: "rugged martial-arts canvas stamped with an iron-fist pattern", speed_mesh: "light cobalt running mesh with gold ring-shaped trim", hardlight_plating: "white near-future armour plating with orange hard-light seams", mech_pilot_weave: "white mech-pilot suit weave with blue piping and armoured joint panels",
      marine_plate: "olive-green composite combat plating over a dark padded bodysuit", gothic_velvet_cape: "deep navy velvet lined in crimson, trimmed with tarnished silver filigree", neon_tracksuit: "reflective neon-trim tracksuit nylon",
      drop_gear_ripstop: "ripstop field fabric with parachute-harness webbing and a scuffed helmet shell", explorer_canvas: "weathered teal cotton and tan canvas with leather holster straps", gothic_combat_lace: "black gothic combat dress fabric with lace trim and feather-like puffed sleeves",
      wuxia_silk_sash: "white martial-arts silk with a crimson collar and long trailing sashes", patched_robe_overalls: "grease-stained mechanic overalls patched with star-print wizard-robe cloth",
      /* 2026-11-17 테일즈위버 · DOA5 · KOF 2002 · 베요네타 · 원신 */
      storybook_linen: "hand-painted storybook linen and soft suede with watercolour-tinted trim", kunoichi_silk: "glossy kunoichi silk with white wrist wraps and cherry-blossom embroidery", twin_flame_twill: "tough fighter twill and leather streaked with crimson and violet flame-shaped trim", witch_hair_weave: "glossy black weave like tightly woven hair, set with gold chains and clockwork brooches", vision_brocade: "airy white adventurer cloth with gold filigree trim and a glowing elemental gem setting",
      /* 2026-12-01 페이트/그랜드 오더 */
      mystic_code_twill: "crisp white uniform twill crossed by black belt straps, with thin orange piping" },
    pose: { dash_corner: "swinging around a corner mid-dash", stack_balance: "balancing a cube on one palm", leap_fist: "springing upward, one fist raised",
      cloak_survey: "surveying the distance, cloak swept back", sword_salute: "a knight's salute with a raised sword", fight_stance: "a fighter's guard stance",
      plan_overlook: "tracing a plan with one finger over open ground", command_point: "pointing out the field like a commander",
      block_place: "setting a block in place", bonfire_kneel: "kneeling by a bonfire",
      shield_rally: "rallying allies behind a raised shield",
      twin_blade_guard: "twin curved blades crossed low in a guard",
      sword_command: "pointing a sheathed sword across the field in command",
      car_lean: "leaning on a car door, sunglasses in hand",
      skill_cast: "casting a spell with one palm forward",
      silver_draw: "drawing a silver sword from over the shoulder",
      globe_turn: "turning a small globe in one hand",
      banner_march: "leading the march under a raised heraldic banner",
      harpoon_swim: "swimming forward with a harpoon gun",
      spyglass_helm: "raising a spyglass at a ship's bow",
      rune_socket: "pressing a glowing rune into a weapon socket", hammer_rally: "raising a glowing hammer high to rally the troops behind her",
      enchant_gaze: "holding a glowing blade at eye level, breath held", watering_sprout: "tipping a watering can over young sprouts",
      orbment_link: "holding a pocket-watch device to her chest, the other hand reaching out to a comrade",
      card_fan: "fanning a hand of glowing cards toward the viewer", crossover_dribble: "a low crossover dribble, the ball switching hands",
      grid_command: "pointing a sword across the battlefield to command a move", buster_rest: "resting an oversized sword on her shoulder",
      gate_leap: "leaping toward a glowing time gate, one hand forward", skill_jump: "springing up mid-jump with sparkling light at her hand",
      boost_drift: "leaning hard into a drift beside a kart, scarf flying", flashlight_aim: "sweeping a flashlight beam across the dark",
      mask_pull: "pulling a white mask from her face in a burst of blue flame", codec_crouch: "crouched against a wall, two fingers at her ear on a radio call", parry_riposte: "blade angled in a timed parry, weight already shifting into the riposte", led_touch: "one hand reaching forward, the skin of her fingertips receding to white polymer at the touch",
      sky_aim: "one arm raised to aim straight up, the other hand clenched as if on a joystick", launcher_kick: "low crouch springing into an upward launching kick", dash_start: "leaning forward on one stepped foot, about to burst into a run", rally_point: "one hand raised forward as if calling her team to a point", finisher_call: "one arm thrust forward, palm open, shouting a finishing move",
      corridor_crouch: "crouched low at a corridor corner, a pump shotgun angled across her body", cape_leap: "leaping upward mid-turn, cape flared wide like bat wings", arrow_stomp: "stomping a diagonal arrow pad with one foot, arms flung wide for balance",
      pan_shoulder: "standing easy with a frying pan resting on one shoulder", ledge_hang: "hanging from a stone ledge by both hands, pulling herself up", blade_draw_turn: "half-turning while drawing a long sword from her back",
      lightfoot_leap: "soaring mid-leap with arms spread, long sashes streaming", rune_crouch: "crouched over a glowing rune circle, tracing it on the floor with one palm",
      /* 2026-11-17 테일즈위버 · DOA5 · KOF 2002 · 베요네타 · 원신 */
      journal_point: "a thick journal tucked under one arm, the other hand pointing out to sea", hold_counter: "catching an incoming strike at the wrist, twisting it into a counter-hold", max_flare: "dropping low with one fist drawn back as a flaring battle aura bursts around her", heel_aim: "balanced on one leg, the other heel kicked high and pointed forward like a gun", wind_glide: "gliding through the air with both arms raised under spread glider wings",
      /* 2026-12-01 페이트/그랜드 오더 */
      seal_raise: "one arm thrust forward, the back of the hand turned outward to show a red crest" },
    palette: { neon_yellow_navy: "neon yellow on deep navy", tetra_primary: "black and white with bright primary accents", brick_red_sky: "brick red and sky blue",
      map_tan_crimson: "map tan and crimson", royal_blue_gold: "royal blue and gold", ember_orange_steel: "ember orange and steel silver",
      blueprint_teal: "blueprint teal and white", crystal_blue_violet: "crystal blue and violet", grass_dirt_sky: "grass green, earth brown and sky blue",
      ash_ember: "ash gray and ember red",
      forest_green_bronze: "forest green and bronze",
      sand_crimson_black: "sand ochre, crimson and black with bronze-gold trim",
      lacquer_red_black: "lacquer red and black with gold",
      sunset_teal_pink: "sunset pink and teal",
      violet_cyan_gold: "violet and cyan with gold accents",
      wolf_gray_silver: "wolf gray and silver with a touch of blood red",
      marble_bronze_azure: "marble white, bronze and azure",
      heraldic_purple_gold: "royal purple and gold",
      ocean_blue_coral: "ocean blue and coral orange",
      navy_sail_brass: "navy blue, sail white and brass",
      blood_crimson_bone: "blood crimson and bone white over charcoal", frost_blue_gold: "frost blue and pale silver with gold trim",
      aden_crimson_silver: "deep crimson and dark silver with a gold crest", harvest_green_gold: "fresh crop green and sunflower gold with barn red",
      academy_crimson_gold: "academy crimson with gold buttons and crisp white",
      hearth_amber_wood: "hearth amber, oak brown and gold leaf", court_orange_asphalt: "court orange and asphalt gray with chalk white",
      holy_azure_silver: "holy azure and polished silver with parchment white", mako_green_steel: "glowing green over rusted steel gray",
      epoch_sky_bronze: "time-gate sky blue, bronze clockwork and sunset orange", maple_orange_mint: "maple orange, mint green and cream",
      kart_cherry_checker: "cherry red, black-and-white checker and sky blue", umbrella_red_night: "warning red over wet night blue and bone white",
      phantom_red_black: "phantom red and jet black with flashes of white", arctic_gray_olive: "arctic gray, olive drab and snow white", belle_epoque_gold_crimson: "Belle Époque cream and ash gray with gilded gold and petal crimson", thirium_blue_white: "android white and cool gray with glowing thirium blue",
      starfield_white_red: "starfighter white and cockpit red on a starry black", tournament_red_steel: "tournament crimson and brushed steel", cobalt_ring_gold: "cobalt blue and golden-ring yellow", payload_white_orange: "payload white and signal orange with sky blue", wind_green_white: "wind emerald, armour white and gold trim",
      hellfire_olive: "marine olive green against hellfire red and lava orange", moonlit_crimson_navy: "midnight navy, moon silver and blood-crimson lining", arcade_neon_five: "arcade black lit by red, blue and yellow neon arrows",
      zone_blue_khaki: "field khaki and olive against the electric blue of a closing zone", tomb_teal_sand: "explorer teal against tomb sandstone and torch gold", ruin_black_white: "gothic black and android white over overgrown ruin green",
      lantern_crimson_jade: "lantern crimson and jade over night-sky indigo", dungeon_torch_violet: "dungeon dark lit by torch amber and necromancer violet",
      /* 2026-11-17 테일즈위버 · DOA5 · KOF 2002 · 베요네타 · 원신 */
      storybook_cream_azure: "storybook cream and sepia with sky-azure accents", kunoichi_blue_sakura: "kunoichi blue and white with cherry-blossom pink", twin_flame_crimson_violet: "crimson flame and violet flame over black", witch_black_gold_rose: "witch black and gold with rose red", teyvat_white_gold_teal: "traveller white and gold with wind teal",
      /* 2026-12-01 페이트/그랜드 오더 */
      chaldea_white_orange: "uniform white and black with signal orange and summoning-light blue" },
    /* 머리색·눈 색 — 고르지 않으면 거의 다 흑발·흑갈색으로 흘렀다(2026-10-29). 게임의 대표색을 싣는다. 검정·갈색 계열은 정한 말에 없다 */
    hair_color: { antique_gold: "antique-gold hair", ash_gray: "ash-gray hair", bright_red: "bright red hair", bronze: "warm bronze hair",
      crimson: "crimson-red hair", cyan: "bright cyan hair", flame_orange: "flame-orange hair", golden_blonde: "golden blonde hair",
      grass_green: "grass-green hair", lemon_yellow: "lemon-yellow hair", navy: "deep navy-blue hair", ocean_blue: "ocean-blue hair",
      royal_blue: "royal-blue hair", royal_purple: "royal-purple hair", silver_white: "silver-white hair", sunset_pink: "sunset-pink hair",
      teal: "teal hair", violet: "violet hair", wine_red: "deep wine-red hair" },
    eye_color: { amber: "amber eyes", azure: "azure-blue eyes", coral: "coral-orange eyes", crimson: "crimson eyes", ember: "ember-orange eyes",
      emerald: "emerald-green eyes", forest_green: "forest-green eyes", gold: "gold eyes", ice_blue: "ice-blue eyes", leaf_green: "leaf-green eyes",
      navy: "navy-blue eyes", sky_blue: "sky-blue eyes", steel_blue: "steel-blue eyes", teal: "teal eyes" },
    face_shape: { oval: "oval face", round: "round face", heart: "heart-shaped face", long: "long face", square_soft: "softly square face", diamond: "diamond-shaped face" },
    eyes: { almond_wide: "wide almond eyes", round_large: "large round eyes", narrow_upturned: "narrow upturned eyes", droopy_soft: "soft droopy eyes",
      deep_set: "deep-set eyes", monolid_long: "long monolid eyes" },
    brows: { straight_thick: "thick straight brows", arched_thin: "thin arched brows", soft_round: "soft rounded brows", angled_sharp: "sharp angled brows", low_heavy: "low heavy brows" },
    nose: { small_button: "small button nose", straight_narrow: "straight narrow nose", aquiline: "aquiline nose", broad_soft: "broad soft nose", upturned: "upturned nose" },
    lips: { full_wide: "full wide lips", thin_long: "thin long lips", small_bow: "small bow lips", heart_full: "full heart-shaped lips", wide_smile: "wide smiling mouth" }
  };
  /* 게임 얼굴 다섯 묶음 ↔ 외형 선택지 열쇠 — 사람이 그 항목을 직접 고르면 그 묶음은 FACE 줄에서 빠진다(IDENTITY 가 쥔다) */
  const FACE_PARAM = { face_shape: "face shape", eyes: "eye shape", brows: "eyebrows", nose: "nose character", lips: "lips", eye_color: "eye color" };
  /* 실루엣 축 ↔ 외형 선택지 — 체형·머리를 직접 고르면 그 축은 SILHOUETTE 에서 빠진다 */
  const SIL_PARAM = { body: "body type", hair: "hairstyle", hair_color: "hair color" };

  /* 외형 선택지 — 열쇠는 pkm 과 같다(그림 기록·얼굴 설계와 이어진다). 네 묶음(base·build·face·hair)만 */
  const PARAM_DEFS = [
   {
    "key": "apparent age",
    "label": "Apparent Age",
    "ko": "외관상 나이",
    "options": [
     [
      "",
      "AUTO — 20대(이 공방의 기본)"
     ],
     [
      "20s",
      "20s — 20대 성인"
     ],
     [
      "30s",
      "30s — 30대 성인"
     ],
     [
      "40s",
      "40s — 40대 성인"
     ],
     [
      "mature adult",
      "Mature Adult — 성숙하고 연륜 있는 성인"
     ],
     [
      "youthful adult",
      "Youthful — 동안 (성인이되 어려 보이는 얼굴)"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 나이 인상 직접 작성"
     ]
    ],
    "group": "base"
   },
   {
    "key": "facial ethnicity",
    "label": "Facial Ethnicity",
    "ko": "얼굴 계통",
    "options": [
     [
      "",
      "AUTO — 지정 안 함 (모델 기본값 = 서구권으로 쏠리기 쉬움)"
     ],
     [
      "East Asian",
      "East Asian — 동아시아 계열"
     ],
     [
      "Korean",
      "Korean — 한국계"
     ],
     [
      "Japanese",
      "Japanese — 일본계"
     ],
     [
      "Chinese",
      "Chinese — 중국계"
     ],
     [
      "Southeast Asian",
      "Southeast Asian — 동남아 계열"
     ],
     [
      "Central Asian",
      "Central Asian — 중앙아시아 계열"
     ],
     [
      "South Asian",
      "South Asian — 남아시아 계열"
     ],
     [
      "Middle Eastern",
      "Middle Eastern — 중동 계열"
     ],
     [
      "European",
      "European — 유럽 계열"
     ],
     [
      "Nordic",
      "Nordic — 북유럽 계열"
     ],
     [
      "Mediterranean",
      "Mediterranean — 지중해 계열"
     ],
     [
      "Slavic",
      "Slavic — 슬라브 계열"
     ],
     [
      "Latin American",
      "Latin American — 라틴 계열"
     ],
     [
      "African",
      "African — 아프리카 계열"
     ],
     [
      "mixed East Asian and European",
      "Mixed (EA×EU) — 동아시아·유럽 혼혈"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 계통 직접 작성"
     ]
    ],
    "group": "base"
   },
   {
    "key": "body type",
    "label": "Body Type",
    "ko": "체형",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 실루엣에서 자동 추론"
     ],
     [
      "slender",
      "Slender — 가늘고 슬림한 체형"
     ],
     [
      "athletic",
      "Athletic — 탄탄한 운동형 체형"
     ],
     [
      "curvy",
      "Curvy — 허리와 골반 곡선이 강조된 체형"
     ],
     [
      "glamorous",
      "Glamorous — 풍만하고 화려한 체형"
     ],
     [
      "muscular",
      "Muscular — 근육이 뚜렷한 체형"
     ],
     [
      "heavy-built",
      "Heavy-built — 중후하고 묵직한 체형"
     ],
     [
      "tall and lean",
      "Tall & Lean — 장신의 길고 슬림한 체형"
     ],
     [
      "petite",
      "Petite — 작고 아담한 체형"
     ],
     [
      "hourglass",
      "Hourglass — 허리가 잘록한 모래시계형"
     ],
     [
      "voluptuous",
      "Voluptuous — 굴곡이 크고 육감적인 체형"
     ],
     [
      "toned",
      "Toned — 군살 없이 잔근육이 잡힌 체형"
     ],
     [
      "wiry",
      "Wiry — 가늘지만 단단한 체형"
     ],
     [
      "soft-figured",
      "Soft-figured — 부드럽고 살집 있는 체형"
     ],
     [
      "pear-shaped",
      "Pear-shaped — 하체에 무게가 실린 체형"
     ],
     [
      "inverted triangle",
      "Inverted Triangle — 어깨가 넓고 하체가 좁은 역삼각형"
     ],
     [
      "stocky",
      "Stocky — 짧고 다부진 체형"
     ],
     [
      "statuesque",
      "Statuesque — 크고 당당한 조각상 같은 체형"
     ],
     [
      "broad-shouldered",
      "Broad-shouldered — 어깨가 특히 넓은 체형"
     ],
     [
      "burly",
      "Burly — 크고 두꺼운 거구"
     ],
     [
      "lanky",
      "Lanky — 키만 크고 마른 체형"
     ],
     [
      "barrel-chested",
      "Barrel-chested — 흉곽이 통처럼 두꺼운 체형"
     ],
     [
      "rangy",
      "Rangy — 길고 유연한 근육질"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 체형 직접 작성"
     ]
    ],
    "group": "build"
   },
   {
    "key": "height impression",
    "label": "Height Impression",
    "ko": "키 인상",
    "options": [
     [
      "",
      "AUTO — 전체 비율에서 자동 결정"
     ],
     [
      "short",
      "Short — 비교적 작은 키 인상"
     ],
     [
      "average",
      "Average — 평균적인 키 인상"
     ],
     [
      "tall",
      "Tall — 장신 인상"
     ],
     [
      "very tall",
      "Very Tall — 매우 큰 키 인상"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 키/비율 직접 작성"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "shoulder build",
    "label": "Shoulder Build",
    "ko": "어깨 체형",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "narrow",
      "Narrow — 좁은 어깨"
     ],
     [
      "average",
      "Average — 평균적인 어깨"
     ],
     [
      "broad",
      "Broad — 넓은 어깨"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "torso / chest build",
    "label": "Torso / Chest Build",
    "ko": "상체/흉곽 인상",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "slim",
      "Slim — 얇고 가벼운 상체"
     ],
     [
      "balanced",
      "Balanced — 균형 잡힌 상체"
     ],
     [
      "full",
      "Full — 풍만한 상체"
     ],
     [
      "powerful",
      "Powerful — 넓고 강한 흉곽"
     ],
     [
      "v-taper",
      "V-taper — 어깨에서 허리로 급히 좁아지는 상체"
     ],
     [
      "full bust",
      "Full Bust — 가슴 볼륨이 뚜렷한 상체"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "torso length",
    "label": "Torso Length",
    "ko": "몸통 길이",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "short",
      "Short — 짧은 몸통"
     ],
     [
      "balanced",
      "Balanced — 보통"
     ],
     [
      "long",
      "Long — 긴 몸통"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "waist / hip silhouette",
    "label": "Waist / Hip Silhouette",
    "ko": "허리/골반 실루엣",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "straight",
      "Straight — 직선적인 실루엣"
     ],
     [
      "athletic",
      "Athletic — 운동형 허리/골반"
     ],
     [
      "balanced",
      "Balanced — 균형형"
     ],
     [
      "hourglass",
      "Hourglass — 허리가 잘록한 모래시계형"
     ],
     [
      "curvy",
      "Curvy — 골반 곡선이 강조된 형태"
     ],
     [
      "narrow-hipped",
      "Narrow-hipped — 골반이 좁은 형태"
     ],
     [
      "broad-hipped",
      "Broad-hipped — 골반이 넓게 벌어진 형태"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "leg proportion",
    "label": "Leg Proportion",
    "ko": "다리 비율",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "balanced",
      "Balanced — 균형형"
     ],
     [
      "long",
      "Long — 긴 다리"
     ],
     [
      "very long",
      "Very Long — 매우 긴 다리"
     ],
     [
      "powerful",
      "Powerful — 굵고 힘 있는 다리"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "lower-body build",
    "label": "Lower-body Build",
    "ko": "하체 굵기",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "slender",
      "Slender — 가는 하체"
     ],
     [
      "balanced",
      "Balanced — 보통"
     ],
     [
      "full",
      "Full — 굵은 하체"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type"
   },
   {
    "key": "body measurements (B/W/H)",
    "label": "Body Measurements",
    "ko": "신체 치수 B/W/H",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "build",
    "sub": "body type",
    "ph": "94 / 61 / 95"
   },
   {
    "key": "facial character",
    "label": "Facial Character",
    "ko": "얼굴 인상",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 성격에 맞춰 자동 결정"
     ],
     [
      "elegant",
      "Elegant — 우아하고 정제된 인상"
     ],
     [
      "cool",
      "Cool — 차갑고 세련된 인상"
     ],
     [
      "sharp",
      "Sharp — 예리하고 공격적인 인상"
     ],
     [
      "mature",
      "Mature — 성숙하고 안정된 인상"
     ],
     [
      "soft",
      "Soft — 부드럽고 온화한 인상"
     ],
     [
      "glamorous",
      "Glamorous — 화려하고 매력적인 인상"
     ],
     [
      "rugged",
      "Rugged — 거칠고 강인한 인상"
     ],
     [
      "stoic",
      "Stoic — 무표정하고 절제된 인상"
     ],
     [
      "weathered",
      "Weathered — 풍상을 겪은 거친 인상"
     ],
     [
      "boyish",
      "Boyish — 앳되고 장난기 있는 인상"
     ],
     [
      "regal",
      "Regal — 위엄 있고 고압적인 인상"
     ],
     [
      "cute",
      "Cute — 귀엽고 사랑스러운 인상"
     ],
     [
      "doll-like",
      "Doll-like — 인형처럼 정제된 인상"
     ],
     [
      "cheerful",
      "Cheerful — 밝고 명랑한 인상"
     ],
     [
      "innocent",
      "Innocent — 맑고 순수해 보이는 인상"
     ],
     [
      "friendly",
      "Friendly — 다가가기 쉬운 인상"
     ],
     [
      "sleepy-eyed",
      "Sleepy-eyed — 나른한 인상"
     ],
     [
      "refined",
      "Refined — 단정하고 세련된 인상"
     ],
     [
      "fierce",
      "Fierce — 사납고 거센 인상"
     ],
     [
      "exotic",
      "Exotic — 이국적인 인상"
     ],
     [
      "androgynous",
      "Androgynous — 중성적인 인상"
     ],
     [
      "melancholic",
      "Melancholic — 어딘가 쓸쓸한 인상"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 얼굴 인상 직접 작성"
     ]
    ],
    "group": "face"
   },
   {
    "key": "skin tone",
    "label": "Skin Tone",
    "ko": "피부 톤",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "pale",
      "Pale — 매우 밝은 피부"
     ],
     [
      "light",
      "Light — 밝은 피부"
     ],
     [
      "medium",
      "Medium — 중간 피부톤"
     ],
     [
      "tan",
      "Tan — 태닝된 피부"
     ],
     [
      "deep",
      "Deep — 짙은 피부톤"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face"
   },
   {
    "key": "face shape",
    "label": "Face Shape",
    "ko": "얼굴형",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 디자인에서 자동 추론"
     ],
     [
      "oval",
      "Oval — 균형 잡힌 타원형"
     ],
     [
      "angular",
      "Angular — 각지고 선명한 얼굴형"
     ],
     [
      "heart-shaped",
      "Heart-shaped — 이마가 넓고 턱이 가는 하트형"
     ],
     [
      "elongated",
      "Elongated — 길고 세련된 얼굴형"
     ],
     [
      "compact",
      "Compact — 짧고 응축된 얼굴형"
     ],
     [
      "softly rounded",
      "Softly Rounded — 부드럽고 둥근 얼굴형"
     ],
     [
      "sharp",
      "Sharp — 턱선과 골격이 날카로운 얼굴형"
     ],
     [
      "__custom__",
      "직접 입력… — 얼굴형 직접 작성"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eye shape",
    "label": "Eye Shape",
    "ko": "눈매",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "narrow",
      "Narrow — 가늘고 날카로운 눈"
     ],
     [
      "almond",
      "Almond — 아몬드형 눈"
     ],
     [
      "large",
      "Large — 큰 눈"
     ],
     [
      "sharp",
      "Sharp — 강하게 치켜올라간 눈"
     ],
     [
      "drooping",
      "Drooping — 살짝 처진 부드러운 눈"
     ],
     [
      "upturned",
      "Upturned — 끝이 올라간 눈"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eye color",
    "label": "Eye Color",
    "ko": "눈동자 색 · 오른쪽",
    "options": [
     [
      "",
      "AUTO — 게임 팔레트에서 자동 결정"
     ],
     [
      "red",
      "Red — 적색"
     ],
     [
      "crimson",
      "Crimson — 진홍색"
     ],
     [
      "amber",
      "Amber — 호박색"
     ],
     [
      "gold",
      "Gold — 금색"
     ],
     [
      "orange",
      "Orange — 주황색"
     ],
     [
      "green",
      "Green — 녹색"
     ],
     [
      "teal",
      "Teal — 청록색"
     ],
     [
      "pale blue",
      "Pale Blue — 옅은 하늘색"
     ],
     [
      "blue",
      "Blue — 청색"
     ],
     [
      "navy",
      "Navy — 짙은 남색"
     ],
     [
      "purple",
      "Purple — 보라색"
     ],
     [
      "lavender",
      "Lavender — 연보라"
     ],
     [
      "pink",
      "Pink — 분홍색"
     ],
     [
      "gray",
      "Gray — 회색"
     ],
     [
      "silver",
      "Silver — 은색"
     ],
     [
      "brown",
      "Brown — 갈색"
     ],
     [
      "black",
      "Black — 검은색"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "second eye color",
    "label": "Second Eye Color",
    "ko": "오드아이 · 왼쪽 눈",
    "group": "face",
    "sub": "facial character",
    "options": [
     [
      "",
      "사용 안 함 — 양쪽 같은 색"
     ],
     [
      "red",
      "Red — 적색"
     ],
     [
      "crimson",
      "Crimson — 진홍색"
     ],
     [
      "amber",
      "Amber — 호박색"
     ],
     [
      "gold",
      "Gold — 금색"
     ],
     [
      "orange",
      "Orange — 주황색"
     ],
     [
      "green",
      "Green — 녹색"
     ],
     [
      "teal",
      "Teal — 청록색"
     ],
     [
      "pale blue",
      "Pale Blue — 옅은 하늘색"
     ],
     [
      "blue",
      "Blue — 청색"
     ],
     [
      "navy",
      "Navy — 짙은 남색"
     ],
     [
      "purple",
      "Purple — 보라색"
     ],
     [
      "lavender",
      "Lavender — 연보라"
     ],
     [
      "pink",
      "Pink — 분홍색"
     ],
     [
      "gray",
      "Gray — 회색"
     ],
     [
      "silver",
      "Silver — 은색"
     ],
     [
      "brown",
      "Brown — 갈색"
     ],
     [
      "black",
      "Black — 검은색"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 색 직접 작성"
     ]
    ]
   },
   {
    "key": "face length",
    "label": "Face Length",
    "ko": "얼굴 길이",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "short",
      "Short — 짧은 얼굴"
     ],
     [
      "balanced",
      "Balanced — 보통"
     ],
     [
      "long",
      "Long — 긴 얼굴"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "face width",
    "label": "Face Width",
    "ko": "얼굴 폭",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "narrow",
      "Narrow — 좁은 얼굴"
     ],
     [
      "medium",
      "Medium — 보통"
     ],
     [
      "wide",
      "Wide — 넓은 얼굴"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "jaw & chin",
    "label": "Jaw & Chin",
    "ko": "턱선 · 턱끝",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "soft rounded jaw",
      "Soft — 부드럽고 둥근 턱"
     ],
     [
      "balanced jawline",
      "Balanced — 보통"
     ],
     [
      "angular defined jaw",
      "Angular — 각지고 또렷한 턱"
     ],
     [
      "square broad jaw",
      "Square — 넓고 각진 사각 턱"
     ],
     [
      "narrow tapered chin",
      "Tapered — 아래로 갈수록 좁아지는 턱끝"
     ],
     [
      "wide heavy chin",
      "Heavy — 넓고 묵직한 턱끝"
     ],
     [
      "long chin with defined jaw",
      "Long — 턱끝이 길고 턱선이 또렷한"
     ],
     [
      "receding soft chin",
      "Receding — 턱끝이 뒤로 물러난"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eye size",
    "label": "Eye Size",
    "ko": "눈 크기",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "small",
      "Small — 작은 눈"
     ],
     [
      "medium",
      "Medium — 보통"
     ],
     [
      "large",
      "Large — 큰 눈"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eye tilt",
    "label": "Eye Tilt",
    "ko": "눈꼬리 각도",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "downturned outer corners",
      "Downturned — 처진 눈꼬리"
     ],
     [
      "level outer corners",
      "Level — 수평"
     ],
     [
      "upturned outer corners",
      "Upturned — 올라간 눈꼬리"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eye spacing",
    "label": "Eye Spacing",
    "ko": "눈 간격",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "close-set eyes",
      "Close-set — 눈 사이가 가까운"
     ],
     [
      "average eye spacing",
      "Average — 눈 하나 너비 안팎"
     ],
     [
      "wide-set eyes",
      "Wide-set — 눈 사이가 넓은"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "eyebrows",
    "label": "Eyebrows",
    "ko": "눈썹",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "fine soft arches",
      "Fine Arch — 가늘고 완만한 곡선"
     ],
     [
      "long arched brows",
      "Long Arch — 길고 바깥 아치가 선명한"
     ],
     [
      "straight medium brows",
      "Straight — 중간 두께의 직선"
     ],
     [
      "thin straight brows",
      "Thin Straight — 가늘고 곧은"
     ],
     [
      "thick low brows",
      "Thick Low — 굵고 눈 가까이 낮은"
     ],
     [
      "angled brows",
      "Angled — 바깥에서 꺾이는 사선"
     ],
     [
      "short rounded brows",
      "Short Round — 짧고 둥근"
     ],
     [
      "feathered full brows",
      "Feathered — 숱 많고 결이 보이는"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "nose character",
    "label": "Nose Character",
    "ko": "코",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "small delicate nose",
      "Delicate — 작고 여린 코"
     ],
     [
      "balanced nose",
      "Balanced — 보통"
     ],
     [
      "prominent defined nose",
      "Prominent — 크고 또렷한 코"
     ],
     [
      "straight slender bridge",
      "Straight — 곧고 가는 콧대"
     ],
     [
      "aquiline nose with convex bridge",
      "Aquiline — 콧대가 볼록한 매부리코"
     ],
     [
      "rounded soft tip",
      "Rounded Tip — 코끝이 둥근"
     ],
     [
      "broad low bridge",
      "Broad Low — 콧대가 낮고 넓은"
     ],
     [
      "short nose with upturned tip",
      "Upturned — 짧고 코끝이 들린"
     ],
     [
      "long nose with low tip",
      "Long — 길고 코끝이 내려온"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "lips",
    "label": "Lips",
    "ko": "입술",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "thin lips",
      "Thin — 얇은 입술"
     ],
     [
      "medium lips",
      "Medium — 보통"
     ],
     [
      "full lips",
      "Full — 도톰한 입술"
     ],
     [
      "fuller lower lip",
      "Fuller Lower — 아랫입술이 더 도톰한"
     ],
     [
      "bow-shaped upper lip",
      "Bow — 윗입술이 활 모양인"
     ],
     [
      "straight even lips",
      "Even — 굴곡 없이 곧은"
     ],
     [
      "wide mouth",
      "Wide — 입이 넓은"
     ],
     [
      "small mouth",
      "Small — 입이 작은"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "face",
    "sub": "facial character"
   },
   {
    "key": "hair color",
    "label": "Hair Color",
    "ko": "머리색",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 색상에 맞춰 자동 결정"
     ],
     [
      "white",
      "White — 흰색"
     ],
     [
      "platinum",
      "Platinum — 백금색"
     ],
     [
      "silver",
      "Silver — 은색"
     ],
     [
      "ash blonde",
      "Ash Blonde — 애시 블론드"
     ],
     [
      "blonde",
      "Blonde — 금발"
     ],
     [
      "gold",
      "Gold — 금색"
     ],
     [
      "orange",
      "Orange — 주황색"
     ],
     [
      "red",
      "Red — 붉은색"
     ],
     [
      "crimson",
      "Crimson — 진홍색"
     ],
     [
      "pink",
      "Pink — 분홍색"
     ],
     [
      "purple",
      "Purple — 보라색"
     ],
     [
      "lavender",
      "Lavender — 연보라"
     ],
     [
      "navy",
      "Navy — 짙은 남색"
     ],
     [
      "blue",
      "Blue — 파란색"
     ],
     [
      "teal",
      "Teal — 청록색"
     ],
     [
      "mint",
      "Mint — 민트색"
     ],
     [
      "green",
      "Green — 녹색"
     ],
     [
      "brown",
      "Brown — 갈색"
     ],
     [
      "black",
      "Black — 검은색"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 색 직접 작성"
     ]
    ],
    "group": "hair"
   },
   {
    "key": "hairstyle",
    "label": "Hairstyle",
    "ko": "헤어스타일",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 디자인에 맞춰 자동 결정"
     ],
     [
      "bob",
      "Bob — 단정한 보브컷"
     ],
     [
      "pixie cut",
      "Pixie Cut — 짧고 가벼운 픽시컷"
     ],
     [
      "layered",
      "Layered — 층을 살린 레이어드"
     ],
     [
      "ponytail",
      "Ponytail — 포니테일"
     ],
     [
      "twin tail",
      "Twin Tail — 트윈테일"
     ],
     [
      "wolf cut",
      "Wolf Cut — 층감이 강한 울프컷"
     ],
     [
      "slicked back",
      "Slicked Back — 뒤로 넘긴 스타일"
     ],
     [
      "wavy",
      "Wavy — 웨이브 헤어"
     ],
     [
      "straight",
      "Straight — 곧은 생머리"
     ],
     [
      "side ponytail",
      "Side Ponytail — 사이드 포니테일"
     ],
     [
      "high ponytail",
      "High Ponytail — 높이 묶은 포니테일"
     ],
     [
      "braid",
      "Single Braid — 한 갈래 땋은 머리"
     ],
     [
      "twin braids",
      "Twin Braids — 양갈래 땋은 머리"
     ],
     [
      "crown braid",
      "Crown Braid — 머리를 둘러 땋은 왕관형"
     ],
     [
      "chignon",
      "Chignon — 단정하게 말아 올린 시뇽"
     ],
     [
      "messy bun",
      "Messy Bun — 흐트러진 번"
     ],
     [
      "top knot",
      "Top Knot — 정수리에 묶어 올린 번"
     ],
     [
      "low bun",
      "Low Bun — 목덜미 낮은 번"
     ],
     [
      "half-up",
      "Half-up — 반묶음"
     ],
     [
      "space buns",
      "Space Buns — 양쪽 동그란 번"
     ],
     [
      "hime cut",
      "Hime Cut — 히메컷"
     ],
     [
      "asymmetric cut",
      "Asymmetric Cut — 좌우 길이가 다른 비대칭컷"
     ],
     [
      "undercut",
      "Undercut — 옆/뒤를 밀어낸 언더컷"
     ],
     [
      "side-shaved long hair",
      "Side-shaved Long — 한쪽만 밀고 나머지는 긴 머리"
     ],
     [
      "curly",
      "Curly — 굵은 곱슬"
     ],
     [
      "tight curls",
      "Tight Curls — 잔곱슬 / 아프로"
     ],
     [
      "locs",
      "Locs — 로크스 / 드레드풍"
     ],
     [
      "ringlet curls",
      "Ringlet Curls — 세로로 말린 드릴 컬"
     ],
     [
      "finger waves",
      "Finger Waves — 레트로 웨이브"
     ],
     [
      "feathered",
      "Feathered — 끝을 가볍게 친 페더컷"
     ],
     [
      "blunt cut",
      "Blunt Cut — 끝을 일자로 자른 컷"
     ],
     [
      "wet-look slick",
      "Wet-look Slick — 젖은 듯 넘긴 스타일"
     ],
     [
      "windswept",
      "Windswept — 바람에 날린 듯한 스타일"
     ],
     [
      "buzz cut",
      "Buzz Cut — 아주 짧게 민 머리"
     ],
     [
      "crew cut",
      "Crew Cut — 짧고 단정한 크루컷"
     ],
     [
      "side part",
      "Side Part — 가르마를 탄 단정한 컷"
     ],
     [
      "fade",
      "Fade — 옆을 그라데이션으로 짧게 친 컷"
     ],
     [
      "man bun",
      "Man Bun — 뒤로 묶어 올린 번"
     ],
     [
      "swept back",
      "Swept Back — 뒤로 넘긴 볼륨 있는 스타일"
     ],
     [
      "shaggy",
      "Shaggy — 덥수룩하게 흐트러진 컷"
     ],
     [
      "mullet",
      "Mullet — 앞은 짧고 뒤만 긴 컷"
     ],
     [
      "afro",
      "Afro — 둥글게 부풀린 아프로"
     ],
     [
      "afro puffs",
      "Afro Puffs — 양쪽 아프로 퍼프"
     ],
     [
      "box braids",
      "Box Braids — 가는 박스 브레이드"
     ],
     [
      "cornrows",
      "Cornrows — 두피에 붙여 땋은 콘로"
     ],
     [
      "fishtail braid",
      "Fishtail Braid — 한쪽으로 넘긴 피시테일"
     ],
     [
      "beach waves",
      "Beach Waves — 느슨한 해변 웨이브"
     ],
     [
      "__custom__",
      "직접 입력… — 헤어스타일 직접 작성"
     ]
    ],
    "group": "hair"
   },
   {
    "key": "hair length",
    "label": "Hair Length",
    "ko": "머리 길이",
    "options": [
     [
      "",
      "AUTO — 게임 설계표 실루엣에 맞춰 자동 결정"
     ],
     [
      "very short",
      "Very Short — 매우 짧은 머리"
     ],
     [
      "short",
      "Short — 짧은 머리"
     ],
     [
      "medium",
      "Medium — 중간 길이"
     ],
     [
      "long",
      "Long — 긴 머리"
     ],
     [
      "very long",
      "Very Long — 매우 긴 머리"
     ],
     [
      "__custom__",
      "직접 입력… — 길이 직접 작성"
     ]
    ],
    "group": "hair",
    "sub": "hairstyle"
   },
   {
    "key": "bangs",
    "label": "Bangs",
    "ko": "앞머리",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "none",
      "None — 앞머리 없음"
     ],
     [
      "straight bangs",
      "Straight Bangs — 일자 앞머리"
     ],
     [
      "side-swept bangs",
      "Side-swept Bangs — 옆으로 넘긴 앞머리"
     ],
     [
      "curtain bangs",
      "Curtain Bangs — 커튼뱅"
     ],
     [
      "long side bangs",
      "Long Side Bangs — 긴 사이드뱅"
     ],
     [
      "long side bangs covering one eye",
      "One-eye Cover — 한쪽 눈을 덮는 긴 사이드뱅"
     ],
     [
      "asymmetric bangs",
      "Asymmetric Bangs — 좌우 길이가 다른 앞머리"
     ],
     [
      "parted bangs",
      "Parted Bangs — 가운데를 가른 앞머리"
     ],
     [
      "choppy bangs",
      "Choppy Bangs — 끝을 불규칙하게 친 앞머리"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "hair",
    "sub": "hairstyle"
   },
   {
    "key": "hair accent",
    "label": "Hair Accent",
    "ko": "머리 삐침 · 잔머리",
    "group": "hair",
    "sub": "hairstyle",
    "options": [
     [
      "",
      "AUTO — 지정 안 함"
     ],
     [
      "a single antenna strand standing up",
      "Antenna Strand — 안테나 헤어 한 가닥"
     ],
     [
      "two antenna strands standing up",
      "Twin Antennae — 안테나 헤어 두 가닥"
     ],
     [
      "a prominent cowlick",
      "Cowlick — 크게 뻗친 가마머리"
     ],
     [
      "loose stray strands framing the face",
      "Stray Strands — 얼굴 옆 잔머리"
     ],
     [
      "neatly kept, no stray strands",
      "Neat — 삐침 없이 정돈"
     ],
     [
      "__custom__",
      "직접 입력… — 원하는 형태 직접 작성"
     ]
    ]
   },
   {
    "key": "hair texture",
    "label": "Hair Texture",
    "ko": "머릿결",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "fine",
      "Fine — 가늘고 매끄러운"
     ],
     [
      "medium",
      "Medium — 보통"
     ],
     [
      "thick",
      "Thick — 굵고 뻣뻣한"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "hair",
    "sub": "hairstyle"
   },
   {
    "key": "hair volume",
    "label": "Hair Volume",
    "ko": "머리 볼륨",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "flat",
      "Flat — 납작한"
     ],
     [
      "moderate",
      "Moderate — 보통"
     ],
     [
      "full",
      "Full — 풍성한"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "hair",
    "sub": "hairstyle"
   },
   {
    "key": "parting",
    "label": "Parting",
    "ko": "가르마",
    "options": [
     [
      "",
      "AUTO — 자동 결정"
     ],
     [
      "center part",
      "Center — 가운데 가르마"
     ],
     [
      "slight off-center part",
      "Slight off-center — 살짝 비낀 가르마"
     ],
     [
      "deep side part",
      "Deep side — 깊은 옆 가르마"
     ],
     [
      "no visible part",
      "None — 가르마 없음"
     ],
     [
      "swept back",
      "Swept back — 뒤로 넘긴"
     ],
     [
      "__custom__",
      "직접 입력…"
     ]
    ],
    "group": "hair",
    "sub": "hairstyle"
   }
  ];
  const PARAM_GUIDES = {
   "body type": {
    "slender": [
     "골격과 팔다리가 가늘고 연부조직 볼륨이 적어요.",
     "narrow frame and slim limbs, low soft-tissue volume"
    ],
    "athletic": [
     "중간 골격에 운동으로 발달한 근육을 표현해요.",
     "moderate frame with developed functional muscles"
    ],
    "curvy": [
     "허리와 가슴·골반 사이의 부드러운 곡선 차이를 강조해요.",
     "flowing bust-to-waist and hip-to-waist curves"
    ],
    "glamorous": [
     "가슴과 골반의 풍만함, 잘록한 허리로 표현해요. 화장이나 의상 지시는 아니에요.",
     "full bust and hips with a defined waist; anatomy, not makeup or outfit"
    ],
    "muscular": [
     "어깨·팔·몸통·다리에 근육의 두께와 구분이 뚜렷해요.",
     "substantial, visibly defined muscles through torso and limbs"
    ],
    "heavy-built": [
     "넓은 골격과 두꺼운 몸통·팔다리를 뜻해요. 두꺼운 의상이나 키를 뜻하지 않아요.",
     "broad frame, thick torso and limbs; independent of costume and height"
    ],
    "tall and lean": [
     "큰 키에 가늘고 길게 이어지는 몸통과 팔다리를 조합해요.",
     "tall stature, lean torso and long slender limbs"
    ],
    "petite": [
     "작은 성인 골격과 아담한 키예요. 아동 비례로 바꾸지 않아요.",
     "short stature and small adult frame; adult head-to-body proportions"
    ],
    "hourglass": [
     "가슴과 골반의 정면 폭이 비슷하고 허리가 좁아요. 전체 볼륨은 별개예요.",
     "similar bust and hip widths, distinctly narrower waist; volume is separate"
    ],
    "voluptuous": [
     "가슴·골반·허벅지의 풍부한 연부조직과 큰 굴곡을 표현해요.",
     "generous soft-tissue volume at bust, hips and thighs with pronounced curves"
    ],
    "toned": [
     "근육 크기를 키우기보다 피부 아래 잔근육 윤곽을 보여줘요.",
     "subtle muscle definition without large muscle mass"
    ],
    "wiry": [
     "가느다란 골격 위에 힘줄과 단단한 근육 윤곽이 보여요.",
     "slim frame with taut, sinewy muscle definition"
    ],
    "soft-figured": [
     "근육 경계가 두드러지지 않는 부드러운 살집이에요.",
     "soft flesh contours with little visible muscle separation"
    ],
    "pear-shaped": [
     "어깨·가슴보다 골반과 허벅지 쪽에 폭과 볼륨이 많아요.",
     "hips and thighs wider and fuller than shoulders and bust"
    ],
    "inverted triangle": [
     "골반보다 어깨가 넓고 아래로 좁아지는 골격이에요.",
     "shoulders wider than hips, upper body tapering downward"
    ],
    "stocky": [
     "상대적으로 짧은 팔다리와 폭이 있는 단단한 몸통이에요.",
     "compact broad torso and relatively short, sturdy limbs"
    ],
    "statuesque": [
     "큰 키와 균형 잡힌 긴 비례, 탄탄한 볼륨이에요.",
     "tall, balanced long proportions with substantial firm contours"
    ],
    "broad-shouldered": [
     "골반과 비교해 어깨뼈 사이 폭이 넓어요. 견갑 장비 크기와 달라요.",
     "wide skeletal shoulder span relative to hips"
    ],
    "burly": [
     "넓은 골격 위로 몸통과 팔다리의 근육·살집이 두꺼워요.",
     "large broad frame with thick muscular and soft-tissue mass"
    ],
    "lanky": [
     "큰 키에 특히 길고 가느다란 팔다리예요.",
     "tall frame with especially long, thin limbs"
    ],
    "barrel-chested": [
     "흉곽 자체가 앞뒤로 깊고 옆으로 넓어요. 가슴 크기와는 별개예요.",
     "wide, deep ribcage; independent of breast volume"
    ],
    "rangy": [
     "긴 팔다리에 가늘고 유연한 근육이 이어져요.",
     "long limbs with lean, flexible muscle contours"
    ]
   },
   "height impression": {
    "short": [
     "성인 비례 안에서 키가 작게 읽히도록 해요. 화면 속 인물 크기를 줄이지 않아요.",
     "short adult stature; keep subject framing unchanged"
    ],
    "average": [
     "선택한 체형 안에서 키의 크고 작음이 두드러지지 않아요.",
     "moderate stature within the build"
    ],
    "tall": [
     "성인 장신 비례로 표현해요. 카메라를 뒤로 빼라는 뜻은 아니에요.",
     "tall adult stature; preserve framing"
    ],
    "very tall": [
     "장신보다 더 큰 키 인상이며 머리나 관절을 왜곡하지 않아요.",
     "exceptionally tall adult stature with plausible head and joint proportions"
    ]
   },
   "shoulder build": {
    "narrow": [
     "선택한 체형 안에서 어깨뼈 사이 폭을 조금 좁혀요.",
     "relatively narrow skeletal shoulder span within the build"
    ],
    "average": [
     "체형에 맞는 중간 어깨 폭을 유지해요.",
     "moderate skeletal shoulder span within the build"
    ],
    "broad": [
     "골격의 어깨 폭을 넓혀요. 어깨 의상 부피와는 별개예요.",
     "relatively broad skeletal shoulder span, independent of pauldrons"
    ]
   },
   "torso / chest build": {
    "slim": [
     "흉곽의 폭·앞뒤 두께와 상체 살집을 절제해요.",
     "slim ribcage and low upper-torso soft-tissue volume"
    ],
    "balanced": [
     "선택한 체형에 맞는 중간 흉곽·가슴 볼륨이에요.",
     "moderate ribcage and bust volume within the build"
    ],
    "full": [
     "흉곽 주변과 가슴을 포함한 상체의 부드러운 볼륨을 늘려요.",
     "fuller upper-torso soft tissue including bust"
    ],
    "powerful": [
     "흉곽 폭·두께와 등·가슴 주변 근육을 강조해요.",
     "broad deep ribcage with strong upper-torso muscles"
    ],
    "v-taper": [
     "어깨·등의 폭에서 허리로 뚜렷하게 좁아져요.",
     "upper back and shoulders taper distinctly to the waist"
    ],
    "full bust": [
     "가슴 볼륨을 풍성하게, 흉곽·어깨는 자연스러운 비율로 두어 모래시계 선을 살려요.",
     "fuller breast volume with a naturally proportioned ribcage and shoulders, keeping a feminine hourglass line"
    ]
   },
   "torso length": {
    "short": [
     "어깨선에서 골반까지의 길이가 체형 내에서 짧은 편이에요. 복부를 찌그러뜨리지 않아요.",
     "relatively short shoulder-to-pelvis span; retain anatomical spacing"
    ],
    "balanced": [
     "선택한 체형에 맞는 중간 몸통 길이예요.",
     "moderate shoulder-to-pelvis span within the build"
    ],
    "long": [
     "어깨선에서 골반까지의 길이를 조금 길게 잡아요.",
     "relatively long shoulder-to-pelvis span within the build"
    ]
   },
   "waist / hip silhouette": {
    "straight": [
     "허리와 골반 폭의 차이가 적은 윤곽이에요.",
     "small waist-to-hip width contrast"
    ],
    "athletic": [
     "허리가 탄탄하고 골반으로 이어지는 굴곡이 절제돼요.",
     "firm waist with restrained hip curvature"
    ],
    "balanced": [
     "체형에 이미 정한 허리·골반 비율을 과장 없이 유지해요.",
     "retain the build's waist-to-hip ratio without extra exaggeration"
    ],
    "hourglass": [
     "골반보다 허리가 확실히 좁고 양옆 곡선이 이어져요.",
     "distinct waist indentation curving outward into hips"
    ],
    "curvy": [
     "허리에서 골반 바깥으로 이어지는 둥근 곡선을 강조해요.",
     "rounded outward hip curves from the waist"
    ],
    "narrow-hipped": [
     "선택한 골격 안에서 골반 폭을 좁게 잡아요.",
     "relatively narrow pelvic span within the build"
    ],
    "broad-hipped": [
     "골반 자체의 가로 폭을 넓혀요. 허벅지 굵기와는 별개예요.",
     "relatively broad pelvic span; thigh thickness is separate"
    ]
   },
   "leg proportion": {
    "balanced": [
     "몸통에 맞는 다리 길이예요. 굵기는 하체 굵기에서 정해요.",
     "moderate leg length relative to torso"
    ],
    "long": [
     "몸통 대비 다리가 긴 편이며 무릎 위치도 함께 맞춰요.",
     "long hip-to-floor span with proportionate thigh and shin lengths"
    ],
    "very long": [
     "몸통 대비 다리가 특히 길되 관절과 성인 비례를 유지해요.",
     "especially long legs with plausible adult joint proportions"
    ],
    "powerful": [
     "길이보다는 허벅지·종아리의 발달한 근육을 뜻해요.",
     "developed thigh and calf muscles; no implied leg-length change"
    ]
   },
   "lower-body build": {
    "slender": [
     "의상 아래 허벅지·종아리의 굵기를 가늘게 잡아요.",
     "slender anatomical thighs and calves beneath the costume"
    ],
    "balanced": [
     "체형에 맞는 중간 허벅지·종아리 굵기예요.",
     "moderate thigh and calf thickness within the build"
    ],
    "full": [
     "허벅지·종아리 자체의 볼륨을 풍부하게 해요. 의상 부피와 별개예요.",
     "fuller anatomical thighs and calves, independent of costume volume"
    ]
   },
   "face shape": {
    "oval": [
     "광대 부근이 조금 넓고 이마·턱으로 완만하게 좁아지는 타원형이에요.",
     "oval outline, slightly widest at cheekbones with gradual taper"
    ],
    "angular": [
     "광대와 턱 모서리의 방향 전환이 보여요. 턱끝 모양은 턱 설정을 따라요.",
     "visible cheekbone and jaw-angle transitions; chin follows its own setting"
    ],
    "heart-shaped": [
     "이마·광대가 하관보다 넓어요. 턱끝까지 반드시 뾰족할 필요는 없어요.",
     "forehead and cheekbones wider than lower face; chin tip follows its own setting"
    ],
    "elongated": [
     "가로 폭보다 세로 길이가 도드라지는 얼굴형이에요.",
     "vertical face length pronounced relative to width"
    ],
    "compact": [
     "이마부터 턱까지의 구간이 짧고 응축된 성인 얼굴이에요.",
     "compact adult facial proportions with short vertical spacing"
    ],
    "softly rounded": [
     "얼굴 외곽이 넓은 곡선으로 이어져요. 볼살을 자동으로 늘리지 않아요.",
     "rounded outer facial outline with smooth transitions; no added cheek fullness"
    ],
    "sharp": [
     "광대와 하관의 윤곽이 또렷해요. 턱끝과 폭은 세부 선택이 우선이에요.",
     "crisp cheekbone and lower-face contours; explicit width and chin take priority"
    ]
   },
   "jaw & chin": {
    "soft rounded jaw": [
     "하관 폭을 적당히 유지하고 턱끝을 넓은 U자 곡선으로 그려요. 볼살 추가나 V자 턱이 아니에요.",
     "rounded U-shaped lower-face outline with moderate width and a broad curved chin tip; no pointed apex, V taper or added cheek fullness"
    ],
    "balanced jawline": [
     "턱의 폭·각·길이가 두드러지지 않는 완만한 윤곽이에요.",
     "moderate jaw width, angle and chin length with gradual transitions"
    ],
    "angular defined jaw": [
     "귀 아래 턱 모서리와 하악선을 또렷하게 해요. 사각 폭을 강제하지 않아요.",
     "defined mandibular corners and lower-jaw edges; no automatic widening"
    ],
    "square broad jaw": [
     "하관 폭을 유지하고 양쪽 턱 모서리와 넓은 턱끝을 표현해요.",
     "broad lower jaw with squared corners and a wide chin tip"
    ],
    "narrow tapered chin": [
     "볼 아래에서 턱끝으로 확실히 좁아져요. 턱 길이를 늘리지는 않아요.",
     "lower face narrows distinctly toward a small chin tip without lengthening it"
    ],
    "wide heavy chin": [
     "턱끝의 폭과 앞쪽 볼륨을 강조해요. 볼이나 얼굴 전체를 키우지 않아요.",
     "wide, substantial chin tip without enlarging cheeks or the entire face"
    ],
    "long chin with defined jaw": [
     "아랫입술 아래부터 턱끝까지를 길게 하고 턱선을 또렷하게 해요.",
     "longer lower-lip-to-chin span with defined jaw edges"
    ],
    "receding soft chin": [
     "측면에서 턱끝이 아랫입술보다 뒤로 들어가요. 짧은 얼굴과는 달라요.",
     "chin projects less forward than lower lip in profile, with a soft jaw edge"
    ]
   },
   "face length": {
    "short": [
     "헤어라인부터 턱까지의 세로 길이가 상대적으로 짧아요.",
     "relatively short hairline-to-chin span"
    ],
    "balanced": [
     "얼굴형 안에서 과장 없는 중간 세로 길이예요.",
     "moderate hairline-to-chin span within the face shape"
    ],
    "long": [
     "헤어라인부터 턱까지의 세로 길이가 상대적으로 길어요.",
     "relatively long hairline-to-chin span"
    ]
   },
   "face width": {
    "narrow": [
     "광대 사이 가로 폭이 상대적으로 좁아요. 턱끝 모양은 별개예요.",
     "relatively narrow cheekbone-to-cheekbone span; chin shape is separate"
    ],
    "medium": [
     "얼굴형에 맞는 중간 광대 폭이에요.",
     "moderate cheekbone-to-cheekbone span within the face shape"
    ],
    "wide": [
     "광대 사이 가로 폭이 넓어요. 볼살을 더하는 지시가 아니에요.",
     "relatively wide cheekbone span, not extra cheek fat"
    ]
   },
   "eye shape": {
    "narrow": [
     "눈꺼풀 사이 세로 틈이 좁은 눈이에요. 눈꼬리 각도와 구분해요.",
     "low vertical eyelid opening; corner tilt is separate"
    ],
    "almond": [
     "가운데가 넓고 양끝으로 좁아지는 아몬드 윤곽이에요.",
     "almond outline, widest centrally and tapering toward both corners"
    ],
    "large": [
     "눈꺼풀 개방이 큰 기본 눈매예요. 별도 눈 크기 선택이 우선해요.",
     "open, rounded eyelid outline; explicit eye size controls scale"
    ],
    "sharp": [
     "눈꺼풀 선이 또렷하고 바깥쪽이 들린 기본 눈매예요. 별도 각도가 우선해요.",
     "crisp eyelid edges, upward corners unless eye tilt is specified"
    ],
    "drooping": [
     "바깥 눈꼬리가 내려간 기본 눈매예요. 별도 각도가 우선해요.",
     "soft eyelid contour, downward outer corners unless eye tilt is specified"
    ],
    "upturned": [
     "바깥 눈꼬리가 안쪽보다 올라가요. 별도 각도가 우선해요.",
     "outer corners above inner corners unless eye tilt is specified"
    ]
   },
   "eye size": {
    "small": [
     "얼굴 폭에 비해 눈의 크기가 작아요. 눈을 가늘게 뜨는 표정과 달라요.",
     "small eyes relative to face width, not squinting"
    ],
    "medium": [
     "얼굴 폭에 맞는 중간 눈 크기예요.",
     "moderate eye size relative to face width"
    ],
    "large": [
     "얼굴 폭 대비 큰 눈이에요. 나이나 턱 모양은 바꾸지 않아요.",
     "large eyes relative to face width"
    ]
   },
   "eye tilt": {
    "downturned outer corners": [
     "눈의 안쪽 끝보다 바깥 끝을 낮게 그려요.",
     "outer eye corners lower than inner corners"
    ],
    "level outer corners": [
     "눈의 안쪽과 바깥쪽 끝 높이를 비슷하게 맞춰요.",
     "inner and outer eye corners at similar height"
    ],
    "upturned outer corners": [
     "눈의 안쪽 끝보다 바깥 끝을 높게 그려요.",
     "outer eye corners higher than inner corners"
    ]
   },
   "eye spacing": {
    "close-set eyes": [
     "두 눈 사이를 눈 하나 너비보다 좁게 둬요.",
     "inner eye corners closer than one eye width apart"
    ],
    "average eye spacing": [
     "두 눈 사이를 눈 하나 너비 안팎으로 둬요.",
     "about one eye width between the inner corners"
    ],
    "wide-set eyes": [
     "두 눈 사이를 눈 하나 너비보다 넓게 둬요.",
     "more than one eye width between the inner corners"
    ]
   },
   "eyebrows": {
    "fine soft arches": [
     "가늘고 완만한 곡선, 눈과의 거리는 넉넉해요.",
     "fine softly curved brows set high above the eyes"
    ],
    "long arched brows": [
     "눈보다 길게 뻗고 바깥쪽 아치가 또렷해요.",
     "long brows with a clear outer arch"
    ],
    "straight medium brows": [
     "중간 두께의 곧은 눈썹, 눈과의 거리는 보통이에요.",
     "medium straight brows at a moderate height"
    ],
    "thin straight brows": [
     "가늘고 곧은 눈썹이에요.",
     "thin straight brows"
    ],
    "thick low brows": [
     "굵고 눈 가까이 낮게 놓여요.",
     "thick brows set low and close to the eyes"
    ],
    "angled brows": [
     "바깥쪽에서 꺾여 내려가는 사선 눈썹이에요.",
     "brows rising to a defined angle and dropping at the tail"
    ],
    "short rounded brows": [
     "짧고 둥근 눈썹이에요.",
     "short softly rounded brows"
    ],
    "feathered full brows": [
     "숱이 많고 결이 보이는 눈썹이에요.",
     "full brows with visible feathered hair strokes"
    ]
   },
   "nose character": {
    "small delicate nose": [
     "콧대·콧방울·코끝을 얼굴 대비 작고 가늘게 해요.",
     "small nose with fine bridge, narrow alae and small tip"
    ],
    "balanced nose": [
     "코의 길이·폭·돌출을 얼굴 안에서 중간 정도로 해요.",
     "moderate nose length, width and projection relative to face"
    ],
    "prominent defined nose": [
     "콧대와 코끝의 돌출·입체감을 뚜렷하게 해요.",
     "noticeably projecting bridge and tip with defined structure"
    ],
    "straight slender bridge": [
     "콧등이 곧고 콧대 폭이 가늘어요.",
     "straight nasal profile with a narrow bridge"
    ],
    "aquiline nose with convex bridge": [
     "측면 콧등이 바깥으로 볼록하게 휘어요.",
     "convex bridge visible in nasal profile"
    ],
    "rounded soft tip": [
     "코끝이 둥글고 부드러워요. 코 전체를 크게 하지 않아요.",
     "rounded nasal tip without enlarging the whole nose"
    ],
    "broad low bridge": [
     "콧대 높이가 낮고 가로 폭이 넓어요.",
     "low nasal bridge with broad width"
    ],
    "short nose with upturned tip": [
     "코 길이가 짧고 끝이 조금 위로 향해요.",
     "short nasal length with a slightly upward tip"
    ],
    "long nose with low tip": [
     "코 길이가 길고 끝이 아래로 향해요.",
     "long nasal length with a downward tip"
    ]
   },
   "lips": {
    "thin lips": [
     "입술의 붉은 부분 두께가 얇아요. 입 너비는 별개예요.",
     "thin upper and lower vermilion; mouth width is separate"
    ],
    "medium lips": [
     "입술 두께가 중간 정도예요.",
     "moderate upper and lower lip thickness"
    ],
    "full lips": [
     "윗입술·아랫입술의 두께를 도톰하게 해요.",
     "full upper and lower vermilion"
    ],
    "fuller lower lip": [
     "윗입술보다 아랫입술을 더 도톰하게 해요.",
     "lower lip fuller than upper lip"
    ],
    "bow-shaped upper lip": [
     "윗입술 중앙에 두 봉우리와 오목한 홈을 표현해요.",
     "defined Cupid's bow with two peaks and a central dip"
    ],
    "straight even lips": [
     "기본 입술 경계의 굴곡이 작아요. 무표정을 강제하지 않아요.",
     "relatively even lip border at rest; expression may change"
    ],
    "wide mouth": [
     "입꼬리 사이의 가로 길이를 넓혀요. 두께와 달라요.",
     "wide corner-to-corner mouth span; thickness is separate"
    ],
    "small mouth": [
     "입꼬리 사이의 가로 길이를 작게 해요. 나이를 낮추지 않아요.",
     "short corner-to-corner mouth span; preserve adult age"
    ]
   },
   "hair length": {
    "very short": [
     "풀어 놓은 머리 기준 두피 가까이에서 귀 위까지예요. 짧은 고정 컷은 그 범위 안에서 조절해요.",
     "scalp-close to above-ear length; within the selected cut"
    ],
    "short": [
     "풀어 놓은 머리 기준 귀에서 턱선 부근이에요. 픽시·버즈 등은 고유 길이를 유지해요.",
     "ear-to-jaw length unless the selected cut requires shorter hair"
    ],
    "medium": [
     "풀어 놓은 머리 기준 목에서 어깨 부근이에요. 픽시·버즈 등 고정 컷을 늘리지 않아요.",
     "neck-to-shoulder length unless the selected cut fixes another range"
    ],
    "long": [
     "풀어 놓은 머리 기준 어깨 아래에서 등 중간까지예요. 묶은 길이와 구분해요.",
     "below-shoulder to mid-back loose length; tied hair may appear shorter"
    ],
    "very long": [
     "풀어 놓은 머리 기준 허리 또는 그 아래까지예요. 짧은 고정 컷을 덮어쓰지 않아요.",
     "waist-length or longer when loose; preserve any fixed short cut"
    ]
   },
   "hair texture": {
    "fine": [
     "머리카락 한 올이 가늘고 유연해요. 숱이 적다는 뜻은 아니에요.",
     "fine flexible strands, independent of hair density"
    ],
    "medium": [
     "한 올 굵기와 뻣뻣함이 중간 정도예요. 머리 길이와 달라요.",
     "medium strand thickness/stiffness"
    ],
    "thick": [
     "한 올이 굵고 형태를 잘 유지해요. 부피·인종·곱슬은 별개예요.",
     "coarse, firm strands; independent of volume, ethnicity and curl pattern"
    ]
   },
   "hair volume": {
    "flat": [
     "모근이 두피 가까이 붙고 옆으로 부풀지 않아요.",
     "low root lift and little outward fullness"
    ],
    "moderate": [
     "모근 들림과 머리 전체 부피가 중간 정도예요.",
     "moderate root lift and overall fullness"
    ],
    "full": [
     "모근이 들리고 머리 덩어리의 부피가 풍성해요. 머리통을 키우지 않아요.",
     "high root lift and full hair mass without enlarging the skull"
    ]
   },
   "parting": {
    "center part": [
     "정수리에서 이마 중앙으로 가르마가 보여요.",
     "visible central scalp part"
    ],
    "slight off-center part": [
     "중앙에서 조금 벗어난 가르마예요.",
     "visible scalp part slightly off center"
    ],
    "deep side part": [
     "한쪽 관자놀이 쪽으로 치우친 가르마예요.",
     "visible scalp part far to one side"
    ],
    "no visible part": [
     "두피에 선명한 가르마 선이 보이지 않아요. 옆으로 넘긴 앞머리는 가능해요.",
     "no exposed scalp part line; directional fringe is allowed"
    ],
    "swept back": [
     "이마에서 뒤쪽으로 모근 방향을 넘겨요. 앞머리를 골랐다면 그 부분은 유지해요.",
     "roots directed backward; retain explicitly selected fringe"
    ]
   },
   "bangs": {
    "none": [
     "앞으로 내린 앞머리 없이 이마가 드러나요.",
     "no fringe hanging over forehead"
    ],
    "straight bangs": [
     "이마 위 앞머리의 끝이 수평에 가깝게 이어져요.",
     "fringe with a nearly horizontal lower edge"
    ],
    "side-swept bangs": [
     "이마를 비스듬히 가로질러 한쪽으로 흐르는 앞머리예요.",
     "fringe swept diagonally across forehead"
    ],
    "curtain bangs": [
     "가운데가 갈라져 얼굴 양옆으로 곡선처럼 흘러요.",
     "split fringe curving outward on both sides"
    ],
    "long side bangs": [
     "옆으로 흐르는 긴 앞머리예요. 고정된 짧은 컷은 그 범위 안에서 표현해요.",
     "long lateral fringe within the selected cut's length range"
    ],
    "long side bangs covering one eye": [
     "한쪽 눈 위를 머리카락으로 덮어요. 눈 자체를 없애지 않아요.",
     "side fringe occluding one eye, which remains anatomically present"
    ],
    "asymmetric bangs": [
     "좌우 끝 길이가 다른 앞머리예요.",
     "fringe with unequal left and right lengths"
    ],
    "parted bangs": [
     "앞머리를 가운데에서 두 갈래로 나눠요.",
     "fringe divided centrally; scalp part may remain concealed"
    ],
    "choppy bangs": [
     "앞머리 끝이 여러 길이의 층과 삐침으로 나뉘어요.",
     "fringe with uneven, clearly separated tips"
    ]
   },
   "apparent age": {
    "20s": [
     "20대 성인의 얼굴과 신체 비례예요.",
     "adult woman in her twenties"
    ],
    "30s": [
     "30대 성인의 인상이며 노화 흔적을 과장하지 않아요.",
     "adult woman in her thirties; restrained age cues"
    ],
    "40s": [
     "40대 성인의 인상이며 주름을 과장하지 않아요.",
     "adult woman in her forties; natural age cues"
    ],
    "mature adult": [
     "연륜 있는 성인 인상이에요. 정확한 나이는 직접 입력으로 정할 수 있어요.",
     "mature adult woman with visible but restrained age cues"
    ],
    "youthful adult": [
     "20대 성인에 동안 인상을 더해요. 아동의 신체 비례로 바꾸지 않아요.",
     "adult woman in her twenties with youthful styling and adult proportions"
    ]
   },
   "skin tone": {
    "pale": [
     "피부 고유색이 매우 밝아요. 조명을 밝게 하거나 창백하게 탈색하지 않아요.",
     "very light natural skin tone; retain living skin coloration"
    ],
    "light": [
     "피부 고유색이 밝아요. 조명이나 민족을 지정하는 값은 아니에요.",
     "light natural skin tone"
    ],
    "medium": [
     "피부 고유색이 중간 명도예요. 게임 설계표 색을 적용하지 않아요.",
     "medium natural skin tone, independent of source colors"
    ],
    "tan": [
     "따뜻한 황갈색 피부톤이에요. 특정 민족이나 태닝 자국을 강제하지 않아요.",
     "warm tan skin tone; no implied ethnicity or tan lines"
    ],
    "deep": [
     "피부 고유색이 짙어요. 조명으로 어둡게 만드는 것과 달라요.",
     "deep natural skin tone; preserve readable lighting"
    ]
   },
   "facial character": {
    "elegant": [
     "정제된 태도와 섬세한 표정으로 우아함을 표현해요.",
     "composed, graceful demeanor"
    ],
    "cool": [
     "절제된 시선과 담담한 표정의 인상이에요.",
     "reserved, self-possessed demeanor"
    ],
    "sharp": [
     "집중한 시선의 예리한 인상이에요. 턱을 뾰족하게 바꾸지 않아요.",
     "alert, incisive demeanor; no implied pointed jaw"
    ],
    "mature": [
     "침착하고 안정적인 태도예요. 선택한 나이를 올리지 않아요.",
     "self-assured composure without increasing selected age"
    ],
    "soft": [
     "표정의 긴장이 약하고 온화해요. 볼살을 추가하지 않아요.",
     "gentle demeanor without added facial fullness"
    ],
    "glamorous": [
     "정돈된 스타일링과 자신감 있는 인상이에요. 얼굴 구조는 유지해요.",
     "polished, confident glamour without changing facial geometry"
    ],
    "rugged": [
     "꾸밈이 적고 강인한 인상이에요. 흉터를 자동 추가하지 않아요.",
     "unpolished, resilient demeanor; no automatic scars"
    ],
    "stoic": [
     "감정 변화가 적고 절제된 인상이에요.",
     "emotionally restrained demeanor"
    ],
    "weathered": [
     "선택한 나이 안에서 생활감 있는 피부 표현을 더해요.",
     "weather-exposed skin character within the selected age"
    ],
    "boyish": [
     "성인 여성에게 장난스럽고 중성적인 스타일링을 더해요.",
     "playful, tomboyish adult styling"
    ],
    "regal": [
     "침착한 권위와 품위가 느껴지는 인상이에요.",
     "dignified, authoritative composure"
    ],
    "cute": [
     "친근한 표정으로 귀여움을 더해요. 턱·눈 크기나 나이는 바꾸지 않아요.",
     "endearing demeanor without changing age or facial geometry"
    ],
    "doll-like": [
     "피부와 스타일링이 정교하고 단정해요. 인형 관절이나 아동 비례는 아니에요.",
     "meticulously groomed adult styling; no doll anatomy"
    ],
    "cheerful": [
     "활기 있는 시선과 밝은 인상이에요. 장면 표정이 우선이에요.",
     "lively, upbeat demeanor"
    ],
    "innocent": [
     "꾸밈없고 열린 인상이에요. 볼살이나 아동화를 뜻하지 않아요.",
     "open, unguarded demeanor"
    ],
    "friendly": [
     "편안하고 다가가기 쉬운 인상이에요.",
     "approachable, welcoming demeanor"
    ],
    "sleepy-eyed": [
     "눈꺼풀 힘이 풀린 나른한 인상이에요. 눈의 구조는 유지해요.",
     "relaxed eyelids and drowsy demeanor; preserve eye geometry"
    ],
    "refined": [
     "단정하고 절제된 스타일링이에요.",
     "neat, understated grooming and demeanor"
    ],
    "fierce": [
     "강한 집중과 긴장이 느껴지는 인상이에요.",
     "intense, determined demeanor"
    ],
    "exotic": [
     "개성 있는 스타일링을 뜻해요. 특정 민족이나 피부색을 추가하지 않아요.",
     "distinctive styling; no inferred ethnicity or skin-tone change"
    ],
    "androgynous": [
     "성인 여성의 중성적인 스타일링이에요. 신체나 나이를 바꾸지 않아요.",
     "androgynous adult styling without anatomy or age changes"
    ],
    "melancholic": [
     "시선과 미세한 표정에 쓸쓸함을 담아요.",
     "subdued, wistful demeanor"
    ]
   },
   "hairstyle": {
    "bob": [
     "턱선 부근에서 끝나는 보브 윤곽이에요. 길이는 귀 아래~목 범위에서 조절해요.",
     "bob outline ending between below-ear and neck level"
    ],
    "pixie cut": [
     "옆·뒤는 짧고 정수리만 약간 긴 픽시컷이에요. 중간 길이를 골라도 목까지 늘리지 않아요.",
     "cropped sides/nape, slightly longer crown"
    ],
    "layered": [
     "여러 길이의 층으로 머리 윤곽을 만들어요.",
     "distinct graduated layers"
    ],
    "ponytail": [
     "뒤에서 한 갈래로 묶고 남은 머리가 아래로 이어져요.",
     "one rear tie with a hanging tail"
    ],
    "twin tail": [
     "좌우 두 갈래로 묶은 머리예요.",
     "two side ties with hanging tails"
    ],
    "wolf cut": [
     "정수리의 짧은 층과 목덜미의 긴 층을 연결해요.",
     "short layered crown transitioning to longer nape layers"
    ],
    "slicked back": [
     "모근부터 뒤로 매끈하게 빗어 넘겨요.",
     "smooth backward-directed hair from the roots"
    ],
    "wavy": [
     "머리카락이 느슨한 S자 물결을 만들어요.",
     "loose S-shaped waves"
    ],
    "straight": [
     "큰 굴곡 없이 곧게 내려오는 머리예요.",
     "straight strands without waves"
    ],
    "side ponytail": [
     "한쪽 옆에서 한 갈래로 묶어요.",
     "single ponytail tied to one side"
    ],
    "high ponytail": [
     "머리 뒤 높은 위치에서 한 갈래로 묶어요.",
     "single ponytail tied high on the head"
    ],
    "braid": [
     "한 갈래를 규칙적으로 엮어 땋아요.",
     "one interwoven braid"
    ],
    "twin braids": [
     "좌우 두 갈래를 각각 땋아요.",
     "two interwoven braids"
    ],
    "crown braid": [
     "땋은 머리를 머리 둘레로 감아요.",
     "braid wrapped around the head"
    ],
    "chignon": [
     "뒤통수 아래에서 머리를 매끈하게 말아 고정해요.",
     "smooth coiled updo at the lower rear head"
    ],
    "messy bun": [
     "한 덩어리로 말아 묶고 일부 가닥을 느슨하게 남겨요.",
     "loosely gathered bun; stray strands follow the accent setting"
    ],
    "top knot": [
     "정수리에서 머리를 말아 한 덩어리로 묶어요.",
     "single coiled bun at the crown"
    ],
    "low bun": [
     "목덜미 가까이에 낮게 말아 묶어요.",
     "single bun near the nape"
    ],
    "half-up": [
     "윗부분만 묶고 아래 머리는 풀어 두어요.",
     "upper section tied back, lower section loose"
    ],
    "space buns": [
     "머리 좌우에 둥근 번을 하나씩 만들어요.",
     "two rounded side buns"
    ],
    "hime cut": [
     "일자 앞머리와 턱 부근 옆머리, 긴 뒷머리의 단차예요.",
     "blunt fringe, cheek-to-jaw side locks and longer back section"
    ],
    "asymmetric cut": [
     "좌우 머리 끝 길이가 다른 컷이에요.",
     "unequal left and right cut lengths"
    ],
    "undercut": [
     "옆·뒤의 아래층을 짧게 밀고 윗머리를 남겨요.",
     "closely clipped lower sides or nape under a longer top"
    ],
    "side-shaved long hair": [
     "한쪽 옆만 짧게 밀고 나머지는 어깨 아래로 길게 남겨요.",
     "one clipped side, remaining hair below shoulders"
    ],
    "curly": [
     "머리가 굵고 느슨한 고리 형태로 말려요.",
     "broad loose curls"
    ],
    "tight curls": [
     "작은 반경의 촘촘한 컬이에요. 인종이나 피부색을 지정하지 않아요.",
     "small-radius dense curls; independent of ethnicity"
    ],
    "locs": [
     "머리카락을 여러 개의 로프 같은 가닥으로 뭉친 스타일이에요. 피부·민족과 별개예요.",
     "separate rope-like locs; independent of ethnicity and skin tone"
    ],
    "ringlet curls": [
     "세로로 이어지는 나선형 컬이에요.",
     "distinct vertical spiral ringlets"
    ],
    "finger waves": [
     "두피 가까이에서 규칙적인 S자 굴곡을 만들어요.",
     "sculpted close-to-scalp S-shaped waves"
    ],
    "feathered": [
     "끝을 가볍게 층내 바깥으로 퍼지게 해요.",
     "light layered ends fanning outward"
    ],
    "blunt cut": [
     "머리 끝이 한 줄의 뚜렷한 경계로 끝나요.",
     "hair ends cut along a clean even edge"
    ],
    "wet-look slick": [
     "머리카락이 젖은 듯 뭉쳐 윤기가 나요. 피부를 젖게 하지 않아요.",
     "sleek grouped glossy hair; no wet-skin treatment"
    ],
    "windswept": [
     "바람을 받은 듯 가닥 흐름을 한쪽으로 모아요. 길이·컷은 유지해요.",
     "directional wind-shaped strands within the chosen length"
    ],
    "buzz cut": [
     "두피 가까이 아주 짧고 고르게 민 머리예요.",
     "uniform scalp-close crop"
    ],
    "crew cut": [
     "짧은 옆머리와 조금 더 긴 짧은 윗머리예요.",
     "short clipped sides and a slightly longer short top"
    ],
    "side part": [
     "한쪽에 가르마를 두고 머리를 나눠 빗어요.",
     "hair divided along a side part"
    ],
    "fade": [
     "옆·뒤가 아래로 갈수록 점점 짧아져요.",
     "sides and nape graded progressively shorter downward"
    ],
    "man bun": [
     "뒤쪽에 한 덩어리로 말아 묶어요. 성별을 바꾸지 않아요.",
     "single rear bun; no gender change"
    ],
    "swept back": [
     "볼륨을 남긴 채 머리를 뒤로 넘겨요.",
     "hair swept backward with root lift"
    ],
    "shaggy": [
     "끝과 층이 불규칙하게 흩어지는 컷이에요.",
     "tousled uneven layers and ends"
    ],
    "mullet": [
     "앞·옆은 짧고 목덜미 쪽이 길어요.",
     "short front and sides with a longer nape"
    ],
    "afro": [
     "촘촘한 곱슬을 둥글고 크게 부풀린 모양이에요. 피부·민족과 별개예요.",
     "a full rounded afro of dense coils; independent of ethnicity and skin tone"
    ],
    "afro puffs": [
     "곱슬머리를 양쪽 위로 모아 동그란 퍼프 두 개로 묶어요.",
     "two rounded coily puffs gathered high on each side"
    ],
    "box braids": [
     "두피를 네모 칸으로 나눠 가늘게 땋은 가닥이 여러 줄 늘어져요.",
     "many slim box braids hanging loose from neat square parts"
    ],
    "cornrows": [
     "두피에 바짝 붙여 앞에서 뒤로 줄지어 땋아요.",
     "neat cornrows braided flat along the scalp from front to back"
    ],
    "fishtail braid": [
     "두 갈래를 잘게 엇갈려 엮은 땋기를 한쪽 어깨로 넘겨요.",
     "a finely woven fishtail braid swept over one shoulder"
    ],
    "beach waves": [
     "바닷바람에 말린 듯 느슨하고 자연스럽게 흐트러진 웨이브예요.",
     "loose, tousled beach waves with an undone, sun-dried texture"
    ]
   },
   "hair accent": {
    "a single antenna strand standing up": [
     "정수리에서 머리카락 한 가닥이 서요. 장비 안테나가 아니에요.",
     "one upright hair tuft, not an antenna"
    ],
    "two antenna strands standing up": [
     "정수리에서 머리카락 두 가닥이 서요. 뿔이나 장비가 아니에요.",
     "two upright hair tufts, not horns or ornaments"
    ],
    "a prominent cowlick": [
     "가마 주변에서 한 덩어리의 머리가 튀어나와요.",
     "a pronounced tuft lifted at the crown whorl"
    ],
    "loose stray strands framing the face": [
     "얼굴 양옆에 가는 잔머리를 남겨요.",
     "loose fine strands beside the face"
    ],
    "neatly kept, no stray strands": [
     "선택한 머리 윤곽 안으로 가닥을 정리해요.",
     "neatly contained strands without stray tufts"
    ]
   }
  };
  const PARAM_GROUP_HELP = {
   "base": "명시한 나이와 피부·얼굴 설정을 우선하며, 원본 종이나 장비 크기에서 사람의 외형을 강제하지 않아요.",
   "build": "의상 아래 성인 신체를 정해요. 체형이 큰 방향이고 세부값은 그 범위에서 조절해요. 보통·균형은 체형을 초기화하지 않아요.",
   "face": "얼굴 인상보다 구체적인 윤곽·크기·각도가 우선해요. 세부값은 해당 부위만 바꾸며 선택한 나이를 유지해요.",
   "hair": "스타일의 구조·고유 길이가 우선해요. 길이는 풀었을 때, 머릿결은 한 올의 굵기, 볼륨은 전체 부피를 뜻해요."
  };
  const PARAM_HELP = {
   "auto": "지정하지 않은 부분만 다른 선택과 모순되지 않게 결정해요.",
   "custom": "직접 입력한 내용은 그대로 전달돼요. 바꿀 부위·길이·윤곽을 구체적으로 적어 주세요.",
   "ethnicity": "넓은 외모 참고 범위예요. 같은 계통 안에서도 개인차를 허용하고, 얼굴 윤곽·피부톤·헤어 선택을 우선해요.",
   "measurement": "가슴 / 허리 / 골반 둘레를 cm로 입력해요. 폭이나 의상 치수가 아니며, 체형 안에서 비율 참고로 사용해요.",
   "eye": "인물 본인의 오른쪽·왼쪽 기준이에요. 왼쪽 색을 비우면 양쪽에 기본 눈 색을 사용해요.",
   "color": "피부나 조명 대신 선택한 머리 또는 홍채의 고유색에 적용해요."
  };
  const HAIR_LENGTH_LIMITS = {
   "pixie cut": [
    "픽시컷은 길이 선택과 관계없이 짧은 옆·뒤와 약간 긴 정수리를 유지해요.",
    "short pixie range: cropped sides/nape and slightly longer crown"
   ],
   "buzz cut": [
    "버즈컷은 두피 가까이 짧게 민 길이를 유지해요.",
    "scalp-close buzz-cut length"
   ],
   "crew cut": [
    "크루컷은 짧은 옆머리와 짧은 윗머리 범위를 유지해요.",
    "short crew-cut range with clipped sides and a slightly longer top"
   ],
   "bob": [
    "보브컷은 귀 아래부터 목까지의 범위로 해석해요.",
    "below-ear to neck-length bob range"
   ],
   "side-shaved long hair": [
    "한쪽을 민 긴 머리는 나머지 머리가 어깨 아래로 내려오는 구조를 유지해요.",
    "remaining unshaved section below shoulders"
   ]
  };
  const EYE_CONTOURS = {
   "large": "open rounded eyelid outline; scale follows eye size",
   "sharp": "crisp eyelid contour; corner direction follows eye tilt",
   "drooping": "soft eyelid contour; corner direction follows eye tilt",
   "upturned": "tapered eyelid contour; corner direction follows eye tilt"
  };
  const COLOR_HEX = {
   "white": "#F2F2F2",
   "platinum": "#E4E6EA",
   "silver": "#C8CCD2",
   "ash blonde": "#C9BBA0",
   "blonde": "#E3C574",
   "gold": "#D8A72B",
   "amber": "#C87E24",
   "orange": "#D97524",
   "red": "#C0392B",
   "crimson": "#8E1B2B",
   "pink": "#E08AA8",
   "purple": "#7E5AA8",
   "lavender": "#B9A6DE",
   "pale blue": "#9EC7E8",
   "blue": "#2F6FD0",
   "navy": "#1E3A6E",
   "teal": "#1F8A8A",
   "mint": "#7FD8C0",
   "green": "#2E9E5B",
   "brown": "#7A5230",
   "gray": "#8A8F98",
   "black": "#14161A"
  };
  const COLOR_KEYS = {
   "hair color": 1,
   "eye color": 1,
   "second eye color": 1
  };
  /* 체형 도식 — 어깨·가슴·허리·골반 반폭(px)과 키·굵기 배율(lib/figures.js 가 그린다) */
  const BODY_FIG = {
   "slender": [
    18,
    16,
    11,
    17,
    1,
    0.85,
    "가늘고 굴곡이 완만한 체형. 어깨와 골반 폭이 비슷하고 전체적으로 얇다."
   ],
   "athletic": [
    22,
    18,
    14,
    19,
    1,
    1,
    "어깨가 적당히 넓고 허리가 단단한 운동형. 굴곡보다 균형이 먼저 보인다."
   ],
   "curvy": [
    19,
    22,
    13,
    25,
    1,
    1,
    "가슴과 골반이 허리보다 확실히 넓은 곡선형."
   ],
   "glamorous": [
    20,
    25,
    13,
    26,
    1.02,
    1,
    "굴곡이 크고 화려한 체형. curvy보다 상하체 볼륨이 한 단계 더 크다."
   ],
   "muscular": [
    26,
    22,
    18,
    22,
    1,
    1.2,
    "근육량이 뚜렷해 어깨와 사지가 굵다. 허리도 얇지 않다."
   ],
   "heavy-built": [
    26,
    25,
    25,
    26,
    0.98,
    1.25,
    "상하체가 고르게 두껍고 묵직한 중후한 체격."
   ],
   "tall and lean": [
    19,
    16,
    12,
    17,
    1.12,
    0.85,
    "키가 크면서 폭은 좁다. slender를 세로로 늘린 형태."
   ],
   "petite": [
    17,
    17,
    12,
    18,
    0.86,
    0.95,
    "키가 작고 전체 비율이 아담하다. 폭은 평균이라 마른 인상은 아니다."
   ],
   "hourglass": [
    20,
    23,
    12,
    23,
    1,
    1,
    "가슴과 골반 폭이 같고 허리만 크게 들어간 모래시계형."
   ],
   "voluptuous": [
    20,
    27,
    15,
    28,
    1,
    1.1,
    "가슴·골반 볼륨이 가장 큰 육감형. 허리는 상대적으로만 얇다."
   ],
   "toned": [
    21,
    18,
    13,
    19,
    1,
    0.95,
    "군살 없이 잔근육이 잡힌 체형. muscular보다 가늘고 선이 곱다."
   ],
   "wiry": [
    18,
    15,
    11,
    15,
    1,
    0.8,
    "얇지만 단단한 체형. 굴곡이 거의 없고 힘줄이 도드라진다."
   ],
   "soft-figured": [
    21,
    23,
    22,
    25,
    0.98,
    1.15,
    "허리 굴곡이 적고 전체적으로 부드럽게 살집이 있다."
   ],
   "pear-shaped": [
    17,
    17,
    14,
    26,
    1,
    1.05,
    "상체는 좁고 골반·허벅지에 무게가 실린 형태."
   ],
   "inverted triangle": [
    26,
    21,
    14,
    17,
    1,
    1,
    "어깨가 가장 넓고 아래로 갈수록 좁아진다. pear의 반대."
   ],
   "stocky": [
    24,
    22,
    21,
    23,
    0.88,
    1.2,
    "키는 작고 폭은 넓은 다부진 체격."
   ],
   "statuesque": [
    22,
    21,
    14,
    22,
    1.15,
    1,
    "장신에 골격이 당당한 조각상 같은 체형."
   ],
   "broad-shouldered": [
    28,
    22,
    17,
    20,
    1.02,
    1.05,
    "어깨가 가장 넓고 아래로 갈수록 좁아진다. 상체 인상이 지배적이다."
   ],
   "burly": [
    27,
    26,
    24,
    25,
    1.05,
    1.3,
    "키도 크고 폭도 넓은 거구. heavy-built보다 한 단계 더 크다."
   ],
   "lanky": [
    19,
    17,
    14,
    17,
    1.14,
    0.8,
    "키는 크고 살은 거의 없다. 팔다리가 유난히 길어 보인다."
   ],
   "barrel-chested": [
    25,
    27,
    23,
    23,
    0.98,
    1.2,
    "흉곽이 통처럼 앞뒤로 두껍다. 어깨보다 가슴이 먼저 보인다."
   ],
   "rangy": [
    23,
    20,
    15,
    19,
    1.08,
    0.95,
    "길고 유연한 근육질. muscular보다 가늘고 움직임이 가벼워 보인다."
   ]
  };
  const HAIR_FIG = {
   "bob": [
    1,
    "straight",
    2,
    "",
    "blunt",
    "턱선 근처에서 일자로 떨어지는 단정한 길이."
   ],
   "pixie cut": [
    0,
    "straight",
    1,
    "",
    "wispy",
    "귀와 목덜미가 드러나는 아주 짧은 컷."
   ],
   "layered": [
    2,
    "wavy",
    4,
    "",
    "side",
    "층을 내 끝으로 갈수록 가벼워지는 컷."
   ],
   "ponytail": [
    3,
    "straight",
    2,
    "mid",
    "side",
    "뒤로 모아 한 갈래로 묶은 기본형."
   ],
   "twin tail": [
    3,
    "straight",
    2,
    "twin",
    "blunt",
    "좌우 높은 위치에서 두 갈래로 묶는다."
   ],
   "wolf cut": [
    2,
    "wavy",
    6,
    "",
    "wispy",
    "윗머리는 짧고 아랫머리는 길어 층감이 강하다."
   ],
   "slicked back": [
    1,
    "flat",
    0,
    "",
    "none",
    "이마를 완전히 드러내고 뒤로 붙여 넘긴 스타일."
   ],
   "wavy": [
    3,
    "wavy",
    4,
    "",
    "side",
    "전체가 완만한 S자 웨이브."
   ],
   "straight": [
    3,
    "straight",
    2,
    "",
    "blunt",
    "굴곡 없이 곧게 떨어지는 생머리."
   ],
   "side ponytail": [
    2,
    "straight",
    2,
    "sidetail",
    "side",
    "한쪽 어깨로 넘겨 묶는다."
   ],
   "high ponytail": [
    3,
    "straight",
    2,
    "high",
    "wispy",
    "정수리 가까이 높게 묶어 얼굴선이 당겨진다."
   ],
   "braid": [
    4,
    "braid",
    2,
    "mid",
    "side",
    "뒤로 한 갈래 땋아 내린다."
   ],
   "twin braids": [
    4,
    "braid",
    2,
    "twin",
    "blunt",
    "좌우로 나눠 두 갈래로 땋는다."
   ],
   "crown braid": [
    0,
    "braid",
    3,
    "crown",
    "none",
    "머리를 둘러 땋아 왕관처럼 올린다."
   ],
   "chignon": [
    0,
    "straight",
    2,
    "lowbun",
    "side",
    "목덜미에 매끈하게 말아 붙인 단정한 번."
   ],
   "messy bun": [
    0,
    "wavy",
    4,
    "midbun",
    "wispy",
    "대충 올려 묶어 잔머리가 빠져나온 번."
   ],
   "top knot": [
    0,
    "straight",
    2,
    "topbun",
    "none",
    "정수리에 높이 올려 묶은 번."
   ],
   "low bun": [
    0,
    "straight",
    2,
    "lowbun",
    "blunt",
    "목덜미 낮은 위치의 번. 시뇽보다 느슨하다."
   ],
   "half-up": [
    3,
    "straight",
    3,
    "half",
    "side",
    "윗머리만 묶고 아랫머리는 내린다."
   ],
   "space buns": [
    0,
    "straight",
    2,
    "twinbun",
    "blunt",
    "양쪽에 동그란 번을 두 개 만든다."
   ],
   "hime cut": [
    4,
    "straight",
    3,
    "",
    "hime",
    "일자 앞머리 + 얼굴 옆 사이드를 턱선에서 자른 형태."
   ],
   "asymmetric cut": [
    2,
    "asym",
    3,
    "",
    "side",
    "좌우 길이가 확연히 다른 비대칭컷."
   ],
   "undercut": [
    1,
    "straight",
    2,
    "",
    "side",
    "옆과 뒤를 짧게 밀고 윗머리만 남긴다."
   ],
   "side-shaved long hair": [
    3,
    "shave",
    3,
    "",
    "side",
    "한쪽만 밀고 나머지는 길게 남긴다."
   ],
   "curly": [
    2,
    "curly",
    6,
    "",
    "wispy",
    "굵고 탄력 있는 곱슬. 옆 볼륨이 크다."
   ],
   "tight curls": [
    1,
    "coily",
    8,
    "",
    "none",
    "잔곱슬이 둥글게 부풀어 오른 형태."
   ],
   "locs": [
    3,
    "locs",
    3,
    "",
    "none",
    "가닥이 굵게 뭉쳐 늘어지는 로크스."
   ],
   "ringlet curls": [
    3,
    "ringlet",
    4,
    "",
    "side",
    "세로로 말린 드릴 형태의 컬."
   ],
   "finger waves": [
    1,
    "fwave",
    2,
    "",
    "none",
    "머리에 붙은 얕은 물결의 레트로 웨이브."
   ],
   "feathered": [
    2,
    "wavy",
    4,
    "",
    "side",
    "끝을 가볍게 쳐서 바깥으로 흐르게 한 컷."
   ],
   "blunt cut": [
    2,
    "straight",
    2,
    "",
    "blunt",
    "끝을 층 없이 일자로 자른 컷."
   ],
   "wet-look slick": [
    2,
    "flat",
    1,
    "",
    "none",
    "젖은 듯 광이 나게 붙여 넘긴 스타일."
   ],
   "windswept": [
    2,
    "wind",
    4,
    "",
    "wispy",
    "한쪽으로 바람에 날린 듯한 흐름."
   ],
   "buzz cut": [
    0,
    "flat",
    0,
    "",
    "none",
    "두피가 비칠 만큼 짧게 민 머리."
   ],
   "crew cut": [
    0,
    "straight",
    1,
    "",
    "none",
    "윗머리만 조금 남긴 짧고 단정한 컷."
   ],
   "side part": [
    1,
    "straight",
    2,
    "",
    "side",
    "가르마를 타 한쪽으로 넘긴 단정한 컷."
   ],
   "fade": [
    0,
    "shave",
    1,
    "",
    "none",
    "옆과 뒤를 위로 갈수록 길어지게 친 그라데이션 컷."
   ],
   "man bun": [
    0,
    "straight",
    2,
    "lowbun",
    "none",
    "뒤로 모아 작게 묶어 올린 번."
   ],
   "swept back": [
    1,
    "wind",
    3,
    "",
    "none",
    "이마를 드러내고 뒤로 넘겨 볼륨을 준 스타일."
   ],
   "shaggy": [
    2,
    "wavy",
    5,
    "",
    "wispy",
    "층 없이 덥수룩하게 흐트러진 컷."
   ],
   "mullet": [
    2,
    "asym",
    2,
    "",
    "blunt",
    "앞과 옆은 짧고 뒤만 길게 남긴 컷."
   ],
   "afro": [
    2,
    "coily",
    10,
    "",
    "none",
    "둥글고 크게 부풀린 아프로."
   ],
   "afro puffs": [
    0,
    "coily",
    4,
    "twinbun",
    "none",
    "곱슬머리를 양쪽 위로 동그랗게 묶어 올린 퍼프."
   ],
   "box braids": [
    3,
    "locs",
    3,
    "",
    "none",
    "가늘게 나눠 땋은 가닥을 여러 줄 늘어뜨린다."
   ],
   "cornrows": [
    1,
    "braid",
    1,
    "",
    "none",
    "두피에 붙여 줄지어 땋아 뒤로 넘긴다."
   ],
   "fishtail braid": [
    4,
    "braid",
    2,
    "sidetail",
    "side",
    "한쪽 어깨로 넘겨 잘게 엮은 피시테일 땋기."
   ],
   "beach waves": [
    3,
    "wavy",
    5,
    "",
    "side",
    "햇볕과 바닷바람에 말린 듯 느슨하게 흐트러진 웨이브."
   ]
  };
  const IDENTITY_GROUPS = [
   "base",
   "build",
   "face",
   "hair"
  ];
  const IDENTITY_EXCLUDED = [];
  /* 얼굴 설계가 채우는 얼굴 항목 — 이 차례로 FACE 줄에 실린다 */
  const FACE_KEYS = [
   "face shape",
   "face length",
   "face width",
   "jaw & chin",
   "eye shape",
   "eye size",
   "eye tilt",
   "eye spacing",
   "eyebrows",
   "nose character",
   "lips"
  ];
  const EXPRESSION_OPTIONS = [
   [
    "",
    "AUTO — 자동"
   ],
   [
    "calm",
    "calm — 차분함"
   ],
   [
    "focused",
    "focused — 집중"
   ],
   [
    "soft_smile",
    "soft smile — 옅은 미소"
   ],
   [
    "half_smile",
    "half-smile — 은은한 미소"
   ],
   [
    "playful",
    "playful — 장난기"
   ],
   [
    "confident",
    "confident — 자신감"
   ],
   [
    "sensual",
    "sensual — 자연스러운 섹시"
   ],
   [
    "provocative",
    "provocative — 도발적이되 비노출"
   ],
   [
    "sleepy",
    "sleepy — 졸린 느낌"
   ],
   [
    "candid",
    "candid — 생활감"
   ],
   [
    "mildly_annoyed",
    "mildly annoyed — 약간 짜증"
   ],
   [
    "surprised",
    "surprised — 놀람"
   ],
   [
    "curious",
    "curious — 호기심"
   ],
   [
    "serious",
    "serious — 진지함"
   ],
   [
    "amused",
    "amused — 재미있어하는"
   ],
   [
    "bored",
    "bored — 심드렁함"
   ],
   [
    "pensive",
    "pensive — 생각에 잠긴"
   ],
   [
    "smug",
    "smug — 우쭐한"
   ],
   [
    "gentle",
    "gentle — 온화함"
   ],
   [
    "determined",
    "determined — 결의에 찬"
   ],
   [
    "exhausted",
    "exhausted — 지친"
   ],
   [
    "nostalgic",
    "nostalgic — 아련한"
   ],
   [
    "unimpressed",
    "unimpressed — 시큰둥함"
   ],
   [
    "flustered",
    "flustered — 당황한"
   ],
   [
    "proud",
    "proud — 자랑스러운"
   ],
   [
    "wistful",
    "wistful — 그리운 듯한"
   ],
   [
    "mischievous",
    "mischievous — 짓궂은"
   ],
   [
    "relieved",
    "relieved — 안도한"
   ],
   [
    "cold_smile",
    "cold smile — 차가운 미소"
   ],
   [
    "laughing",
    "laughing — 소리내어 웃는 · 눈 감김"
   ],
   [
    "laughing_open",
    "laughing, eyes open — 소리내어 웃는 · 눈 뜬 채"
   ],
   [
    "wink",
    "wink — 윙크"
   ]
  ];
  const EXPRESSION_DETAIL = {
   "calm": "relaxed brow, softly open eyes, lips closed and unstrained, no smile",
   "focused": "slightly drawn brow, narrowed steady eyes fixed on one point, mouth firmly closed",
   "soft_smile": "faint upward pull at the mouth corners, lips together, warmth reaching the lower eyelids",
   "half_smile": "one mouth corner lifted higher than the other, lips closed, gaze slightly to the side",
   "playful": "asymmetric grin with teeth just showing, one brow raised, eyes narrowed with amusement",
   "confident": "level brow, direct unhurried gaze, chin slightly raised, mouth closed and composed",
   "sensual": "heavy-lidded eyes, lips slightly parted and relaxed, brow smooth, chin a little lowered",
   "provocative": "direct challenging gaze under lowered lids, one brow raised, mouth corner tugged in a slight smirk",
   "sleepy": "heavy drooping eyelids, unfocused gaze, softened slack mouth, brow low and relaxed",
   "candid": "caught mid-motion, eyes off camera, mouth in an unposed in-between shape",
   "mildly_annoyed": "inner brows drawn together, one eye slightly narrowed, mouth pressed flat to one side",
   "surprised": "raised brows, widened eyes with visible upper white, mouth open in a small round shape",
   "curious": "one brow raised higher, head tilted, eyes wide and attentive, lips slightly parted",
   "serious": "level lowered brow, steady unblinking gaze, mouth closed in a straight line, jaw set",
   "amused": "crinkled lower eyelids, closed-lip smile pushing the cheeks up, brows relaxed",
   "bored": "lidded half-open eyes looking away, slack mouth, brows flat and unengaged",
   "pensive": "gaze angled down and away, slightly furrowed brow, lips lightly pressed or touched",
   "smug": "one mouth corner lifted, lids lowered in a knowing look, chin tipped slightly up",
   "gentle": "softly lowered brows, warm relaxed eyes, faint closed-lip smile, no tension anywhere",
   "determined": "brows pulled down and in, hard forward gaze, jaw clenched, mouth a tight line",
   "exhausted": "drooping lids and brows, dull unfocused gaze, mouth slightly open and slack, shoulders of the face fallen",
   "nostalgic": "soft distant gaze past the camera, faint wistful half-smile, brows gently raised at the inner ends",
   "unimpressed": "flat level brows, half-lidded deadpan stare, mouth in a straight unmoved line",
   "flustered": "raised inner brows, darting or averted eyes, mouth slightly open, faint blush across the cheeks and nose",
   "proud": "chin lifted, brows level, eyes bright and steady, closed-lip smile with a firm mouth",
   "wistful": "gaze softened and directed slightly upward or away, faint sad smile, inner brows raised",
   "mischievous": "narrowed sparkling eyes, one brow up, closed-lip grin pushed to one side",
   "relieved": "brows released upward and outward, eyes half closed, breath-out mouth slightly open, whole face loosened",
   "cold_smile": "mouth smiling while the eyes stay flat and unsmiling, brows level, gaze direct and unwarm",
   "laughing": "head tipped back slightly, eyes squeezed nearly shut, mouth open wide with teeth showing, cheeks raised high",
   "laughing_open": "mouth open wide in a laugh with teeth showing and cheeks raised, but the eyes stay open and engaged — lids only slightly narrowed, gaze still readable rather than squeezed shut",
   "wink": "one eye closed in a playful wink while the other stays open and bright, one mouth corner lifted in a small smile, brows relaxed"
  };
  const POSE_OPTIONS = [
   [
    "",
    "자동 — 장면에 맞게"
   ],
   [
    "standing_relaxed",
    "편하게 선 자세"
   ],
   [
    "standing_formal",
    "반듯하게 서기"
   ],
   [
    "contrapposto",
    "한쪽 다리에 무게 싣기"
   ],
   [
    "hand_on_hip",
    "허리에 손"
   ],
   [
    "arms_crossed",
    "팔짱"
   ],
   [
    "sitting",
    "의자에 앉기"
   ],
   [
    "sitting_floor",
    "바닥에 앉기"
   ],
   [
    "kneeling",
    "무릎을 댄 자세"
   ],
   [
    "leaning_wall",
    "벽에 기대기"
   ],
   [
    "leaning_furniture",
    "가구에 기대기"
   ],
   [
    "walking",
    "걷기"
   ],
   [
    "mid_stride",
    "걸음 중간"
   ],
   [
    "stretching",
    "기지개"
   ],
   [
    "bending_over",
    "상체 숙이기"
   ],
   [
    "on_tiptoe",
    "발끝 세우기"
   ],
   [
    "hands_in_hair",
    "머리 정리하기"
   ],
   [
    "finger_to_lips",
    "손가락 하나로 쉿"
   ],
   [
    "thumbs_up",
    "엄지 척"
   ],
   [
    "carrying_something",
    "물건 들기"
   ],
   [
    "mid_action",
    "동작 한가운데"
   ],
   [
    "squatting",
    "쪼그려 앉기"
   ],
   [
    "one_knee_up",
    "한쪽 무릎 세워 앉기"
   ],
   [
    "side_sitting",
    "다리를 옆으로 두고 앉기"
   ],
   [
    "cross_legged",
    "책상다리로 앉기"
   ],
   [
    "perched_seat",
    "걸터앉기"
   ],
   [
    "turning_back",
    "돌아보는 순간"
   ],
   [
    "waving",
    "가볍게 손 흔들기"
   ],
   [
    "holding_cup",
    "컵 들고 쉬기"
   ],
   [
    "reading_book",
    "책 읽기"
   ],
   [
    "offering_food",
    "간식 건네기"
   ],
   [
    "watering",
    "물 주기"
   ],
   [
    "preparing_food",
    "음식 준비하기"
   ],
   [
    "taking_photo",
    "사진 찍기"
   ],
   [
    "adjusting_bag",
    "가방끈 고쳐 메기"
   ],
   [
    "checking_map",
    "지도 펼쳐 보기"
   ],
   [
    "dance_step",
    "작은 댄스 스텝"
   ]
  ];
  const POSE_GUIDES = {
   "standing_relaxed": [
    "어깨를 풀고 두 발에 자연스럽게 무게를 나눠 서요.",
    "Stand at ease with relaxed shoulders and naturally balanced feet."
   ],
   "standing_formal": [
    "등을 펴고 안정적으로 서서 또렷한 실루엣을 보여줘요.",
    "Stand upright with a balanced stance and a composed posture."
   ],
   "contrapposto": [
    "한쪽 다리에 체중을 싣고 반대쪽 무릎을 편하게 풀어요.",
    "Rest weight on one leg with the opposite knee relaxed in natural contrapposto."
   ],
   "hand_on_hip": [
    "한 손을 허리에 두고 다른 손은 장면에 맞게 내려요.",
    "Place one hand on the hip and let the other arm rest naturally or support the scene's prop."
   ],
   "arms_crossed": [
    "가슴 앞에서 팔을 편하게 교차해요.",
    "Fold the arms comfortably across the torso with readable hands."
   ],
   "sitting": [
    "의자나 벤치에 앉아 발과 손을 자연스럽게 놓아요.",
    "Sit naturally on a chair or bench with supported feet and readable hands."
   ],
   "sitting_floor": [
    "바닥이나 매트에 앉아 두 다리를 앞으로 뻗거나 무릎을 세워 두 발이 다 보이게 놓아요.",
    "Sit on the floor or a mat with both legs in front of the hips — stretched out or knees loosely raised — two separate legs and both feet in view, heels resting on the floor."
   ],
   "kneeling": [
    "낮은 작업에 맞게 무릎을 대고, 정강이는 바닥에 나란히, 두 발은 엉덩이 뒤로 발등이 바닥에 닿게 놓아요.",
    "Kneel for a low task: both knees on the floor, shins lying flat and parallel behind them, both feet behind the hips with the tops of the feet on the floor and the soles facing up."
   ],
   "leaning_wall": [
    "벽에 어깨나 등을 가볍게 기대어 쉬어요.",
    "Lean a shoulder or the back lightly against a wall while keeping balance through the feet."
   ],
   "leaning_furniture": [
    "테이블이나 난간에 손 또는 팔꿈치를 올려요.",
    "Rest a hand or forearm on a table, counter or railing in a relaxed supported pose."
   ],
   "walking": [
    "한 발을 내디디며 팔이 자연스럽게 따라 움직여요.",
    "Walk at a comfortable pace with a natural step and arm swing."
   ],
   "mid_stride": [
    "발을 옮기는 순간을 잡아 이동감을 보여줘요.",
    "Capture a clear mid-stride step with believable weight transfer."
   ],
   "stretching": [
    "팔과 등을 천천히 펴는 편안한 동작이에요.",
    "Stretch the arms and upper back gently in a comfortable everyday motion."
   ],
   "bending_over": [
    "낮은 물건을 살피듯 허리를 가볍게 숙여요.",
    "Bend forward slightly to examine or reach a low object with a balanced stance."
   ],
   "on_tiptoe": [
    "높은 물건을 향해 발뒤꿈치를 조금 들어요.",
    "Rise slightly onto the toes to reach a higher object without changing limb proportions."
   ],
   "hands_in_hair": [
    "양손이나 한 손으로 머리 모양을 정돈해요.",
    "Use the hands to tidy the established hairstyle without changing its cut or length."
   ],
   "thumbs_up": [
    "한 손을 어깨 옆으로 올려 엄지를 곧게 세워요. 나머지 손가락은 손바닥에 말아 쥐고, 손은 얼굴을 가리지 않아요.",
    "Give a confident thumbs-up with one hand raised beside her shoulder, the thumb pointing straight up and the other fingers curled into the palm; the hand stays inside the frame and never hides her face."
   ],
   "finger_to_lips": [
    "검지 하나를 입술에 세워 장난스럽게 쉿 해요. 나머지 손가락은 부드럽게 말고, 손은 얼굴 가까이 두되 얼굴을 가리지 않아요.",
    "Raise one index finger upright against her lips in a playful 'shh' gesture, the other fingers softly curled; the hand stays close to her face without hiding it."
   ],
   "carrying_something": [
    "장면의 가방·바구니·상자를 무게에 맞게 들어요.",
    "Carry the scene's bag, basket or box with believable hand contact and weight."
   ],
   "mid_action": [
    "선택한 장면의 활동이 진행 중인 순간을 잡아요.",
    "Capture the selected activity already in progress with a readable natural gesture."
   ],
   "squatting": [
    "낮은 대상과 눈높이를 맞추며 무릎을 굽혀요.",
    "Squat comfortably to interact at a lower height with balanced feet."
   ],
   "one_knee_up": [
    "바닥에 앉아 한쪽 무릎을 세워 그 발바닥을 바닥에 대고, 다른 다리는 앞으로 눕혀 접고, 팔을 세운 무릎에 올려요.",
    "Sit on a mat with one knee raised and that foot flat on the floor, the other leg folded flat in front, and an arm resting on the raised knee; both feet in view."
   ],
   "side_sitting": [
    "엉덩이를 매트에 대고 두 무릎을 같은 쪽으로 모아 접어, 두 발을 반대쪽 엉덩이 옆에 나란히 놓아요.",
    "Side-sit on a mat: hips on the mat, both knees bent and pointing to the same side, both lower legs folded back so the two feet lie side by side next to the opposite hip; torso upright."
   ],
   "cross_legged": [
    "방석에 앉아 두 무릎을 양옆으로 벌리고 정강이를 앞에서 교차해, 두 발을 반대쪽 무릎 아래에 놓아요.",
    "Sit cross-legged on a floor cushion: knees open to either side, shins crossed in front of the hips, each foot tucked under the opposite knee with its outer edge on the cushion; relaxed shoulders and readable hands."
   ],
   "perched_seat": [
    "벤치나 낮은 턱에 가볍게 걸터앉아 발을 내려요.",
    "Perch on a low ledge or bench with the feet resting naturally below."
   ],
   "turning_back": [
    "몸의 진행 방향을 유지하며 고개와 어깨만 어깨 너머로 4분의 1까지 살짝 돌려요 — 얼굴은 3/4이나 옆얼굴.",
    "Pause mid-step and turn the head and shoulders gently back over one shoulder — a quarter turn at most, face in three-quarter or profile — without twisting the torso unnaturally."
   ],
   "waving": [
    "한 손을 어깨 높이로 들어 인사해요.",
    "Raise one hand near shoulder height in a friendly small wave."
   ],
   "holding_cup": [
    "컵을 한 손 또는 두 손으로 받쳐 들고 쉬어요.",
    "Hold a cup comfortably in one or both hands during a quiet break."
   ],
   "reading_book": [
    "책을 펼쳐 들고 페이지를 살피는 자세예요.",
    "Hold an open book with readable finger placement and look toward its pages."
   ],
   "offering_food": [
    "그릇이나 작은 간식을 대상 쪽으로 내밀어요.",
    "Offer a small treat or food bowl toward the scene's companion, keeping hands and companion separate."
   ],
   "watering": [
    "물뿌리개를 기울여 낮은 화분이나 식물에 물을 줘요.",
    "Tilt a small watering can toward plants with a clear grip and believable balance."
   ],
   "preparing_food": [
    "작업대 앞에서 반죽을 섞거나 재료를 정리해요.",
    "Work at a kitchen counter, stirring a bowl or arranging ingredients with clearly separated hands and utensils."
   ],
   "taking_photo": [
    "카메라를 안정적으로 잡고 장면 속 대상을 촬영해요.",
    "Hold a camera with both hands to photograph a subject in the scene."
   ],
   "adjusting_bag": [
    "한 손으로 어깨끈을 당겨 여행 가방을 정돈해요.",
    "Adjust a shoulder strap with one hand while supporting the travel bag naturally."
   ],
   "checking_map": [
    "두 손으로 지도를 펴고 길을 확인해요.",
    "Hold a folded-out route map in both hands while checking the surroundings."
   ],
   "dance_step": [
    "한 발을 옮기며 손과 어깨로 리듬을 표현해요.",
    "Take a small rhythmic dance step with coordinated arms and balanced feet."
   ]
  };
  const ORIENTATION_OPTIONS = [
   [
    "",
    "AUTO — 자동"
   ],
   [
    "front",
    "front — 정면"
   ],
   [
    "front_3q",
    "front three-quarter — 앞 3/4"
   ],
   [
    "side",
    "side profile — 측면"
   ],
   [
    "rear_3q",
    "rear three-quarter — 뒤 3/4"
   ],
   [
    "back",
    "back view — 뒷태"
   ],
   [
    "over_shoulder",
    "over shoulder — 뒤돌아보기"
   ],
   [
    "seated_twist",
    "seated twist — 앉은 비틀기"
   ],
   [
    "walking_away",
    "walking away — 멀어지는 방향"
   ],
   [
    "turning_midmotion",
    "turning mid-motion — 움직임 중 회전"
   ],
   [
    "low_angle",
    "low angle — 아래에서 올려다본 각도"
   ],
   [
    "high_angle",
    "high angle — 위에서 내려다본 각도"
   ],
   [
    "leaning_forward",
    "leaning forward — 앞으로 기울인 상체"
   ],
   [
    "leaning_back",
    "leaning back — 뒤로 젖힌 상체"
   ],
   [
    "crouching",
    "crouching — 쪼그린 자세"
   ],
   [
    "reclining",
    "reclining — 기대 누운 자세"
   ],
   [
    "reaching_up",
    "reaching up — 위로 손 뻗기"
   ],
   [
    "looking_down",
    "looking down — 시선을 아래로"
   ],
   [
    "looking_away",
    "looking away — 시선을 밖으로"
   ],
   [
    "back_to_camera",
    "back to camera — 완전히 등진 자세"
   ],
   [
    "profile_close",
    "close profile — 측면 근접"
   ],
   [
    "three_quarter_back",
    "three-quarter back — 뒤 3/4 강조"
   ]
  ];
  /* 등이 카메라를 보는 각도·돌아보는 자세 — 일상컷에 LOOK-BACK 줄(lib/prompt-book.js) */
  const LOOK_BACK = { orient: ['rear_3q', 'three_quarter_back', 'over_shoulder', 'back'], pose: ['turning_back'] };
  /* 폼 자세(설계표 forms.<단계>.pose)가 돌아보기면 FORM 에 LOOK-BACK 줄(formLookBack) — 그 낱말 */
  const FORM_LOOK_BACK = ['돌아보', '뒤를 보', '뒤돌아'];
  /* 몸 일부만 담는 프레이밍 — CROP 줄이 붙는다 */
  /* CROP 줄의 아래 가장자리 — 「이 크롭이 이긴다」 만으로는 넓게 나왔다. 어디서 잘리는지를 말한다 */
  const CROP_EDGE = {
    waist_up: "a waist-up shot — the bottom edge crosses her waist; hips, legs and feet are out of frame",
    chest_up: "a chest-up shot — the bottom edge crosses just below her bust; waist, hips and legs are out of frame",
    face_close: "a close-up — her face and hair fill most of the frame and the bottom edge crosses at her collarbones; nothing below the shoulders shows, and her hands and anything she holds stay below the frame unless raised to her face",
    detail: "a detail shot — only the part of her the scene names fills the frame"
  };
  const CLOSE_FRAMES = Object.keys(CROP_EDGE);
  /* 일상컷 버전2 — 추가 연출 · 장면 글에 이 말이 보이면 「손 · 소품은 칸에서 고르세요」 경고(막지는 않는다, docs/CASUAL_TREE_V2.md 2절 약속 3) */
  const CASUAL_HAND_WORDS = /\b(hold|holds|holding|hand|hands|grip|grips|cup|glass|phone|book|camera)\b|손|쥐|든다|들고|잔을/i;
  /* 가까운 컷의 노출 풀이 — 「배·다리 노출」 이 크롭 밖을 부른다(조조전 일상 1·3, 2026-10-29). 낮음은 그대로 */
  const CLOSE_AXIS_GUIDES = { skin_exposure: {
    moderate: "some exposed shoulders or arms inside the crop, with the chest covered",
    /* 가까운 컷의 「목선 노출」 이 잘리는 선을 끌어내렸다 — 클로즈업이 가슴까지(MGS 일상1 · 2, 2026-10-30). 노출은 CROP 안에서만, 컷은 움직이지 않는다 */
    bold: "more bare shoulder and collarbone inside the crop; the crop stays exactly where CROP sets it and never moves down to show more; cover the chest" } };
  const ORIENTATION_GUIDES = {
   "front": [
    "몸통·골반이 카메라를 향해요. 시선은 별도예요.",
    "torso and pelvis face the camera; gaze is independent"
   ],
   "front_3q": [
    "몸통과 골반을 함께 약 30~45도 돌린 앞쪽 시점이에요.",
    "front three-quarter body turn of about 30-45 degrees; rotate torso and pelvis together"
   ],
   "side": [
    "몸통·골반을 옆으로 약 90도 돌려요.",
    "side body profile, approximately 90 degrees to camera"
   ],
   "rear_3q": [
    "등과 한쪽 옆면이 함께 보이도록 몸통·골반을 돌려요. 고개는 어깨 너머로 4분의 1까지만 — 얼굴은 옆얼굴이나 3/4.",
    "rear three-quarter view showing back and one flank; the head turns no more than a quarter turn, face in profile or three-quarter"
   ],
   "back": [
    "등 중앙이 카메라를 향해요. 얼굴이 보이면 어깨 너머로 4분의 1까지만 — 옆얼굴.",
    "back centered toward camera; if the face shows, the head turns no more than a quarter turn over one shoulder, face in profile"
   ],
   "over_shoulder": [
    "몸은 뒤쪽을 향하고 얼굴만 어깨 너머로 4분의 1까지 돌려요 — 턱은 그 어깨 위, 얼굴은 3/4이나 옆얼굴.",
    "body turned away, head looking back over one shoulder — a quarter turn at most, face in three-quarter or profile with the chin above that shoulder"
   ],
   "seated_twist": [
    "앉은 골반을 지지하고 상체만 자연스럽게 비틀어요.",
    "seated with supported pelvis and a natural torso twist"
   ],
   "walking_away": [
    "카메라에서 멀어지는 방향으로 걷는 모습이에요.",
    "walking away from camera with a readable rearward stride"
   ],
   "turning_midmotion": [
    "몸을 돌리는 중간 동작을 포착해요. 장비도 부착 부위를 따라요.",
    "mid-turn body motion with the costume following her movement"
   ],
   "low_angle": [
    "카메라가 인물보다 낮아요. 전신·상반신 범위는 프레이밍 선택을 따라요.",
    "camera below subject looking upward; obey selected framing"
   ],
   "high_angle": [
    "카메라가 인물보다 높아요. 전신·상반신 범위는 프레이밍 선택을 따라요.",
    "camera above subject looking downward; obey selected framing"
   ],
   "leaning_forward": [
    "상체를 앞쪽으로 기울이되 발·골반으로 균형을 유지해요.",
    "torso leaning forward with supported balance"
   ],
   "leaning_back": [
    "상체를 뒤로 기울이며 지지점을 분명히 해요.",
    "torso leaning backward with clear support"
   ],
   "crouching": [
    "무릎과 골반을 굽혀 낮게 앉아요.",
    "low crouch with flexed knees and hips"
   ],
   "reclining": [
    "몸의 무게를 바닥·의자 등에 맡겨 비스듬히 누워요.",
    "reclined body supported by a surface"
   ],
   "reaching_up": [
    "팔을 위로 뻗되 어깨·몸통 연결을 자연스럽게 해요.",
    "reach upward with natural shoulder articulation"
   ],
   "looking_down": [
    "시선이 아래쪽이에요. 카메라 높이를 바꾸는 지시가 아니에요.",
    "gaze directed downward; camera height unchanged"
   ],
   "looking_away": [
    "시선이 카메라 밖을 향해요. 몸 방향을 강제하지 않아요.",
    "gaze off-camera; body orientation independent"
   ],
   "back_to_camera": [
    "몸의 후면이 카메라를 향해요. 얼굴을 억지로 노출하지 않아요.",
    "body fully facing away; no forced face visibility"
   ],
   "profile_close": [
    "측면을 강조해요. 프레이밍을 따로 고르면 그 범위를 우선해요.",
    "side profile, close only when no explicit framing is selected"
   ],
   "three_quarter_back": [
    "후면과 옆면을 함께 보여 장비의 깊이를 읽기 쉽게 해요. 고개는 4분의 1까지만 — 얼굴은 옆얼굴이나 3/4.",
    "rear three-quarter view with natural costume depth and occlusion; the head turns no more than a quarter turn, face in profile or three-quarter"
   ]
  };
  const FRAME_OPTIONS = [
   [
    "",
    "자동 — 장면에 맞게"
   ],
   [
    "environmental",
    "환경 중심 와이드"
   ],
   [
    "full_body",
    "전신"
   ],
   [
    "three_quarter",
    "무릎 위"
   ],
   [
    "waist_up",
    "허리 위"
   ],
   [
    "chest_up",
    "가슴 위"
   ],
   [
    "face_close",
    "얼굴 클로즈업"
   ],
   [
    "detail",
    "손·소품 디테일"
   ]
  ];
  const FRAME_GUIDES = {
   "environmental": [
    "인물의 전신과 주변 장소를 함께 넓게 보여줘요.",
    "Environmental long shot: show the complete woman and enough surroundings to establish the activity and location."
   ],
   "full_body": [
    "머리부터 발끝까지 인물이 빠짐없이 보여요.",
    "Full-body framing: keep the complete head, hands and feet inside the frame with restrained margins."
   ],
   "three_quarter": [
    "머리부터 무릎 부근까지 담아 동작과 표정을 함께 보여줘요.",
    "Three-quarter portrait framing from the head to just above the knees, with the scene's hand action readable."
   ],
   "waist_up": [
    "얼굴·상체·손동작을 중심으로 담아요.",
    "Waist-up framing showing the head, torso and relevant hand gesture; place essential props inside this crop."
   ],
   "chest_up": [
    "얼굴과 어깨, 작은 표정 변화에 집중해요.",
    "Chest-up framing focused on the face, shoulders and expression with a small amount of setting."
   ],
   "face_close": [
    "머리 모양과 얼굴이 중심이 되는 가까운 구도예요.",
    "Close-up of the face and hairstyle, preserving the approved facial identity and using only a subtle background."
   ],
   "detail": [
    "장면에서 쓰는 손과 도구를 가까이 보여줘요.",
    "Detail framing centered on the woman's hands and the scene's object or task, with natural anatomy and readable contact."
   ]
  };
  const LENS_OPTIONS = [
   [
    "",
    "자동 — 장면에 맞게"
   ],
   [
    "wide24",
    "광각 · 24mm 느낌"
   ],
   [
    "documentary35",
    "준광각 · 35mm 느낌"
   ],
   [
    "natural50",
    "표준 · 50mm 느낌"
   ],
   [
    "portrait85",
    "준망원 · 85mm 느낌"
   ],
   [
    "telephoto135",
    "망원 · 135mm 느낌"
   ]
  ];
  const LENS_GUIDES = {
   "wide24": [
    "24mm 광각: 주변 장소와 앞뒤 거리감이 넓게 드러나요. 숲길·도시 전투처럼 공간과 움직임을 함께 보여주기 좋아요. 가까운 손발이나 얼굴이 과장되지 않도록 억제해요.",
    "24mm-equivalent wide-angle impression with spacious environmental depth; use enough camera distance to avoid stretching the face or limbs."
   ],
   "documentary35": [
    "35mm 준광각: 인물과 주변 상황을 균형 있게 담는 생활 스냅 느낌이에요. 산책·카페·여행이나 주변 지형이 중요한 액션 장면에 어울려요.",
    "35mm-equivalent environmental perspective balancing the woman and the setting with moderate depth."
   ],
   "natural50": [
    "50mm 표준: 앞뒤 거리감을 과하게 벌리거나 압축하지 않는 무난한 표현이에요. 인물의 자세·의상·표정을 자연스럽게 보여주고 싶을 때 고르세요.",
    "50mm-equivalent natural perspective with balanced proportions and modest depth compression."
   ],
   "portrait85": [
    "85mm 준망원: 같은 프레이밍에서 배경이 조금 가까워 보이고 얼굴과 몸의 원근감이 차분해져요. 상반신·표정 중심의 컷이나 정돈된 전신 인물컷에 어울려요.",
    "85mm-equivalent short-telephoto perspective from a suitable distance, with gentle background compression."
   ],
   "telephoto135": [
    "135mm 망원: 멀리서 바라보듯 앞뒤 공간이 압축되고 배경 요소가 겹쳐 보여요. 군더더기 없는 인물 강조나 멀리서 포착한 순간에 어울려요. 배경 흐림은 필요하면 추가 지시로 정해요.",
    "135mm-equivalent telephoto perspective from farther away, with compressed background depth and unchanged anatomy."
   ]
  };
  /* 일상컷 세 축 — 장부(IMAGE_RULES)가 보는 축 */
  const LOCAL_AXES = [
   "overall_intensity",
   "skin_exposure",
   "action_level",
   "source_influence",
   "separates_preference"
  ];
  const ADVANCED_OPTIONS = {
   "overall_intensity": [
    "AUTO",
    "restrained",
    "sensual",
    "bold",
    "strong"
   ],
   "pair_gap": [
    "AUTO",
    "small",
    "medium",
    "strong",
    "extreme"
   ],
   "outfit_variety": [
    "AUTO",
    "normal",
    "high",
    "extreme"
   ],
   "scene_variety": [
    "AUTO",
    "normal",
    "high",
    "extreme"
   ],
   "pose_variety": [
    "AUTO",
    "normal",
    "high",
    "extreme"
   ],
   "camera_variety": [
    "AUTO",
    "normal",
    "high",
    "extreme"
   ],
   "skin_exposure": [
    "AUTO",
    "low",
    "moderate",
    "bold"
   ],
   "separates_preference": [
    "AUTO",
    "balanced",
    "prefer separates",
    "strongly prefer separates"
   ],
   "action_level": [
    "AUTO",
    "mostly posed",
    "balanced",
    "mostly active"
   ],
   "direct_gaze_limit": [
    "AUTO",
    "0",
    "1",
    "2"
   ],
   "smile_limit": [
    "AUTO",
    "0",
    "1",
    "2"
   ],
   "unexpected_cuts": [
    "AUTO",
    "1",
    "2",
    "3"
   ],
   "source_influence": [
    "AUTO",
    "subtle",
    "balanced",
    "strong"
   ]
  };
  const ADVANCED_LABELS = {
   "overall_intensity": [
    "Overall Intensity",
    "전체 강도"
   ],
   "pair_gap": [
    "Pair Gap",
    "약한 컷↔강한 컷 차이"
   ],
   "outfit_variety": [
    "Outfit Variety",
    "의상 다양성"
   ],
   "scene_variety": [
    "Scene Variety",
    "장면 다양성"
   ],
   "pose_variety": [
    "Pose Variety",
    "포즈 다양성"
   ],
   "camera_variety": [
    "Camera Variety",
    "카메라 다양성"
   ],
   "skin_exposure": [
    "Skin Exposure",
    "피부 노출 정도"
   ],
   "separates_preference": [
    "Separates Preference",
    "분리형 의상 선호"
   ],
   "action_level": [
    "Action Level",
    "액션 비중"
   ],
   "direct_gaze_limit": [
    "Direct Gaze Limit",
    "정면 시선 최대"
   ],
   "smile_limit": [
    "Smile Limit",
    "미소 최대"
   ],
   "unexpected_cuts": [
    "Unexpected Cuts",
    "예상 밖 컷 수"
   ],
   "source_influence": [
    "Source Influence",
    "SOURCE 영향도"
   ]
  };
  const ADV_AXIS = {
   "overall_intensity": "이 장면의 스타일링과 분위기를 얼마나 강하게 표현할지 정해요.",
   "pair_gap": "각 쌍에서 앞 컷과 뒤 컷의 강도 차이.",
   "outfit_variety": "여섯 컷의 의상이 서로 얼마나 달라야 하는지.",
   "scene_variety": "장소와 상황이 서로 얼마나 달라야 하는지.",
   "pose_variety": "자세와 몸의 방향이 서로 얼마나 달라야 하는지.",
   "camera_variety": "카메라 거리와 각도가 얼마나 달라야 하는지.",
   "skin_exposure": "가슴·골반을 제외한 부위의 노출 정도.",
   "separates_preference": "상하의가 나뉜 옷을 얼마나 선호할지. 원피스 쏠림을 막는다.",
   "action_level": "쉬는 장면부터 활발한 움직임까지 동작의 크기를 정해요.",
   "direct_gaze_limit": "카메라를 정면으로 보는 컷을 최대 몇 개까지 둘지.",
   "smile_limit": "미소 짓는 컷을 최대 몇 개까지 둘지. 표정이 하나로 수렴하는 걸 막는다.",
   "unexpected_cuts": "예상 밖 발상의 컷을 몇 개 섞을지.",
   "source_influence": "게임의 특징을 장신구와 주변 사물에 얼마나 보여줄지 정해요. 옷의 색·무늬에는 넣지 않아요(2026-10-29)."
  };
  const ADV_VAL = {
   "overall_intensity": {
    "restrained": "절제",
    "sensual": "자연스럽게 관능적",
    "bold": "과감",
    "strong": "가장 강함"
   },
   "pair_gap": {
    "small": "차이 거의 없음",
    "medium": "적당한 차이",
    "strong": "뚜렷한 차이",
    "extreme": "극단적 대비"
   },
   "outfit_variety": {
    "normal": "보통",
    "high": "많이 다르게",
    "extreme": "전부 다르게"
   },
   "scene_variety": {
    "normal": "보통",
    "high": "많이 다르게",
    "extreme": "전부 다르게"
   },
   "pose_variety": {
    "normal": "보통",
    "high": "많이 다르게",
    "extreme": "전부 다르게"
   },
   "camera_variety": {
    "normal": "보통",
    "high": "많이 다르게",
    "extreme": "전부 다르게"
   },
   "skin_exposure": {
    "low": "적게",
    "moderate": "보통",
    "bold": "많이"
   },
   "separates_preference": {
    "balanced": "균형",
    "prefer separates": "분리형 선호",
    "strongly prefer separates": "분리형 강하게 선호"
   },
   "action_level": {
    "mostly posed": "대부분 포즈",
    "balanced": "절반씩",
    "mostly active": "대부분 동작"
   },
   "direct_gaze_limit": {
    "0": "없음",
    "1": "최대 1컷",
    "2": "최대 2컷"
   },
   "smile_limit": {
    "0": "없음",
    "1": "최대 1컷",
    "2": "최대 2컷"
   },
   "unexpected_cuts": {
    "1": "1컷",
    "2": "2컷",
    "3": "3컷"
   },
   "source_influence": {
    "subtle": "은은하게",
    "balanced": "적당히",
    "strong": "강하게"
   }
  };
  const SCENE_AXIS_GUIDES = {
   "overall_intensity": {
    "restrained": [
     "의상과 태도를 차분하게 절제해요. 노출량은 별도 선택이에요.",
     "understated styling and restrained demeanor; exposure is separate"
    ],
    "sensual": [
     "부드러운 옷의 흐름과 여유 있는 몸짓으로 관능미를 표현해요.",
     "sensual fabric drape and relaxed expressive posture; no automatic extra exposure"
    ],
    "bold": [
     "대담한 의상선과 자신감 있는 태도로 강도를 높여요.",
     "bold outfit lines and confident demeanor; honor chosen coverage"
    ],
    "strong": [
     "선택한 장면 안에서 의상·태도의 존재감을 가장 강하게 해요.",
     "maximal styling presence within the scene; retain chosen exposure and anatomy"
    ]
   },
   "skin_exposure": {
    "low": [
     "목·손 정도의 제한된 노출이에요. 직접 지정한 의상이 우선해요.",
     "mostly covered clothing, limited neck/hand exposure unless outfit is explicit"
    ],
    "moderate": [
     "팔이나 종아리 등 일부 부위를 드러내요. 가슴·골반은 가려요.",
     "some exposed arms or lower legs, with chest and pelvis covered"
    ],
    "bold": [
     "어깨·등·복부·다리에서 장면에 맞는 부위를 더 드러내요. 가슴·골반은 가려요.",
     "more scene-appropriate shoulder, back, midriff or leg exposure; cover chest and pelvis"
    ]
   },
   "action_level": {
    "mostly posed": [
     "한 장 안에서 잠시 멈추거나 자세를 유지하는 순간이에요.",
     "a paused or held moment of the selected activity"
    ],
    "balanced": [
     "자세를 읽기 쉬운 가벼운 동작의 한 순간이에요. 컷 수 비율이 아니에요.",
     "a readable moment of gentle movement, not a ratio of multiple images"
    ],
    "mostly active": [
     "선택한 활동을 실제로 수행하는 중간 순간이에요. 포즈 선택과 충돌하면 포즈를 유지해요.",
     "an active mid-action moment compatible with the selected pose"
    ]
   },
   "source_influence": {
    "subtle": [
     "게임의 특징을 작은 장신구 하나로만 보여줘요. 옷은 장면의 옷 그대로예요.",
     "her game shows only as one small accessory; the outfit keeps its own colours and patterns"
    ],
    "balanced": [
     "장신구 하나와 주변 사물 하나로 게임의 특징을 보여줘요. 옷에는 넣지 않아요.",
     "her game shows as one accessory and one object in the scene; the outfit keeps its own colours and patterns"
    ],
    "strong": [
     "장신구와 주변 사물 몇 가지로 게임을 분명히 알아보게 해요. 옷의 색·무늬는 여전히 장면의 옷 그대로예요.",
     "her game is clearly recognizable through a few accessories and props in the scene, never through the outfit's colours, patterns or cut"
    ]
   },
   "separates_preference": {
    "balanced": [
     "장면에 맞춰 원피스나 상하의 조합을 선택해요. 둘을 겹치라는 뜻은 아니에요.",
     "choose either a one-piece outfit or separates to suit the scene"
    ],
    "prefer separates": [
     "옷 칸이나 장면 예시에 적힌 옷이 없으면 상의·하의를 나눈 조합을 선호해요.",
     "prefer separate top and bottom unless the chosen Outfit names a one-piece garment, which wins"
    ],
    "strongly prefer separates": [
     "옷 칸이나 장면 예시에 적힌 옷이 없으면 상의·하의 조합을 기본으로 해요.",
     "use separate top and bottom by default; a garment named in the chosen Outfit takes priority"
    ]
   }
  };
  /* 폼 초상의 연출 — 갈래·예시. pkm 의 전투 연출에서 왔고 무장 고르기는 뺐다(책은 빈손) */
  const ACTION_CATEGORIES = [
   {
    "key": "ready",
    "label": "전투 준비·대치",
    "description": "공격 전의 긴장감과 준비 자세를 보여줘요.",
    "prompt": "Stage a tense preparation or standoff with deliberate balance and a readable costume, before an exchange begins.",
    "examples": [
     {
      "key": "ready_guard",
      "label": "경계 자세",
      "description": "주변을 살피며 무게중심을 낮추고 다음 움직임을 준비해요.",
      "prompt": "Scan the surroundings from a balanced guard stance with one foot ready to move."
     },
     {
      "key": "ready_corner",
      "label": "엄폐물 뒤 상황 확인",
      "description": "엄폐물 옆에서 상체를 살짝 돌려 진로를 확인해요.",
      "prompt": "Check a route from beside low cover, keeping hands and the her costume readable."
     },
     {
      "key": "ready_charge",
      "label": "기술 준비",
      "description": "기존 장비나 타입 모티프에 맞춰 기술을 준비하는 자세예요.",
      "prompt": "Prepare an established source-derived technique with a deliberate hand position; emission depends on the power and effects selections."
     }
    ]
   },
   {
    "key": "melee",
    "label": "근접 공방",
    "description": "거리 좁히기·타격·반격처럼 가까운 거리의 움직임을 보여줘요.",
    "prompt": "Stage a close-range exchange with coherent footwork, readable hands and a clear line of action.",
    "examples": [
     {
      "key": "melee_step",
      "label": "거리 좁히기",
      "description": "짧은 스텝으로 접근하며 몸과 손의 방향을 맞춰요.",
      "prompt": "Close distance with one compact step and a coordinated torso and hand position."
     },
     {
      "key": "melee_counter",
      "label": "비껴서 반격",
      "description": "공격선을 비껴난 뒤 상체와 팔을 돌려 반격해요.",
      "prompt": "Pivot off an implied attack line into a controlled counter motion, keeping an unseen opponent outside the frame."
     },
     {
      "key": "melee_sweep",
      "label": "넓은 궤적의 일격",
      "description": "장비나 팔의 이동 궤적이 한눈에 보이는 동작이에요.",
      "prompt": "Execute a broad but anatomically coherent strike arc with an unarmed motion."
     }
    ]
   },
   {
    "key": "ranged",
    "label": "원거리 기술",
    "description": "기존 장비나 원본 타입의 기술로 먼 대상을 겨냥해요.",
    "prompt": "Stage a ranged technique using the established source-derived capability or her costume, with a readable aim and release direction.",
    "examples": [
     {
      "key": "aimed_release",
      "label": "겨냥 후 발동",
      "description": "한 방향을 향해 자세를 잡고 기술을 발동해요.",
      "prompt": "Aim an existing source-derived ability toward an off-frame target and stage a controlled release."
     },
     {
      "key": "ranged_sidestep",
      "label": "옆으로 이동하며 겨냥",
      "description": "옆걸음 중에도 시선과 기술 방향을 유지해요.",
      "prompt": "Track an off-frame target during a lateral step with a stable torso and readable aiming direction."
     },
     {
      "key": "ranged_recover",
      "label": "발동 후 자세 회복",
      "description": "기술을 쓴 뒤 몸의 균형과 손 위치를 되돌려요.",
      "prompt": "Recover balance after a ranged action, returning the hands to a controlled position."
     }
    ]
   },
   {
    "key": "evasion",
    "label": "회피·지상 기동",
    "description": "옆으로 피하거나 지형을 이용해 빠르게 이동해요.",
    "prompt": "Stage evasive ground movement with believable weight transfer, clear limb separation and a readable travel path.",
    "examples": [
     {
      "key": "evasion_side",
      "label": "측면 회피",
      "description": "몸을 옆으로 옮겨 가상의 공격선을 벗어나요.",
      "prompt": "Shift laterally away from an implied incoming attack with a planted push-off foot."
     },
     {
      "key": "evasion_cover",
      "label": "엄폐물 사이 이동",
      "description": "낮은 장애물 사이를 이동하며 다음 진로를 살펴요.",
      "prompt": "Move between low obstacles while checking the next route and keeping the existing silhouette recognizable."
     },
     {
      "key": "evasion_slide",
      "label": "낮게 미끄러져 피하기",
      "description": "무게중심을 낮춰 짧게 미끄러지고 다시 균형을 잡아요.",
      "prompt": "Perform a short low slide into a stable recovery, with clear knees, feet and hand placement."
     }
    ]
   },
   {
    "key": "aerial",
    "label": "도약·공중 기동",
    "description": "점프·공중 선회·착지 장면이에요. 비행 장비가 없으면 짧은 도약으로 표현해요.",
    "prompt": "Stage a jump or aerial maneuver appropriate to existing capability; without established flight use a brief physical leap, not sustained flight.",
    "examples": [
     {
      "key": "aerial_leap",
      "label": "장애물 넘기",
      "description": "낮은 장애물을 뛰어넘으며 팔과 다리를 자연스럽게 펴요.",
      "prompt": "Leap over a low obstacle with a plausible trajectory and clearly separated limbs."
     },
     {
      "key": "aerial_turn",
      "label": "공중 방향 전환",
      "description": "점프 중 몸을 살짝 틀거나 기존 추진 장비로 방향을 바꿔요.",
      "prompt": "Change direction during a jump, or without adding wings."
     },
     {
      "key": "aerial_landing",
      "label": "착지 순간",
      "description": "발이 닿고 무릎이 충격을 받는 순간을 보여줘요.",
      "prompt": "Land with bent knees and a stable contact point; any dust or impact effect follows the selected effect amount."
     }
    ]
   },
   {
    "key": "defense",
    "label": "방어·호위",
    "description": "막아내기·버티기·진로 보호처럼 방어 중심의 동작이에요.",
    "prompt": "Stage a defensive action with a stable center of gravity and a clear protected direction, using the selected form's existing protection.",
    "examples": [
     {
      "key": "defense_brace",
      "label": "정면에서 버티기",
      "description": "발을 넓게 디디고 기존 방어 구조로 힘을 받아내요.",
      "prompt": "Brace against an implied force through the feet and the existing protective surfaces."
     },
     {
      "key": "defense_intercept",
      "label": "공격선 가로막기",
      "description": "보호할 방향 앞으로 나서며 방어 자세를 취해요.",
      "prompt": "Step across an implied attack line to protect an off-frame route, using her costume or a guarded stance."
     },
     {
      "key": "defense_retreat",
      "label": "방어하며 물러나기",
      "description": "상체의 경계를 유지하면서 한 발씩 뒤로 물러나요.",
      "prompt": "Take a measured backward step while maintaining a coherent guard and a clear protected direction."
     }
    ]
   },
   {
    "key": "rescue",
    "label": "구조·현장 돌파",
    "description": "위험한 구역을 통과하거나 길을 확보하는 임무 장면이에요.",
    "prompt": "Stage a non-graphic rescue or hazardous-terrain maneuver with a specific practical task and readable surroundings.",
    "examples": [
     {
      "key": "rescue_reach",
      "label": "안전한 쪽으로 손 내밀기",
      "description": "안정적으로 발을 딛고 화면 밖 대상을 돕는 손짓을 해요.",
      "prompt": "Plant the feet securely and reach toward an off-frame person to guide them toward safety, without adding another visible human body."
     },
     {
      "key": "rescue_route",
      "label": "통로 확보",
      "description": "기존 능력과 장비에 맞는 작은 장애물을 옮기거나 우회해요.",
      "prompt": "Clear or bypass a manageable obstacle using only established strength to open a safe route."
     },
     {
      "key": "rescue_crossing",
      "label": "불안정한 지형 건너기",
      "description": "흔들리는 발판을 확인하며 중심을 잡고 이동해요.",
      "prompt": "Cross uneven ground cautiously, testing the next foothold with controlled weight transfer."
     }
    ]
   },
   {
    "key": "training",
    "label": "훈련·기술 시연",
    "description": "자세 연습·표적 훈련·기술 점검처럼 동작이 잘 읽히는 장면이에요.",
    "prompt": "Stage a controlled training or demonstration activity with a specific task and readable technique.",
    "examples": [
     {
      "key": "training_form",
      "label": "기본 동작 연습",
      "description": "한 동작의 발·골반·팔 배치를 또렷하게 보여줘요.",
      "prompt": "Practice one precise technique with clearly readable foot, torso and hand alignment."
     },
     {
      "key": "training_target",
      "label": "표적 훈련",
      "description": "작은 훈련용 표적을 향해 기존 능력의 방향을 맞춰요.",
      "prompt": "Align an existing capability or a physical technique toward a simple practice target appropriate to the chosen technique."
     },
     {
      "key": "training_system",
      "label": "장비 작동 점검",
      "description": "폼을 바꾸지 않고 의상의 상태를 살펴요.",
      "prompt": "Check the operation of an her costume unit in the selected costume without opening or changing the form."
     }
    ]
   },
   {
    "key": "aftermath",
    "label": "전투 직후·정비",
    "description": "동작을 마친 뒤 자세를 추스르거나 장비를 확인하는 순간이에요.",
    "prompt": "Stage the immediate aftermath of exertion, focusing on recovery, awareness or an costume check without inventing damage.",
    "examples": [
     {
      "key": "after_breath",
      "label": "호흡과 자세 정돈",
      "description": "동작이 끝난 뒤 어깨를 낮추고 균형을 회복해요.",
      "prompt": "Pause after exertion to settle the shoulders and regain a stable breathing posture."
     },
     {
      "key": "after_check",
      "label": "장비 상태 확인",
      "description": "팔이나 장착부를 살펴보며 이상 여부를 확인해요.",
      "prompt": "Inspect a costume detail on her forearm with a focused glance, preserving the established costume."
     },
     {
      "key": "after_watch",
      "label": "주변 경계 유지",
      "description": "몸의 긴장을 조금 풀되 시선은 주변을 살펴요.",
      "prompt": "Relax slightly after an exchange while keeping an alert gaze toward the surrounding area."
     }
    ]
   }
  ];
  const ACTION_POSES = [
   {
    "key": "combat_ready",
    "label": "기본 전투 자세",
    "description": "한 발을 앞에 두고 손과 시선을 다음 동작에 맞춰요.",
    "prompt": "Use a balanced combat-ready stance with one foot forward and hands prepared for the chosen action."
   },
   {
    "key": "low_guard",
    "label": "낮은 가드",
    "description": "무릎을 굽히고 몸 가까이 손을 두어 안정감을 줘요.",
    "prompt": "Lower the center of gravity with bent knees and a compact guard close to the torso."
   },
   {
    "key": "forward_lunge",
    "label": "전방 런지",
    "description": "앞발에 무게를 옮기며 한 방향으로 길게 내디뎌요.",
    "prompt": "Lunge forward with controlled weight transfer and a planted leading foot."
   },
   {
    "key": "cross_step",
    "label": "교차 스텝",
    "description": "발을 짧게 교차해 이동 방향을 바꾸는 순간이에요.",
    "prompt": "Use a brief crossing step to redirect travel with clearly separated legs and stable balance."
   },
   {
    "key": "pivot_strike",
    "label": "회전 동작",
    "description": "발을 축으로 골반과 어깨를 함께 돌려요.",
    "prompt": "Pivot through the feet, hips and shoulders in a coordinated turning action without twisting the anatomy unnaturally."
   },
   {
    "key": "aiming",
    "label": "겨냥 자세",
    "description": "손이나 기존 장비를 한 방향으로 안정적으로 향하게 해요.",
    "prompt": "Align the hands toward one clear off-frame direction in a stable aiming posture."
   },
   {
    "key": "braced_shot",
    "label": "지지하며 발동",
    "description": "발을 단단히 디디고 기술의 반동이나 힘을 받아요.",
    "prompt": "Brace through the feet and torso for the selected technique, retaining the original body proportions."
   },
   {
    "key": "side_dodge",
    "label": "옆으로 피하기",
    "description": "한쪽 발로 밀어내며 상체를 옆으로 이동해요.",
    "prompt": "Push laterally from one planted foot into a clear sidestep dodge."
   },
   {
    "key": "low_slide",
    "label": "낮은 슬라이딩",
    "description": "한쪽 다리를 펴고 몸을 낮춰 짧게 미끄러져요.",
    "prompt": "Perform a low controlled slide with one leg extended and readable foot, knee and hand placement."
   },
   {
    "key": "running_start",
    "label": "달려 나가는 순간",
    "description": "앞으로 기울며 첫 발을 힘 있게 내디뎌요.",
    "prompt": "Lean into the first driving step of a run, with a coherent push-off and arm swing."
   },
   {
    "key": "aerial_twist",
    "label": "공중 선회",
    "description": "도약 중 어깨와 골반을 조금 돌려 방향을 바꿔요.",
    "prompt": "Turn slightly in a brief airborne leap with coherent torso alignment and separated limbs."
   },
   {
    "key": "diving",
    "label": "전방 도약",
    "description": "양발로 밀어 전방으로 짧게 뛰어드는 자세예요.",
    "prompt": "Launch into a short forward leap with a plausible trajectory; do not imply sustained flight without established capability."
   },
   {
    "key": "landing",
    "label": "착지 자세",
    "description": "무릎과 발목을 굽혀 충격을 받으며 중심을 잡아요.",
    "prompt": "Land with knees and ankles absorbing the motion and a believable contact point."
   },
   {
    "key": "shielding",
    "label": "진로를 가로막는 자세",
    "description": "한쪽 팔이나 기존 방어 장비를 앞세워 통로를 지켜요.",
    "prompt": "Place the body across a protected route with a guarded arm or an existing defensive unit held forward."
   },
   {
    "key": "braced_stance",
    "label": "묵직하게 버티기",
    "description": "두 발을 넓게 딛고 허리와 어깨를 안정적으로 유지해요.",
    "prompt": "Plant both feet firmly in a grounded bracing stance, using posture rather than a larger body to convey weight."
   },
   {
    "key": "rescue_reach",
    "label": "손을 내밀어 돕기",
    "description": "안정적으로 서거나 한쪽 무릎을 대고 손을 앞으로 내밀어요.",
    "prompt": "Reach one hand forward in a stable supported rescue gesture while preserving clear fingers and limb anatomy."
   }
  ];
  const ACTION_CONTROLS = [
   {
    "key": "timing",
    "label": "동작 타이밍",
    "description": "한 동작에서 어느 순간을 잡을지 정해요. 자동이면 선택한 예시를 따라요.",
    "promptLabel": "Action timing",
    "options": [
     {
      "key": "before",
      "label": "동작 직전",
      "description": "움직이기 바로 전의 준비와 긴장감을 잡아요.",
      "prompt": "Capture the instant immediately before the chosen action begins."
     },
     {
      "key": "windup",
      "label": "힘을 모으는 순간",
      "description": "발·허리·팔에 힘이 모이는 준비 동작을 잡아요.",
      "prompt": "Capture the action's wind-up with coordinated weight loading, without anatomical enlargement."
     },
     {
      "key": "release",
      "label": "동작 전개",
      "description": "기술이나 이동이 시작되어 궤적이 읽히는 순간이에요.",
      "prompt": "Capture the selected movement or technique as it unfolds with a clear direction."
     },
     {
      "key": "impact",
      "label": "접촉·착지 순간",
      "description": "타격·방어·착지처럼 힘이 닿는 순간을 잡아요.",
      "prompt": "Capture the contact or landing beat appropriate to the activity, keeping anatomy and costume readable."
     },
     {
      "key": "followthrough",
      "label": "후속·회복 동작",
      "description": "기술을 마치고 균형을 되찾는 순간이에요.",
      "prompt": "Capture a controlled follow-through or balance recovery after the selected action."
     }
    ]
   },
   {
    "key": "power",
    "label": "기술·에너지 발현",
    "description": "책의 고유 규칙에 맞는 힘이 드러나는 단계를 정해요. 개방(명장면)을 자동으로 켜지 않아요.",
    "promptLabel": "Power manifestation",
    "options": [
     {
      "key": "none",
      "label": "발현 없음",
      "description": "새로운 속성 에너지 없이 동작과 장비만 보여줘요.",
      "prompt": "Add no newly emitted elemental energy or charging aura; preserve only the design's established sensor lights."
     },
     {
      "key": "subtle",
      "label": "약한 기운",
      "description": "기존 장치 주변에 작은 타입별 기운만 표현해요.",
      "prompt": "Show a restrained hint of the source-appropriate ability localized to its existing origin point, if effects are enabled."
     },
     {
      "key": "concentrated",
      "label": "응축·준비",
      "description": "작은 범위에 힘이 모이는 준비 상태예요.",
      "prompt": "Suggest source-appropriate power gathering in a compact area at an established functional point, without changing the costume."
     },
     {
      "key": "released",
      "label": "기술 발동",
      "description": "원본 타입의 기술이 한 방향으로 뻗는 순간이에요.",
      "prompt": "Show a source-appropriate technique directed along the action line, using an established emission point and respecting the selected effects amount."
     },
     {
      "key": "residual",
      "label": "발동 후 잔류",
      "description": "기술을 마친 뒤 남은 작은 기운을 표현해요.",
      "prompt": "Show only a fading source-appropriate trace after the technique, if effects are enabled; do not tear or change the costume."
     }
    ]
   },
   {
    "key": "effects",
    "label": "효과량",
    "description": "섬광·잔상·먼지 같은 부가 효과의 양을 정해요. 없음이면 기술 선택과 관계없이 추가 효과를 억제해요.",
    "promptLabel": "Added effects",
    "options": [
     {
      "key": "none",
      "label": "없음",
      "description": "섬광·잔상·먼지 없이 자세와 구조가 또렷하게 보여요.",
      "prompt": "No added VFX: omit attack glows, auras, trails, motion blur, impact flashes, dust and debris; use the pose to communicate the action."
     },
     {
      "key": "minimal",
      "label": "적게",
      "description": "접촉점이나 기술 발생점에만 작은 효과를 넣어요.",
      "prompt": "Use minimal localized effects at contact or emission points, with the face, hands and costume edges unobscured."
     },
     {
      "key": "balanced",
      "label": "보통",
      "description": "동작의 방향이 보이되 인물과 장비를 가리지 않아요.",
      "prompt": "Use moderate effects to clarify the action direction while keeping the character and defining costume unobscured."
     },
     {
      "key": "dramatic",
      "label": "강하게",
      "description": "선택한 동작 주변의 효과를 강조하되 얼굴과 주요 구조는 남겨요.",
      "prompt": "Use strong but controlled source-appropriate action effects around the movement, preserving clear face, hands, body contours and defining costume."
     }
    ]
   },
   {
    "key": "speed",
    "label": "속도감",
    "description": "정지된 힘부터 순간 가속까지 움직임의 인상을 정해요. 체형과 카메라 거리는 유지해요.",
    "promptLabel": "Motion impression",
    "options": [
     {
      "key": "still",
      "label": "순간 정지",
      "description": "빠른 동작도 멈춘 프레임처럼 선명하게 보여요.",
      "prompt": "Freeze a readable instant with crisp contours and no speed blur, even if the underlying action is fast."
     },
     {
      "key": "slow",
      "label": "느리고 묵직하게",
      "description": "천천히 힘을 싣는 자세와 안정적인 접지감을 강조해요.",
      "prompt": "Convey slow deliberate power through weight transfer and grounded posture, not a thicker body or a larger costume."
     },
     {
      "key": "fast",
      "label": "빠르고 경쾌하게",
      "description": "짧은 스텝과 분명한 이동 방향으로 속도를 보여줘요.",
      "prompt": "Convey brisk movement through coordinated pose and a clear travel direction; any trails follow the effects selection."
     },
     {
      "key": "burst",
      "label": "순간 가속",
      "description": "밀어내는 첫 동작과 강한 방향성을 강조해요.",
      "prompt": "Convey a sudden acceleration through a strong push-off and compact action line, without adding boosters or changing the selected form."
     }
    ]
   },
   {
    "key": "environment",
    "label": "전장·장소",
    "description": "액션이 벌어질 기본 환경을 고르고, 장소·상황 입력으로 날씨와 시간을 덧붙일 수 있어요.",
    "promptLabel": "Action environment",
    "options": [
     {
      "key": "training_ground",
      "label": "훈련장",
      "description": "낮은 장애물과 훈련용 표적이 있는 공간이에요.",
      "prompt": "Set the action in a clear training area with restrained practice obstacles appropriate to the chosen activity."
     },
     {
      "key": "city",
      "label": "도시 거리",
      "description": "도로와 건물 사이의 진로를 활용해요.",
      "prompt": "Set the action on a readable city street with clear movement space and restrained background detail."
     },
     {
      "key": "forest",
      "label": "숲·초목 지대",
      "description": "나무와 낮은 식물 사이에서 이동과 교전을 표현해요.",
      "prompt": "Set the action in woodland with spaced trunks, low plants and a readable route around the woman."
     },
     {
      "key": "rocky",
      "label": "암석·협곡",
      "description": "바위와 단단한 지면으로 접지감과 높낮이를 보여줘요.",
      "prompt": "Set the action on rocky terrain with stable ledges and a clear ground plane."
     },
     {
      "key": "coast",
      "label": "물가·해안",
      "description": "물과 젖은 지면을 활용하되 동작이 잘 보이게 해요.",
      "prompt": "Set the action at a shoreline or shallow waterside area with a clear footing and restrained reflections."
     },
     {
      "key": "ruins",
      "label": "유적·폐허",
      "description": "기둥과 낮은 잔해로 엄폐와 통로를 만들어요.",
      "prompt": "Set the action among old stone ruins with low obstacles and a readable passage, without forcing explosions or debris clouds."
     },
     {
      "key": "grassland",
      "label": "초원·평원",
      "description": "넓은 지면에서 동작과 실루엣을 또렷하게 보여줘요.",
      "prompt": "Set the action on an open grassy plain with a clear horizon and enough contextual detail for depth."
     },
     {
      "key": "indoor",
      "label": "실내 시설",
      "description": "단단한 바닥과 설비가 있는 실내에서 동작을 보여줘요.",
      "prompt": "Set the action in a spacious indoor facility with functional structures and a clear movement path."
     }
    ]
   }
  ];

  root.AtelierSpec = { GAME_LINES, SECTIONS, ERA_PERIOD, ASPECT_FRAME, AGE_DEFAULT, AGE_LINES, AGE_KEEP, FORM_EXPOSURE, GARMENT_LAYER, FORM_EXPOSURE_KEYS, FORM_EXPOSURE_DEFAULT, STAGE_EN, VOCAB_EN, FACE_PARAM, SIL_PARAM, PARAM_DEFS, PARAM_GUIDES, PARAM_GROUP_HELP, PARAM_HELP, HAIR_LENGTH_LIMITS, EYE_CONTOURS, COLOR_HEX, COLOR_KEYS, BODY_FIG, HAIR_FIG, IDENTITY_GROUPS, IDENTITY_EXCLUDED, FACE_KEYS, EXPRESSION_OPTIONS, EXPRESSION_DETAIL, POSE_OPTIONS, POSE_GUIDES, ORIENTATION_OPTIONS, ORIENTATION_GUIDES, LOOK_BACK, FORM_LOOK_BACK, CLOSE_FRAMES, CASUAL_HAND_WORDS, CROP_EDGE, CLOSE_AXIS_GUIDES, FRAME_OPTIONS, FRAME_GUIDES, LENS_OPTIONS, LENS_GUIDES, LOCAL_AXES, ADVANCED_OPTIONS, ADVANCED_LABELS, ADV_AXIS, ADV_VAL, SCENE_AXIS_GUIDES, ACTION_CATEGORIES, ACTION_POSES, ACTION_CONTROLS };
})(window);

/* ── core:v15 begin 2c89a10907a6 — style-atelier core/v15/vocab.json 에서 core/sync.cjs 가 옮긴 것. 손으로 고치지 않는다 ── */
(function (S) {
  if (!S) return;
  var C = {"FACE_DESIGN":{"age":{"nineteen":"AGE: nineteen years old adult — a fresh, youthful adult face; no facial lines.","baby_faced":"AGE: a baby-faced adult woman in her twenties — a fresh, youthful face that looks younger than her years, softly rounded cheeks and bright eyes; clearly a grown woman; no facial lines.","early_20s":"AGE: about twenty — a youthful face; no facial lines.","mid_20s":"AGE: mid-twenties — a young-adult face; no facial lines.","late_20s":"AGE: late twenties — a clear adult face; no wrinkles, folds or under-eye bags.","early_30s":"AGE: early thirties — a poised, graceful face; at most faint lines, no deep folds or under-eye bags.","late_30s":"AGE: late thirties — a glamorous, alluring mature beauty in her prime: confident, sensual poise, a knowing gaze and a ripe, womanly figure; smooth, radiant skin with at most the faintest lines at the eye corners; never old, tired, gaunt or matronly."},"impression":{"elegant":"an elegant, refined presence","cool":"a cool, aloof beauty","sharp":"a sharp, striking, intense look","mature":"a mature, poised woman","soft":"a soft, gentle warmth","glamorous":"a glamorous, sultry allure","rugged":"a rugged, tough, outdoorsy look","stoic":"a stoic, unreadable reserve","boyish":"a boyish, mischievous tomboy energy","regal":"a regal, imperious haughtiness","cute":"a cute, bright-eyed sweetness","cheerful":"a cheerful, sunny openness","languid":"a languid, sleepy-eyed ease","fierce":"a fierce, wild ferocity","melancholic":"a quiet melancholy","androgynous":"a striking androgynous handsomeness","innocent":"a clear, innocent purity","seductive":"a seductive, smouldering allure — a slow, inviting gaze","provocative":"a provocative, teasing boldness — a challenging, half-lidded stare and a knowing closed-lip smile","decadent":"a decadent, world-weary glamour — a cool, unhurried gaze with eyes fully open and a jaded, careless poise","femme_fatale":"a dangerous femme-fatale poise — cool, calculating eyes behind a faint smile","coquettish":"a coquettish, flirtatious charm — a sidelong glance and a playful pout","haughty":"a haughty, untouchable pride — a cool, superior gaze and a proud, straight-backed poise","mischievous":"a mischievous, sly-fox playfulness — narrowed, amused eyes","dreamy":"a dreamy, faraway gaze — soft unfocused eyes, lost in thought","mysterious":"an enigmatic, mysterious aura — an unreadable, veiled gaze","confident":"a bold, self-assured confidence — a direct, steady gaze","icy":"an icy, cold beauty — piercing, emotionless eyes","shy":"a shy, bashful sweetness — a lowered gaze and a faint blush","sassy":"a sassy, spirited attitude — a raised brow and a sharp little smile","wistful":"a wistful, longing tenderness — soft, misty eyes"},"skin_tone":{"porcelain":"porcelain-pale skin","fair":"fair skin","warm_beige":"warm beige skin","olive":"olive skin","golden_tan":"light warm-beige skin with a golden undertone","bronze":"bronze-brown skin","deep_brown":"deep brown skin","honey_tan":"light honey-beige skin"},"eye_size":{"small":"smaller eyes","medium":"","large":"large eyes"},"eye_tilt":{"up":"outer eye corners lifted","level":"level outer eye corners","down":"outer eye corners turned down"},"cheeks":{"high":"high, prominent cheekbones","full":"soft, full cheeks","lean":"lean cheeks with a slight hollow beneath the cheekbones"},"eye_spacing":{"close":"close-set eyes","wide":"wide-set eyes"},"eye_detail":{"aegyo_sal":"a soft, plump aegyo-sal fold under the eyes","long_lashes":"long, thick lashes","heavy_lids":"heavy upper lids"},"mark":{"freckles":"a dusting of freckles across nose and cheeks","mole_eye":"a small beauty mark under one eye","mole_lip":"a small beauty mark beside the lips","winged_liner":"sharp winged eyeliner","smoky":"smoky dark eye makeup","red_lip":"a soft rose-red tint on the lips","dark_lip":"dark berry lipstick","gloss":"glossy nude lips","blush":"rosy flushed cheeks","bare":"a bare, makeup-free face","scar":"a thin faint scar through one eyebrow","sun_kissed":"a sun-kissed flush across the nose and cheeks","mole_cheek":"two tiny moles on one cheekbone"},"bangs":{"none":"no bangs, forehead bare","straight":"blunt straight bangs","side_swept":"side-swept bangs","curtain":"curtain bangs","one_eye":"long bangs falling over one eye","parted":"center-parted bangs framing the face","choppy":"choppy uneven bangs","wispy":"wispy see-through bangs","baby":"short baby bangs","side_locks":"no bangs, long face-framing side locks","asymmetric":"asymmetric bangs","swept_back":"hair swept back off the forehead"},"parting":{"center":"a centre parting","off_center":"a slightly off-centre parting","deep_side":"a deep side parting","none":"no visible parting"},"hair_length":{"chin":"chin-length","shoulder":"shoulder-length","mid_back":"falling to mid-back","waist":"falling to the waist"},"param":{"impression":"facial character","skin_tone":"skin tone","eye_size":"eye size","eye_tilt":"eye tilt","bangs":"bangs","age":"apparent age","cheeks":"cheeks","eye_spacing":"eye spacing","eye_detail":"eye detail","parting":"parting","hair_length":"hair length"}},"EXPRESSION_DETAIL":{"calm":"a relaxed, unforced face, lips gently closed","focused":"attentive, steady eyes, mouth closed","soft_smile":"a faint soft smile, relaxed eyes","half_smile":"a slight smile, lips closed, eyes open","playful":"a light teasing smile, bright eyes","confident":"a composed, self-assured look","sensual":"softly lidded eyes, lips relaxed","provocative":"a cool, knowing look","sleepy":"softly drowsy eyes, relaxed mouth","candid":"a natural, unposed in-between expression","mildly_annoyed":"a faint pout, brows slightly drawn","surprised":"lightly raised brows, lips slightly parted","curious":"one brow slightly raised, attentive eyes","serious":"a level, steady look, mouth closed","amused":"a small closed-lip smile that reaches the eyes","bored":"an idle, unbothered look","pensive":"a quiet, thoughtful look, lips lightly closed","smug":"a faint knowing smile","gentle":"a warm, gentle look with a faint smile","determined":"a firm, resolute look with calm, steady eyes","exhausted":"tired but soft eyes, a relaxed face","nostalgic":"a soft faraway look with a faint wistful smile","unimpressed":"a cool, unimpressed look","flustered":"a slightly flustered look with a light blush","proud":"a proud, poised look with a faint closed-lip smile","wistful":"a faint wistful smile, soft eyes","mischievous":"a small sly smile, bright eyes","relieved":"a relaxed, relieved look","cold_smile":"a faint cool smile, calm composed eyes","laughing":"a natural laugh, eyes crinkled, mouth open in a smile","laughing_open":"a bright open laugh, eyes open and engaged","wink":"a playful wink with a small smile"},"VOCAB_EN":{"body":{"petite":"petite, small-framed","slender":"slender","lanky":"lean and long-legged, with a natural neck length","athletic":"athletic","curvy":"curvy","tall_statuesque":"statuesque, long-legged, with a natural neck length","broad_strong":"broad-shouldered and strong","hourglass":"hourglass-figured — full bust and hips, distinctly narrow-waisted","voluptuous":"voluptuous, generously curved at bust, hips and thighs","busty_slender":"slender-limbed yet full-busted with rounded hips and a narrow waist","curvy_athletic":"toned athletic-curvy, full-busted with rounded hips","tall_curvy":"tall and statuesque with long legs and a full, curvaceous figure — full bust and hips, narrow waist","strong_curvy":"strong and broad-shouldered with firm muscle, yet full-busted with wide rounded hips and a defined waist","petite_curvy":"petite and compact yet curvaceous — full bust and rounded hips on a small frame","pear_curvy":"pear-shaped and curvaceous — slimmer shoulders over a narrow waist, full rounded hips and thick thighs, a full bust","willowy_curvy":"willowy and long-limbed with soft curves — a full bust, rounded hips and a slender waist","lean_toned":"lean and toned — a slim, firm waist with softly defined vertical abs and lightly sculpted arms and shoulders, a full bust","petite_voluptuous":"petite and short in stature yet voluptuous — a very full, heavy bust, a narrow waist and generously rounded hips on a small, compact frame, with realistic thighs and legs","athletic_hourglass":"athletic hourglass — toned shoulders and arms, a full bust, a sharply narrow waist and strong, rounded hips","soft_plush":"softly plush and curvy — a full bust, a soft, gently rounded tummy, wide soft hips and full thighs","long_legged_curvy":"long-legged and curvy — a compact torso over very long legs, a full bust and rounded hips","muscular_curvy":"muscular and curvy — visibly muscled shoulders, arms and thighs with defined abs, a full bust and wide hips","wasp_waist":"wasp-waisted — a full bust, an extremely narrow waist and dramatically wide, rounded hips and thighs","top_heavy_slim":"slim and top-heavy — a very full, heavy bust and broad chest over slim hips and slender legs"},"hair":{"short_crop":"short cropped hair","bob":"a bob","ponytail":"a long ponytail","long_straight":"long straight hair","long_wavy":"long wavy hair","updo_bun":"an updo bun","braids":"long braids","voluminous":"voluminous hair","twin_tails":"twin tails","side_swept":"long side-swept hair","pixie_cut":"a short tousled pixie cut","wolf_cut":"a shaggy layered wolf cut","hime_cut":"a hime cut — long straight hair with blunt cheek-length sidelocks","long_curly":"long spiral curls","half_up":"long hair worn half-up, half-down","side_braid":"a single thick braid over one shoulder","finger_waves":"glossy chin-length finger waves","asymmetric_bob":"an asymmetric bob, longer on one side","undercut_sweep":"long hair swept to one side over a shaved undercut","slicked_back":"sleek slicked-back hair","mermaid_waves":"very long loose mermaid waves to the waist","flipped_shoulder":"shoulder-length hair with outward-flipped ends","low_ponytail":"a low ponytail tied at the nape","shag_layers":"a layered shag with face-framing pieces","side_ponytail":"a side ponytail over one shoulder","braided_crown":"a braided crown with the rest flowing long","pixie":"a pixie cut","double_buns":"twin buns high on the head","chignon":"an elegant low chignon","long_layered":"long layered hair","lob":"a shoulder-length lob","messy_bun":"a loose messy bun with fallen strands","high_ponytail":"a high, swinging ponytail tied at the crown","braided_pigtails":"two long braided pigtails","french_braid":"a single French braid running down the back","bubble_ponytail":"a long bubble ponytail tied off into rounded sections","bun_tails":"two buns high on the head with long tails falling from them","butterfly_layers":"long butterfly-layered hair with feathered face-framing layers","blunt_long":"long blunt-cut straight hair with a sharp, even hemline","crimped_waves":"long crimped hair in tight zigzag waves","bob_tails":"a chin-length bob with two long, thin locks falling in front of the shoulders","wavy_bob":"a tousled, wavy bob","half_up_buns":"long hair worn down with two small half-up buns","side_shaved_braid":"long hair with one side shaved and a tight braid running along the shaved edge"},"hair_color":{"antique_gold":"antique-gold hair","ash_gray":"ash-gray hair","bright_red":"bright red hair","bronze":"warm bronze hair","crimson":"crimson-red hair","cyan":"bright cyan hair","flame_orange":"flame-orange hair","golden_blonde":"golden blonde hair","grass_green":"grass-green hair","lemon_yellow":"lemon-yellow hair","navy":"deep navy-blue hair","ocean_blue":"ocean-blue hair","royal_blue":"royal-blue hair","royal_purple":"royal-purple hair","silver_white":"silver-white hair","sunset_pink":"sunset-pink hair","teal":"teal hair","violet":"violet hair","wine_red":"deep wine-red hair","iron_grey":"iron-grey hair with a brushed-steel sheen","tempered_steel":"brushed-steel silver hair with a tempered-blue sheen","rust_orange":"rust-orange hair","soot_black":"soot-black hair with a graphite sheen","violet_white":"pale violet-white hair that dissolves into light at the ends","rain_blue":"clear rain-blue hair","pale_aqua":"pale aqua hair","cream":"cream-blonde hair","rose_gold":"rose-gold hair","salt_white":"salt-white hair","mirror_steel":"mirror-polished steel-silver hair with a cold blue glint","dark_iron":"dark wrought-iron grey hair","cast_iron_black":"cast-iron black hair with a dull sheen","rust_brown":"rust-streaked dark brown-black hair","old_brass":"tarnished old-brass brown hair","verdigris":"sea-weathered verdigris-teal hair streaked with rust","brass_gold":"polished brass-gold hair","pole_tipped":"silver-grey hair dipped red on one side and blue on the other","deep_blood":"deep translucent blood-red hair","glass_clear":"clear glass-blue hair with bright highlights","stone_grey":"mossy stone-grey hair","rain_grey":"rain-grey hair with a wet sheen","pastel_sky":"pale pastel sky-blue hair","ice_white":"frost-white hair with pale blue tips","white_gold":"white-gold hair that glows at the edges","plasma_blue":"white-blue plasma-bright hair","copper":"polished copper-red hair","prism_white":"diamond-white hair with prism-rainbow glints","cedar":"cedar-brown hair","terracotta":"glazed terracotta-brown hair","bright_gold":"bright cast-gold hair","helium_peach":"pale peach-pink hair glowing softly like a gas-discharge tube","wafer_iridescent":"blue-grey hair with a rainbow silicon-wafer sheen","basalt_sulfur":"volcanic basalt-black hair tipped with crystalline sulfur-yellow","chlorine_green":"pale yellow-green hair with a misty translucency","pearl_white":"lustrous pearl-white hair with a pink-and-silver nacre sheen","moon_silver":"liquid mirror-silver hair reflecting cold blue moonlight","uranium_green":"hair glowing the eerie green of uranium glass","lead_silver":"dark lead-grey hair with a soft silver sheen","jet_black":"glossy jet-black hair","blue_black":"blue-black hair with a cold indigo sheen","ink_blue":"deep ink-blue hair","ink_green":"ink-black hair with a deep green sheen","jade_green":"pale jade-green hair","chestnut":"warm chestnut-brown hair","dark_brown":"dark brown hair","dark_auburn":"dark auburn hair with red highlights","plum_black":"plum-black hair with a violet sheen","platinum_blonde":"platinum-blonde hair","strawberry_blonde":"strawberry-blonde hair","honey_brown":"honey-brown hair","caramel":"caramel-brown hair","burgundy":"deep burgundy hair","cherry_pink":"cherry-blossom pink hair","magenta":"vivid magenta hair","lavender":"soft lavender hair","smoky_lilac":"smoky lilac-gray hair","indigo":"deep indigo hair","sky_blue":"pale sky-blue hair","mint":"pale mint-green hair","emerald_green":"deep emerald-green hair","ombre_crimson":"black hair fading to crimson at the tips","ombre_azure":"silver hair fading to azure at the tips"},"eye_color":{"amber":"amber eyes","azure":"azure-blue eyes","coral":"coral-orange eyes","crimson":"crimson eyes","ember":"ember-orange eyes","emerald":"emerald-green eyes","forest_green":"forest-green eyes","gold":"gold eyes","ice_blue":"ice-blue eyes","leaf_green":"leaf-green eyes","navy":"navy-blue eyes","sky_blue":"sky-blue eyes","steel_blue":"steel-blue eyes","teal":"teal eyes","violet":"pale violet eyes","graphite_grey":"graphite-grey eyes","rust_amber":"rust-amber eyes","sodium_yellow":"sodium-yellow eyes","hazel":"hazel eyes — green-brown, not yellow","storm_grey":"storm-grey eyes","silver_grey":"pale silver-grey eyes","honey":"honey-gold eyes","rose":"rose-pink eyes","lilac":"pale lilac eyes","mint":"pale mint-green eyes","chartreuse":"yellow-green chartreuse eyes","blue_flame":"eerie blue-flame eyes","cherenkov_blue":"luminous Cherenkov-blue eyes","peach":"pale peach-pink eyes","dark_brown":"dark brown eyes, not amber or gold","magenta":"magenta eyes","aqua":"clear aqua eyes","jade":"jade-green eyes","sapphire":"sapphire-blue eyes","indigo":"deep indigo-blue eyes","silver":"silver-grey eyes","obsidian":"near-black obsidian eyes","chestnut_brown":"warm chestnut-brown eyes, not amber or gold","black_brown":"deep black-brown eyes","soft_brown":"soft medium-brown eyes, not amber or gold","grey_brown":"taupe grey-brown eyes"},"face_shape":{"oval":"smooth oval face with a gently tapered chin","round":"round, soft face with full cheeks and a small rounded chin","heart":"heart-shaped face — a wider brow and cheekbones tapering to a small pointed chin","long":"gently long oval face with a slender jaw","square_soft":"face with a defined, gently squared jawline and a firm chin, not wide from the front","diamond":"diamond-shaped face with high, sculpted cheekbones and a narrow pointed chin","v_line":"sharp V-line face with a slim, pointed chin","inverted_triangle":"face with high cheekbones narrowing sharply to a small chin","angular":"angular face with defined cheekbones, a clean jaw angle and slight hollows under the cheekbones","baby_face":"youthful round face with full baby cheeks and a short chin"},"eyes":{"almond_wide":"long almond-shaped eyes","round_large":"round, open eyes","narrow_upturned":"narrow eyes whose outer corners lift upward","droopy_soft":"soft, gently downturned eyes","deep_set":"deep-set eyes under a defined brow bone","monolid_long":"long monolid eyes with no visible eyelid crease, fully open with the whole iris visible, not squinting","phoenix":"long phoenix eyes with sharply lifted outer corners, fully open with the iris clearly visible, not squinting","hooded":"hooded eyes with heavy upper lids","cat":"cat eyes with a clear upward flick at the outer corners","peach_blossom":"peach-blossom eyes with a soft, curved lower lid","fox":"fox eyes — long, slanting upward at the outer corners, fully open with the iris clearly visible, not squinting","doe":"large, round doe eyes with a soft lower lid","sleepy":"sleepy, half-lidded eyes","double_lid":"bright eyes with a pronounced double-eyelid crease"},"brows":{"straight_thick":"thick, straight brows","arched_thin":"thin, high-arched brows","soft_round":"soft rounded brows","angled_sharp":"sharply angled brows with a high peak","low_heavy":"full, heavy brows set low over the eyes","feathered":"soft feathered brows","straight_thin":"thin straight brows","high_arched":"gracefully arched brows","straight_short":"short, straight brows","thick_arched":"thick, boldly arched brows","faint":"faint, pale brows"},"nose":{"small_button":"a small button nose with a rounded tip","straight_narrow":"a straight, narrow nose with a high slim bridge","aquiline":"an aquiline nose with a visibly curved bridge","broad_soft":"a nose with a soft, rounded tip and natural width","upturned":"a small nose with an upturned tip","high_bridge":"a slim nose with a high, refined bridge","petite_straight":"petite straight nose","snub":"a short snub nose","pointed_tip":"a slim nose with a delicately pointed tip"},"lips":{"full_wide":"full lips","thin_long":"thin, long lips","small_bow":"small bow-shaped lips with a defined cupid's bow","heart_full":"full, plush heart-shaped lips","wide_smile":"a generous mouth whose corners lift easily","plush_pout":"soft, full lips","thin_bow":"thin lips with a defined cupid's bow","soft_medium":"soft medium lips","m_lip":"an M-shaped upper lip with a sharp cupid's bow over a fuller lower lip","downturned":"lips with softly downturned corners","cat_mouth":"a cat-like mouth with upturned corners"}},"FRAME":{"s1":"1. STYLE","s2":"2. CHARACTER","s3":"3. {costume} — {genre}","s4":"4. SCENE","s5":"5. CONSTRAINTS","anatomy":"Anatomy: one head, two arms and two legs, each joined at its natural joint; natural hands with five fingers.","avoid":"Avoid: {list}."}};
  Object.keys(C).forEach(function (t) { if (t === "FRAME") { S.CORE_FRAME = C[t]; return; } if (!S[t]) return; Object.keys(C[t]).forEach(function (g) {
    if (!(g in S[t])) return;
    if (C[t][g] && typeof C[t][g] === "object") { if (!S[t][g] || typeof S[t][g] !== "object") return; Object.keys(C[t][g]).forEach(function (k) { if (k in S[t][g]) S[t][g][k] = C[t][g][k]; }); }
    else S[t][g] = C[t][g];
  }); });
  S.CORE_VERSION = "v15";
})((typeof window !== "undefined" ? window : globalThis).AtelierSpec);
/* ── core:v15 end ── */

