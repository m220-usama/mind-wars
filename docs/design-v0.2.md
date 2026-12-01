# Mind Wars v0.2 design: world map (حرب العقول)

Decision from the user: regions per continent depend on continent area, with a maximum of 7.

## Regions (24 total)
Method: area share of the largest continent (Asia = 7), rounded. Antarctica is one region (the user asked for it).

| Continent | Area (M km2, approx.) | Regions |
|---|---|---|
| Asia | 44.6 | 7: Russia, Middle East, Central Asia, South Asia, China, East Asia (Japan, Koreas, Mongolia), Southeast Asia |
| Africa | 30.4 | 5: North, West, Central, East, Southern |
| North America | 24.7 | 4: Canada (with Greenland), USA, Mexico and Central America, Caribbean |
| South America | 17.8 | 3: Brazil, Northern and Andean, Southern Cone |
| Europe | 10.2 | 2: Western and Southern, Northern and Eastern |
| Oceania | 8.5 | 2: Australia and NZ, Melanesia |
| Antarctica | 14.2 | 1: Antarctica |

Area figures are rounded from memory and only used to pick the counts. Russia is put in Asia (most of its land). Region borders follow real country borders (Natural Earth, public domain). Neighbours are land borders plus a short list of sea links (for example Southern Europe to North Africa, USA to Russia, Southeast Asia to Australia).

## Rules (proposal)
- Start: you tap a region to place your capital (2 lives). Bots place theirs far from you.
- Claim phase: right answer = claim a free region next to your land (first one anywhere).
- War phase: attack a neighbouring region; you hit if you answer right and the defender is wrong; region falls at 0 lives.
- Continent bonus: owning every region of a continent gives +2 points at the end.
- Winner: most points (regions + bonuses) after 12 war rounds, or the last player standing.
- 1 to 3 bots, difficulty easy/medium/hard (bot accuracy 40/60/80%).

## Interface
- SVG world map, pinch/scroll on phone, tappable region chips under the map (small regions are hard to tap), region and continent names in Arabic or English.
- Question bank grows from 50 to 100+ per language, with a "world" category to match the map.

## Later phases
1. Sounds, animations, icons, install icon.
2. Online play (server, accounts, matchmaking).
3. Native app wrapper.
