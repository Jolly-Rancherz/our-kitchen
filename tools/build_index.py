#!/usr/bin/env python3
"""Rebuild recipes/index.json for the Our Kitchen app.

Recipes live one-per-file in category folders, numbered *within* the category:
    recipes/<category-slug>/NN-recipe-slug.json      e.g. recipes/chicken/01-honey-garlic-chicken.json
To add a recipe: drop a new file in its category folder with the next number
(e.g. recipes/chicken/02-lemon-chicken.json), then run:
    python3 tools/build_index.py
Numbers in other categories never change. The script also checks the dislike
list (mushrooms, mustard, olives), works out the $ / $$ / $$$ tag and time
bucket, and bumps the service-worker cache version so phones pick up changes.
"""
import hashlib, json, os, re, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECIPES = os.path.join(APP, "recipes")
BANNED = [(re.compile(r"mushroom", re.I), "mushroom"),
          (re.compile(r"mustard", re.I), "mustard"),
          (re.compile(r"\bolives?\b(?![\s-]+oil)", re.I), "olives")]
REQUIRED = ["title", "servings", "prep", "cook", "cost", "groups", "steps"]
# files the service worker should precache (relative to app/)
SKIP_DIRS = {"tools", ".git", "node_modules", "vendor", "launch"}  # vendor/ (receipt reader) is cached on first use; icons/launch/ is only read by iOS when the icon is added
MEDIA_DIRS = ("assets/", "fonts/", "icons/")  # 2.2.1: content-hashed, kept across updates
SKIP_FILES = {"sw.js", ".DS_Store", "README.md", "PROJECT_NOTES.md", "CNAME", ".nojekyll"}



def image_tone(src):
    """2.0 #109: the photo's average colour, painted while the photo loads (no grey boxes)."""
    if not src:
        return None
    try:
        from PIL import Image
        p = os.path.join(APP, src.replace(".webp", "-sm.webp"))
        if not os.path.exists(p):
            p = os.path.join(APP, src)
        with Image.open(p) as im:
            r, g, b = im.convert("RGB").resize((1, 1), Image.BOX).getpixel((0, 0))
        return f"#{r:02x}{g:02x}{b:02x}"
    except Exception:
        return None

def price_tier(total):
    return "$" if total < 20 else ("$$" if total <= 30 else "$$$")


def time_bucket(mins):
    return "under-30" if mins <= 30 else ("30-45" if mins <= 45 else "up-to-60")


