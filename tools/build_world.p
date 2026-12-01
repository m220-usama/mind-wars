"""Build src/data/world.js from Natural Earth 110m countries (public domain).
Usage: python3 build_world.py ne_110m_admin_0_countries.geojson ../src/data/world.js"""
import json, sys, math
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src))
SUB = {"Northern America":"usa","Caribbean":"caribbean","Central America":"central_america","South America":"andes",
 "Northern Africa":"n_africa","Western Africa":"w_africa","Middle Africa":"m_africa","Eastern Africa":"e_africa","Southern Africa":"s_africa",
 "Western Europe":"europe_w","Northern Europe":"europe_e","Southern Europe":"europe_w","Eastern Europe":"europe_e",
 "Western Asia":"mideast","Central Asia":"c_asia","Southern Asia":"s_asia","Eastern Asia":"e_asia","South-Eastern Asia":"se_asia",
 "Australia and New Zealand":"australia","Antarctica":"antarctica","Melanesia":"melanesia"}
OVER = {"ATA":"antarctica","CHN":"china","ARG":"s_cone","CHL":"s_cone","URY":"s_cone","PRY":"s_cone","FLK":"s_cone","CAN":"canada","GRL":"canada","USA":"usa","RUS":"russia","BRA":"brazil","IRN":"mideast","SPM":"canada","BMU":"usa"}
R = {}
for f in d["features"]:
    p = f["properties"]; a3 = p["ADM0_A3"]; sub = p["SUBREGION"]
    if sub.startswith("Seven"): continue
    rid = OVER.get(a3) or SUB.get(sub)
    if not rid: print("UNMAPPED", a3, sub); continue
    g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    if a3 == "FRA":  # French Guiana belongs to South America
        gu = [q for q in polys if max(x for x, y in q[0]) < -30]
        polys = [q for q in polys if q not in gu]
        R.setdefault("andes", []).extend(gu)
    R.setdefault(rid, []).extend(polys)
INFO = {  # id: (continent, ar, en)
 "canada":("na","كندا","Canada"),"usa":("na","الولايات المتحدة","USA"),"central_america":("na","المكسيك وأمريكا الوسطى","Mexico and C. America"),"caribbean":("na","الكاريبي","Caribbean"),
 "brazil":("sa","البرازيل","Brazil"),"andes":("sa","شمال وغرب أمريكا الجنوبية","Northern and Andean S. America"),"s_cone":("sa","المخروط الجنوبي","Southern Cone"),
 "n_africa":("af","شمال أفريقيا","North Africa"),"w_africa":("af","غرب أفريقيا","West Africa"),"m_africa":("af","وسط أفريقيا","Central Africa"),"e_africa":("af","شرق أفريقيا","East Africa"),"s_africa":("af","جنوب أفريقيا","Southern Africa"),
 "europe_w":("eu","غرب وجنوب أوروبا","Western and Southern Europe"),"europe_e":("eu","شمال وشرق أوروبا","Northern and Eastern Europe"),
 "russia":("as","روسيا","Russia"),"mideast":("as","الشرق الأوسط","Middle East"),"c_asia":("as","آسيا الوسطى","Central Asia"),"s_asia":("as","جنوب آسيا","South Asia"),"china":("as","الصين","China"),"e_asia":("as","شرق آسيا","East Asia (Japan, Koreas, Mongolia)"),"se_asia":("as","جنوب شرق آسيا","Southeast Asia"),
 "antarctica":("an","أنتاركتيكا","Antarctica"),"australia":("oc","أستراليا ونيوزيلندا","Australia and NZ"),"melanesia":("oc","ميلانيزيا","Melanesia")}
assert set(R) == set(INFO), set(R) ^ set(INFO)
LAT_TOP = 84.0
def proj(lon, lat): return round(lon + 180, 1), round(LAT_TOP - lat, 1)
def ring_path(r):
    pts = []; last = None
    for lon, lat in r:
        q = proj(lon, lat)
        if q != last: pts.append(q); last = q
    if len(pts) < 3: return ""
    return "M" + "L".join(f"{x:g},{y:g}" for x, y in pts) + "Z"
