# Mind Wars | حرب العقول

**▶ Play now / العب الآن: https://m220-usama.github.io/mind-wars/**

(On a phone: Chrome menu > Install app, or Safari Share > Add to Home Screen.)

<p>
<img src="docs/screenshots/menu.jpg" width="23%" alt="Menu">
<img src="docs/screenshots/claim.jpg" width="23%" alt="Claim regions">
<img src="docs/screenshots/war.jpg" width="23%" alt="War round">
<img src="docs/screenshots/english.jpg" width="23%" alt="English UI">
</p>

## العربية

لعبة استراتيجية معلومات عامة شبيهة بـ "سيف المعرفة": بتجاوب على أسئلة عشان تستولي على مناطق من خريطة العالم وتهزم خصومك.

- 24 منطقة على 7 قارات
- العب ضد 1 إلى 3 كمبيوتر (سهل / متوسط / صعب)
- 103 سؤال لكل لغة، 6 تصنيفات
- واجهة عربي أو إنجليزي
- بتتثبت كتطبيق وبتشتغل بدون إنترنت
- اللعب أونلاين مع ناس: قريبا

### القواعد
1. اختار عاصمتك على الخريطة (بحياتين).
2. مرحلة الاستيلاء: جاوب صح تاخد منطقة فاضية جنب أرضك.
3. مرحلة الحرب (12 جولة): هاجم منطقة مجاورة. تضرب لو جاوبت صح والمدافع جاوب غلط. المنطقة بتقع لما حياتها تخلص.
4. امتلاك كل مناطق قارة (فيها منطقتين أو أكتر) يدي +2 نقطة.
5. صاحب أكتر نقاط يكسب.

الأسئلة اتكتبت بمساعدة الذكاء الاصطناعي وتحتاج مراجعة معلومات.

## English

A Saif Al-Ma3rifa style general-knowledge strategy game. Answer questions to conquer regions on a world map and beat your opponents.

- 24 regions across 7 continents
- Play against 1 to 3 computer players (easy / medium / hard)
- 103 questions per language, 6 categories
- Arabic or English interface
- Installable PWA, works offline
- Online play vs people: planned

### Rules
1. Pick your capital on the map (2 lives).
2. Claim phase: answer right to claim a free region next to your land.
3. War phase (12 rounds): attack a neighbouring region. You hit if you answer right and the defender answers wrong. A region falls at 0 lives.
4. Owning every region of a continent with 2+ regions gives +2 points.
5. Most points wins.

Questions were written by an AI assistant: fact-check before publishing.

## Run locally
```
cd src
python3 -m http.server 8000
```
Open http://localhost:8000

## Layout
- `src/` game: index.html, game.js, i18n.js, style.css, sw.js, manifest.json
- `src/data/world.js` map data built by `tools/build_world.py` from Natural Earth 110m countries (public domain, naturalearthdata.com)
- `src/data/questions.js` and `questions.{ar,en}.json` built by `tools/build_questions.py`. Add questions to the list in that script and run it.
- `docs/design-v0.2.md` design notes
- `docs/screenshots/` images used in this README

## Roadmap
1. Sounds and animations
2. More questions (300+ per language)
3. Online play: server, accounts, matchmaking
4. Native app wrapper (Capacitor)