def main():
    cats = json.load(open(os.path.join(RECIPES, "categories.json"), encoding="utf-8"))["categories"]
    known = {c["slug"] for c in cats}
    out, problems = [], []
    for cat in cats:
        folder = os.path.join(RECIPES, cat["slug"])
        if not os.path.isdir(folder):
            continue
        seen = set()
        for fn in sorted(os.listdir(folder)):
            if not fn.endswith(".json"):
                continue
            m = re.match(r"^(\d+)-([a-z0-9-]+)\.json$", fn)
            if not m:
                problems.append(f"{cat['slug']}/{fn}: name must look like 03-my-recipe.json")
                continue
            num = int(m.group(1))
            if num in seen:
                problems.append(f"{cat['slug']}/{fn}: duplicate number {num:02d}")
            seen.add(num)
            path = os.path.join(folder, fn)
            raw = open(path, encoding="utf-8").read()
            r = json.loads(raw)
            for k in REQUIRED:
                if k not in r:
                    problems.append(f"{cat['slug']}/{fn}: missing '{k}'")
            # Update 9 rule: every recipe ships all three levels (Classic = as written) and why-it-matters notes
            lv = r.get("levels") or {}
            if not (lv.get("basic", {}).get("note") and lv.get("fancy", {}).get("note") and lv["fancy"].get("plating") and r.get("why")):
                problems.append(f"{cat['slug']}/{fn}: missing Update 9 levels (basic, fancy + plating) or why notes")
            if not r.get("funFact"):
                problems.append(f"{cat['slug']}/{fn}: missing funFact (Update 9.1 first-time scratch card)")
            for rx, word in BANNED:
                if rx.search(raw):
                    problems.append(f"{cat['slug']}/{fn}: contains '{word}' (dislike list!)")
            total = r.get("prep", 0) + r.get("cook", 0)
            cost = r.get("cost", {}).get("total", 0)
            pantry, names = [], []
            for g in r.get("groups", []):
                for it in g.get("items", []):
                    names.append(it.get("name", ""))
                    p = it.get("pantry")
                    if p and p not in pantry:
                        pantry.append(p)
            tags = dict(r.get("tags", {}))
            tags["price"] = [price_tier(cost)]
            tags["time"] = [time_bucket(total)]
            out.append({
                "id": f"{cat['slug']}-{num:02d}",
                "category": cat["slug"],
                "num": num,
                "file": f"recipes/{cat['slug']}/{fn}",
                "title": r.get("title"),
                "subtitle": r.get("subtitle", ""),
                "image": r.get("image"),
                "tone": image_tone(r.get("image")),
                "prep": r.get("prep"), "cook": r.get("cook"), "total": total,
                "servings": r.get("servings", 4),
                "cost": cost, "price": price_tier(cost),
                "tags": tags,
                "ingredients": names,
                "pantry": pantry,
                "fancyNight": bool(r.get("fancyNight")),
                "family": bool(r.get("family")),
            })
    for d in os.listdir(RECIPES):
        if os.path.isdir(os.path.join(RECIPES, d)) and d not in known and d != "acura":  # Acura's dog treats live apart from the dinner book
            problems.append(f"folder recipes/{d} is not in categories.json")

    # Acura's treats follow the same Update 9 rule (dog-safe ingredients at every level)
    for t in json.load(open(os.path.join(RECIPES, "acura", "treats.json"), encoding="utf-8"))["treats"]:
        lv = t.get("levels") or {}
        if not (lv.get("basic", {}).get("note") and lv.get("fancy", {}).get("note") and t.get("levelCost") and t.get("why")):
            problems.append(f"acura/{t['id']}: missing Update 9 levels, levelCost or why notes")
        if not t.get("funFact"):
            problems.append(f"acura/{t['id']}: missing funFact (a dog-nutrition fact for the scratch card)")

    # one name per top-level function in app.js (Update 9.2): a second declaration silently replaces the first
    # (the Update 9 recipe setLevel replaced the pantry's and broke its buttons)
    names = re.findall(r"^(?:async )?function (\w+)", open(os.path.join(APP, "js", "app.js"), encoding="utf-8").read(), re.M)
    for n in sorted({n for n in names if names.count(n) > 1}):
        problems.append(f"js/app.js: function {n} is declared more than once")

    # patch notes (Update 9.1): ONE list in js/app.js, newest first; every update adds an entry at the top
    m = re.search(r"/\* UPDATES:BEGIN \*/(.*?)/\* UPDATES:END \*/", open(os.path.join(APP, "js", "app.js"), encoding="utf-8").read(), re.S)
    try:
        updates = json.loads(m.group(1)) if m else []
    except ValueError as e:
        updates = []; problems.append(f"js/app.js UPDATES is not valid JSON: {e}")
    if not updates:
        problems.append("js/app.js: UPDATES (patch notes) missing or empty")
    ids = [u.get("id") for u in updates]
    if len(set(ids)) != len(ids):
        problems.append("js/app.js UPDATES: duplicate id")
    for u in updates:
        if not (u.get("name") and u.get("id") and re.fullmatch(r"\d{4}-\d{2}-\d{2}", u.get("date", "")) and u.get("intro") and u.get("notes")):
            problems.append(f"js/app.js UPDATES: entry {u.get('name')!r} needs name, id, date (YYYY-MM-DD), intro and notes")
    # entries are newest first by date
    dates = [u.get("date", "") for u in updates]
    if dates != sorted(dates, reverse=True):
        problems.append("js/app.js UPDATES: entries must be newest first (add the new update at the top)")
    # AK-6: every entry has a real semantic version (major.minor or major.minor.patch). Oldest is 1.0, numbers only go up
    # as you read from the oldest to the newest, name = "<version> <title>", kind is major / feature / fix. Ids never change
    # (they drive the seen / unseen "New in Our Kitchen" card). A big new version gets a new major: X.0, a normal update
    # bumps the minor, a fix-only update adds the third number.
    vt = lambda v: tuple(int(x) for x in v.split(".")) + (0,) * (3 - len(v.split(".")))
    for u in updates:
        v = u.get("version", "")
        if not re.fullmatch(r"\d+\.\d+(\.\d+)?", v): problems.append(f"js/app.js UPDATES: {u.get('id')} needs a version like 1.4 or 1.4.1"); continue
        if u.get("name") != f"{v} {u.get('title', '')}": problems.append(f"js/app.js UPDATES: {u.get('id')} name must be '<version> <title>'")
        if u.get("kind") not in ("major", "feature", "fix"): problems.append(f"js/app.js UPDATES: {u.get('id')} kind must be major, feature or fix")
        if u.get("kind") == "major" and v.split(".")[1:] != ["0"]: problems.append(f"js/app.js UPDATES: major {v} must be X.0")
        if u.get("kind") == "fix" and len(v.split(".")) != 3: problems.append(f"js/app.js UPDATES: fix {v} must be X.Y.Z")
        if u.get("kind") == "feature" and (len(v.split(".")) != 2 or v.endswith(".0")): problems.append(f"js/app.js UPDATES: feature {v} must be X.Y with Y above 0")
    vs = [u.get("version", "0.0") for u in updates if re.fullmatch(r"\d+\.\d+(\.\d+)?", u.get("version", ""))]
    if vs and (vt(vs[-1]) != (1, 0, 0)): problems.append("js/app.js UPDATES: the oldest version must be 1.0")
    if any(vt(a) <= vt(b) for a, b in zip(vs, vs[1:])): problems.append("js/app.js UPDATES: versions must go up from the oldest entry to the newest (no repeats)")

    # the Sauce Shelf (2.0 update): rebuilt from the recipes every time, so its amounts always match
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import sauces as _sauces
    sdata, sprob = _sauces.build(APP); problems += sprob
    open(os.path.join(RECIPES, "sauces.json"), "w", encoding="utf-8").write(json.dumps(sdata, indent=1, ensure_ascii=False) + "\n")

    index = {"generated": __import__("datetime").datetime.now().isoformat(timespec="seconds"),
             "count": len(out), "categories": cats, "recipes": out}
    json.dump(index, open(os.path.join(RECIPES, "index.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    # service worker precache list + version
    files = []
    for root, dirs, fns in os.walk(APP):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for f in sorted(fns):
            if f in SKIP_FILES or f.startswith(".") or f.endswith((".zip", ".py", ".mjs")):  # 2.2.1: no dotfiles (.gitignore, a worktree's .git)
                continue
            files.append(os.path.relpath(os.path.join(root, f), APP).replace(os.sep, "/"))
    h = hashlib.sha1()
    for f in files:
        h.update(f.encode()); h.update(open(os.path.join(APP, f), "rb").read())
    version = h.hexdigest()[:10]
    sw_path = os.path.join(APP, "sw.js")
    sw = open(sw_path, encoding="utf-8").read()
    sw = re.sub(r"const VERSION = '[^']*';", f"const VERSION = '{version}';", sw)
    # 2.2.1: pictures, fonts and icons go in one long-lived cache keyed by their content hash, so an app update only
    # downloads the files that actually changed (it used to re-download all ~23 MB on every update).
    media = {}
    for f in files:
        if f.startswith(MEDIA_DIRS):
            media["./" + f] = hashlib.sha1(open(os.path.join(APP, f), "rb").read()).hexdigest()[:8]
    shell = [f for f in ["", *files] if "./" + f not in media]
    listing = ",\n  ".join(json.dumps("./" + f) for f in shell)
    sw = re.sub(r"/\*PRECACHE\*/\[.*?\]/\*END\*/", "/*PRECACHE*/[\n  " + listing + "\n]/*END*/", sw, flags=re.S)
    mlisting = ",\n  ".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in media.items())
    sw = re.sub(r"/\*MEDIA\*/\{.*?\}/\*ENDMEDIA\*/", "/*MEDIA*/{\n  " + mlisting + "\n}/*ENDMEDIA*/", sw, flags=re.S)
    assert "/*MEDIA*/" in sw
    open(sw_path, "w", encoding="utf-8").write(sw)

    print(f"index.json: {len(out)} recipes in {len({r['category'] for r in out})} categories; sw version {version}; {len(shell)} shell files + {len(media)} media files precached")
    for r in out:
        print(f"  {r['id']:<24} {r['price']:<4} {r['total']:>3} min  ${r['cost']:<5} {r['title']}")
    if problems:
        print("\nPROBLEMS:")
        for p in problems:
            print("  - " + p)
        sys.exit(1)


if __name__ == "__main__":
    main()