def area(r):
    return abs(sum(r[i][0]*r[(i+1)%len(r)][1]-r[(i+1)%len(r)][0]*r[i][1] for i in range(len(r))))/2
ids = list(INFO)
paths = {}; cent = {}; verts = {}
for rid in ids:
    ps = []; best = None; vs = []
    for poly in R[rid]:
        ps.append(ring_path(poly[0])); ar = area(poly[0])
        vs.extend(poly[0])
        if best is None or ar > best[0]: best = (ar, poly[0])
    paths[rid] = "".join(ps)
    ring = best[1]; lons = [p[0] for p in ring]; lats = [p[1] for p in ring]
    # centroid of biggest polygon (area-weighted)
    A = cx = cy = 0
    for i in range(len(ring)):
        x0,y0 = ring[i]; x1,y1 = ring[(i+1)%len(ring)]; c = x0*y1-x1*y0; A += c; cx += (x0+x1)*c; cy += (y0+y1)*c
    if abs(A) < 1e-9: cxx, cyy = sum(lons)/len(lons), sum(lats)/len(lats)
    else: cxx, cyy = cx/(3*A), cy/(3*A)
    cent[rid] = proj(cxx, cyy); verts[rid] = vs
# land adjacency: any vertex pair closer than TOL degrees
TOL = 0.6
adj = {r: set() for r in ids}
for i, a in enumerate(ids):
    for b in ids[i+1:]:
        hit = False
        for (x0,y0) in verts[a][::1]:
            for (x1,y1) in verts[b]:
                if abs(x0-x1) < TOL and abs(y0-y1) < TOL: hit = True; break
            if hit: break
        if hit: adj[a].add(b); adj[b].add(a)
auto = {r: sorted(adj[r]) for r in ids}
SEA = [("usa","caribbean"),("usa","russia"),("canada","russia"),("central_america","caribbean"),("caribbean","andes"),("caribbean","brazil"),
 ("europe_w","n_africa"),("mideast","e_africa"),("e_africa","s_asia"),("se_asia","australia"),("se_asia","melanesia"),("australia","melanesia"),
 ("e_asia","china"),("e_asia","russia"),("e_asia","melanesia"),("s_asia","se_asia"),("w_africa","brazil"),("canada","europe_e"),("europe_w","europe_e"),("s_africa","australia"),("c_asia","e_asia")]
SEA += [("antarctica","s_cone"),("antarctica","s_africa"),("antarctica","australia")]
for a, b in SEA: adj[a].add(b); adj[b].add(a)
# drop bad auto links
BAD = [("brazil","europe_w"),("andes","europe_w"),("s_cone","europe_w"),("s_africa","australia"),("c_asia","e_asia")]
for a, b in BAD: adj[a].discard(b); adj[b].discard(a)
print("auto-land links:"); [print(" ", r, auto[r]) for r in ids]
SHORT = {"andes":("الأنديز وشمالها","N. & Andean"),"central_america":("المكسيك وأ. الوسطى","Mexico, C. Am."),"europe_w":("غرب أوروبا","W. Europe"),"europe_e":("شرق أوروبا","E. Europe"),
 "e_asia":("شرق آسيا","East Asia"),"australia":("أستراليا ونيوزيلندا","Australia, NZ"),"s_cone":("المخروط الجنوبي","S. Cone"),"se_asia":("جنوب شرق آسيا","SE Asia"),"central_america_":("",""),
 "usa":("الولايات المتحدة","USA"),"c_asia":("آسيا الوسطى","C. Asia"),"s_asia":("جنوب آسيا","S. Asia")}
regions = [{"id": r, "sar": SHORT.get(r, (INFO[r][1], INFO[r][2]))[0], "sen": SHORT.get(r, (INFO[r][1], INFO[r][2]))[1], "cont": INFO[r][0], "ar": INFO[r][1], "en": INFO[r][2], "path": paths[r], "cx": cent[r][0], "cy": cent[r][1], "adj": sorted(adj[r])} for r in ids]
w = {"w": 360, "h": round(LAT_TOP + 90), "regions": regions}
js = "window.WORLD=" + json.dumps(w, ensure_ascii=False, separators=(",", ":")) + ";"
open(out, "w").write(js); print("bytes", len(js))
