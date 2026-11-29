"""Index the business videos in the youtube-digest library, for the local-business work.

Reads every transcript of the business channels in full (by script: no model reads them here) and, per video, counts
what it is about: kinds of local business, services sold to them, how clients were found, and prices said out loud.
Then ranks every video by how much it reads like the seed videos (TF-IDF similarity), so a video that talks about the
same thing in other words still comes up. Writes a small index (no transcript text) and prints the ranking.

  python3 scripts/biz-index.py [path to youtube-digest] [out.json]
"""
import json, os, re, sys, collections
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

LIB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "youtube-digest")
OUT = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else None
CHANNELS = ["Alex Hormozi", "Leila Hormozi", "Greg Isenberg", "Starter Story", "Riley Brown", "BWB - Business With Brian",
            "Chris Raroque", "The Diary Of A CEO"]

# what a video is about: each group is a set of phrases (regex, lower case, word-bounded)
GROUPS = {
    "local": r"local business(?:es)?|small business owners?|brick and mortar|mom and pop|main street|local service|home services?|service business(?:es)?|blue collar",
    "auto": r"auto repair|auto shop|auto body|body shop|mechanics?|car washe?s?|detailing|detailers?|tire shops?|tyres?|oil changes?|dealerships?|car dealers?|garages?",
    "trades": r"plumb(?:er|ers|ing)|hvac|roof(?:er|ers|ing)|electricians?|landscap\w*|contractors?|cleaning compan\w*|pest control|painters?|handyman",
    "health_beauty": r"dentists?|dental|chiropract\w*|med ?spas?|salons?|barbers?|barbershops?|physio\w*|clinics?|gyms?",
    "food": r"restaurants?|cafes?|coffee shops?|baker(?:y|ies)",
    "web": r"websites?|web design\w*|landing pages?|web ?flow|wordpress|wix|squarespace|framer",
    "booking": r"booking|book(?:ed)? (?:a|an) (?:call|appointment)|appointments?|scheduling|calendly",
    "ai_agent": r"chat ?bots?|ai receptionists?|voice agents?|ai agents?|missed calls?|text[- ]back|answer(?:ing)? the phone|phone calls?",
    "reviews_seo": r"google (?:business )?(?:profile|reviews?|maps)|reviews?|seo|search engine",
    "automation": r"automations?|zapier|make\.com|n8n|crm|go ?high ?level|workflows?",
    "agency": r"agenc(?:y|ies)|freelanc\w*|retainers?|clients?|productized service",
    "outreach": r"cold call\w*|door[- ]to[- ]door|walk(?:ed|ing)? in(?:to)? (?:the|a|their) (?:store|shop|business)|cold emails?|cold dms?|cold outreach|looms?|referrals?|upwork|fiverr|facebook groups?",
    "pricing": r"pric(?:e|es|ing)|charge[ds]?|per month|a month|monthly|setup fee|retainer",
    "ai_build": r"cursor|lovable|bolt\.new|replit|v0|claude code|vibe ?cod\w*|no[- ]code|built (?:it )?with ai",
}
RX = {k: re.compile(r"\b(?:%s)\b" % v) for k, v in GROUPS.items()}
MONEY = re.compile(r"\$\s?\d[\d,.]*\s?(?:k|grand|thousand)?\s?(?:a|per|/|every)\s?(?:month|mo|site|website|client|customer|year|week)\b")
# the work this is for: AI-built websites and tools, sold to local businesses
FOCUS = ["local", "auto", "trades", "health_beauty", "food"], ["web", "booking", "ai_agent", "reviews_seo", "automation"], ["agency", "outreach", "pricing"]

def text_of(p):
    s = open(p, encoding="utf-8", errors="ignore").read()
    return re.sub(r"\s+", " ", re.sub(r"\[\d[\d:.]*\]|\(\d[\d:.]*\)", " ", s)).lower()

V = json.load(open(os.path.join(LIB, "data", "library.json"), encoding="utf-8"))["videos"]
rows, docs = [], []
for vid, v in V.items():
    if v.get("channel") not in CHANNELS: continue
    p = v.get("transcript_path") or ""
    p = p if os.path.isabs(p) else os.path.join(LIB, p)
    if not (v.get("transcript_available") and os.path.exists(p)): continue
    t = text_of(p); n = max(len(t.split()), 1)
    c = {k: len(r.findall(t)) for k, r in RX.items()}
    per = {k: c[k] * 1000 / n for k in c}   # mentions per 1,000 words, so long and short videos compare
    a, b, d = (sum(per[k] for k in g) for g in FOCUS)
    score = (min(a, 6) + 0.5) * (min(b, 8) + 0.5) * (min(d, 10) + 0.5)   # needs all three: a local business, a service, selling it
    money = sorted(set(m.group(0) for m in MONEY.finditer(t)))[:12]
    rows.append({"id": vid, "title": v.get("title", ""), "channel": v["channel"], "published": (v.get("published") or "")[:10],
                 "url": v.get("url", ""), "words": n, "counts": c, "focus": round(score, 2), "money": money})
    docs.append(t)

