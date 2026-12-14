# Har bir dars uchun YouTube'dan mos video topadi (yt-dlp qidiruvi, API kalitisiz) -> www/js/videos.json
import json, subprocess, sys, os
qs = json.load(open(sys.argv[1])); out_path = sys.argv[2]
old = json.load(open(out_path)) if os.path.exists(out_path) else {}
GOOD = ["bbc learning english", "english with lucy", "englishclass101", "learn english with tv series", "mmmenglish", "rachel's english",
        "speak english with vanessa", "bob the canadian", "oxford online english", "engvid", "jamesesl", "learn english with emma", "adam's english",
        "englishanyone", "papa teach me", "easy english", "english addict", "crown academy", "learn english with rebecca", "british council",
        "english with alex", "learn english with harry", "anglo-link", "learn english lab", "woodward english", "english lessons with adam",
        "ted-ed", "learn english with ronnie", "eat sleep dream english", "linguamarina", "english speaking success", "go natural english"]
def search(q, n=8):
    try:
        r = subprocess.run(["yt-dlp", "--flat-playlist", "-J", "--no-warnings", f"ytsearch{n}:{q}"], capture_output=True, text=True, timeout=90)
        return (json.loads(r.stdout).get("entries") or []) if r.stdout else []
    except Exception as e:
        print("xato", q, e, flush=True); return []
def pick(entries, words, prefer_good, min_d=150, max_d=1500, need=0):
    best, bs = None, -1e9
    for e in entries:
        d = e.get("duration") or 0; t = (e.get("title") or "").lower(); ch = (e.get("channel") or e.get("uploader") or "").lower()
        if not e.get("id") or d and (d < min_d or d > max_d): continue
        if any(x in t for x in ["#shorts", "song", "lyrics", "full movie"]): continue
        hits = sum(1 for w in words if w and w in t)
        if hits < need: continue
        s = hits * 3
        if prefer_good and any(g in ch for g in GOOD): s += 6
        s += min(4, (e.get("view_count") or 0) ** 0.25 / 10)
        if s > bs: bs, best = s, e
    if not best: return None
    return {"id": best["id"], "t": best.get("title", ""), "c": best.get("channel") or best.get("uploader") or "", "d": int(best.get("duration") or 0)}
res = {}
for n, q in enumerate(qs):
    prev = old.get(q["id"], {})
    key = q["en"] + "|v2"
    if prev.get("q") == key and prev.get("en"):
        res[q["id"]] = prev; continue
    words = [w.lower() for w in q["topic"].replace("/", " ").split() if len(w) > 2 and w.lower() not in ("english","grammar","lesson","vocabulary","for","and","the")][:5]
    en = pick(search(q["en"]), words, True)
    uzw = words + ["ingliz", "english", "inglizcha"]
    uz = pick(search(q["uz"], 10), uzw, False, 60, 2400, need=2) or pick(search(q["uz2"], 10), uzw, False, 60, 2400, need=2)
    res[q["id"]] = {"q": key, "en": en, "uz": uz}
    print(n, q["id"], (en or {}).get("t"), "|", (uz or {}).get("t"), flush=True)
json.dump(res, open(out_path, "w"), ensure_ascii=False, indent=0)
print("tayyor", sum(1 for v in res.values() if v.get("en")), "/", len(res))