# similarity to the best-matching videos: a video can match without using the group words
seeds = sorted(range(len(rows)), key=lambda i: -rows[i]["focus"])[:15]
tf = TfidfVectorizer(stop_words="english", max_df=0.6, min_df=3, ngram_range=(1, 2), max_features=200000, sublinear_tf=True)
X = tf.fit_transform(docs)
centre = X[seeds].mean(axis=0)
sim = cosine_similarity(X, centre.A if hasattr(centre, "A") else centre).ravel()
for i, r in enumerate(rows): r["similar"] = round(float(sim[i]), 4); r["seed"] = i in seeds
fr = sorted(r["focus"] for r in rows); sr = sorted(r["similar"] for r in rows)
pct = lambda arr, x: sum(1 for y in arr if y <= x) / len(arr)
for r in rows: r["rank_score"] = round(0.5 * pct(fr, r["focus"]) + 0.5 * pct(sr, r["similar"]), 4)
rows.sort(key=lambda r: -r["rank_score"])
for i, r in enumerate(rows): r["rank"] = i + 1

print(len(rows), "transcripts read,", sum(r["words"] for r in rows), "words")
print("by channel:", dict(collections.Counter(r["channel"] for r in rows)))
print("seeds:"); [print("  ", r["channel"], "|", r["title"][:80]) for r in rows if r["seed"]]
print("top 60:")
for r in rows[:60]:
    print("%4d %.3f f%6.1f s%.3f  %-14.14s %s | %s" % (r["rank"], r["rank_score"], r["focus"], r["similar"], r["channel"], r["published"], r["title"][:70]))
auto = sorted((r for r in rows if r["counts"]["auto"] >= 3), key=lambda r: -r["counts"]["auto"])
print("auto mentions (3+):", len(auto))
for r in auto[:25]: print("  %3d auto, rank %4d  %-14.14s %s" % (r["counts"]["auto"], r["rank"], r["channel"], r["title"][:70]))
if OUT:
    json.dump({"about": __doc__.strip().splitlines()[0], "library_videos": len(V), "rows": rows}, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
    print("index written:", OUT)

# --article PATH [N]: the top N as a part of the research shelf (titles, links and what each covers; no transcript text)
if "--article" in sys.argv:
    k = sys.argv.index("--article"); path = sys.argv[k + 1]; N = int(sys.argv[k + 2]) if len(sys.argv) > k + 2 and sys.argv[k + 2].isdigit() else 40
    NAMES = {"local": "local businesses", "auto": "garages and cars", "trades": "trades", "health_beauty": "salons and clinics", "food": "restaurants",
             "web": "websites", "booking": "booking", "ai_agent": "phone and AI agents", "reviews_seo": "reviews and SEO", "automation": "automations",
             "outreach": "finding clients", "ai_build": "building with AI"}
    lines = ["---", "id: ai-14", "channel: Your video library", "shelf: ai", "n: 14",
             "title: The video index: the %d most useful business videos for selling to local businesses" % N,
             "checked: %s" % __import__("datetime").date.today().isoformat(), "charts: false", "---",
             "**What this is.** All %s business transcripts in your video library, scanned by a script and ranked by how much each one is about selling websites, bookings, phone agents and reviews to local businesses, and how closely it reads like the best of them. Here are the top %d, with what each covers and any prices said out loud (mostly US dollars). The previous part is what the best of them say." % (format(len(rows), ","), N),
             "", "**How to use it.** Before a pitch to a kind of business, open the two or three videos that cover it. Ask me to rerun the index when the library has grown.", "",
             "| # | Video | Covers | Prices said |", "|---|---|---|---|"]
    for r in rows[:N]:
        n = r["words"]; per = {g: r["counts"][g] * 1000 / n for g in NAMES}
        tags = [NAMES[g] for g in sorted(NAMES, key=lambda g: -per[g]) if per[g] >= 0.6 and r["counts"][g] >= 4][:4]
        t = r["title"].replace("|", "–").replace("[", "(").replace("]", ")")
        lines.append("| %d | [%s](%s) · %s | %s | %s |" % (r["rank"], t, r["url"], r["channel"].replace("BWB - Business With Brian", "Business With Brian"),
                                                         ", ".join(tags) or "general", "; ".join(r["money"][:3]) or "none"))
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("article written:", path)
