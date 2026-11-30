"""The Sauce Shelf (2.0 update, ideas #50-52). Every sauce in the book as its own little recipe.
Amounts come straight from the dinner the sauce belongs to (so they always match that recipe); the steps, how long it
keeps and the Basic/Fancy versions are written here. build_index.py calls build() and writes recipes/sauces.json, so
it can never drift from the recipes. Food rules: no mustard, no mushrooms, no olives, nothing spicy, dried herbs only."""
import json, glob, os, re

FAMILIES = [("creamy", "Creamy"), ("gravy", "Gravies & pan sauces"), ("sweet", "Sweet & sticky"), ("dips", "Dips & dressings")]

# id, name, label lines, family, source (recipe id, group index, items to skip), used in, colours (sauce, cap, band),
# makes, steps, keeps (fridge, freezer or None, tip), basic, fancy
S = [
 # ---- creamy
 ("garlic-parmesan", "Garlic Parmesan Sauce", ["Garlic", "Parm"], "creamy", ("chicken-03", 1, []), [],
  ("#EFE6CC", "#2B2433", "#C9A24A"), "About 2 cups, for 4",
  ["Melt the butter in a skillet over medium-low. Cook the garlic 1 minute without browning.",
   "Stir in the flour for 30 seconds, then whisk in the broth until smooth.",
   "Add the cream and Italian seasoning and simmer 3–4 minutes until it coats a spoon.",
   "Off the heat, stir in the Parmesan. Season with the salt and pepper."],
  ("3 days", None, "Cream sauces split in the freezer. Rewarm gently with a splash of milk."),
  "Use milk instead of cream and skip the Italian seasoning.", "Finish with a little lemon zest and extra Parmesan."),
 ("alfredo", "Alfredo Sauce", ["Alfredo"], "creamy", ("pasta-italian-01", 2, [7]), [],
  ("#F1E9D2", "#3E5A9E", "#222A5C"), "About 3 cups, for 4 servings of pasta",
  ["Melt the butter in a skillet over medium-low. Cook the garlic 1 minute until fragrant, without browning.",
   "Pour in the cream and simmer gently 3–4 minutes until slightly thickened.",
   "Turn the heat to low and whisk in the Parmesan a handful at a time, then the garlic powder and pepper.",
   "Taste for salt. Toss with hot pasta, loosening with a splash of pasta water."],
  ("3 days", None, "It separates when frozen. Rewarm on low with a splash of milk, whisking."),
  "Just butter, garlic, cream and Parmesan.", "Lemon zest and an extra handful of Parmesan at the end."),
 ("rose", "Rosé Sauce", ["Rosé"], "creamy", ("pasta-italian-15", 1, []), [],
  ("#D9826A", "#2B2433", "#7A4A96"), "About 5 cups, for 4 servings of pasta",
  ["Melt the butter in a large deep skillet over medium. Cook the onion 5 minutes until soft, add the garlic 30 seconds, then the tomato paste 1 minute.",
   "Add the crushed tomatoes, Italian seasoning, sugar, salt and pepper and simmer 10 minutes.",
   "Stir in the cream, bring back to a gentle simmer, then stir in the Parmesan until smooth."],
  ("4 days", None, "Freeze the tomato part before the cream goes in, then add cream when you rewarm it."),
  "Skip the onion and use garlic powder.", "A splash of vodka with the tomatoes, simmered off."),
 ("cheese-sauce", "Cheese Sauce", ["Cheese", "Sauce"], "creamy", ("pasta-italian-05", 1, []), ["christmas-04"],
  ("#E9A93A", "#222A5C", "#9A4A2A"), "About 7 cups, for a 9×13 pan",
  ["Melt the butter in a large pot over medium. Whisk in the flour and cook 1 minute.",
   "Slowly whisk in the warm milk, then the evaporated milk. Simmer, whisking, 4–5 minutes until it coats a spoon.",
   "Off the heat, stir in the seasonings, then the cheddar and mozzarella a handful at a time until smooth."],
  ("4 days", "2 months", "Rewarm on low with a splash of milk. Frozen, it can turn a little grainy."),
  "Cheddar only and skip the paprika.", "Swap a cup of the cheddar for Gruyère."),
 ("cream-sauce", "Parmesan Cream Sauce", ["Cream", "Sauce"], "creamy", ("holidays-03", 1, []), [],
  ("#EDE3CE", "#4A3A8C", "#3E5A9E"), "About 2½ cups, for 6",
  ["Melt the butter in a skillet over medium. Cook the onion 4 minutes until soft, then the garlic 30 seconds.",
   "Stir in the flour 1 minute, then whisk in the broth and milk. Simmer 3–4 minutes until thick.",
   "Stir in the soy sauce, Parmesan, salt and pepper."],
  ("3 days", None, "Rewarm on low; thin with milk."),
  "Skip the Parmesan and soy sauce.", "Melt in a handful of Gruyère."),
 # ---- gravies and pan sauces
 ("pan-gravy", "Pan Gravy", ["Pan", "Gravy"], "gravy", ("holidays-01", 2, []), ["chicken-22", "christmas-01", "holidays-10", "beef-turkey-19"],
  ("#7A4A2A", "#2B2433", "#C9A24A"), "About 2 cups, for 4",
  ["Pour the roasting juices into a cup and spoon off all but 2 tbsp of the fat.",
   "Set the pan over medium with the butter and that fat. Whisk in the flour and cook 1 minute.",
   "Whisk in the broth and the juices, scraping up the browned bits, and simmer 5 minutes until thick. Season."],
  ("3–4 days", "3 months", "Freeze in a jar with room at the top. Whisk while it rewarms."),
  "Broth and flour only, no butter.", "A splash of cream or a knob of cold butter whisked in at the end."),
 ("onion-gravy", "Onion Gravy", ["Onion", "Gravy"], "gravy", ("steak-pork-09", 2, []), ["beef-turkey-09"],
  ("#6A3E22", "#222A5C", "#9A6236"), "About 2½ cups, for 4",
  ["Melt the butter in a skillet over medium. Cook the onions with the brown sugar 12–15 minutes, stirring often, until deep golden.",
   "Sprinkle in the flour and stir 1 minute.",
   "Slowly stir in the broth, then the Worcestershire, thyme, pepper and salt. Simmer 4–5 minutes until thick."],
  ("4 days", "3 months", "It freezes well. Rewarm with a splash of broth."),
  "Plain onions in broth gravy, no Worcestershire or thyme.", "A splash of cream at the end."),
 ("swedish-gravy", "Swedish Cream Gravy", ["Swedish", "Gravy"], "gravy", ("comfort-soups-06", 1, []), [],
  ("#B88456", "#2B2433", "#3E5A9E"), "About 2½ cups, for 4",
  ["Melt the butter in a skillet over medium. Whisk in the flour and cook 1 minute, until light brown.",
   "Whisk in the broth a little at a time, then the cream and Worcestershire.",
   "Simmer 2 minutes until it coats a spoon."],
  ("3–4 days", "3 months", "Freeze it with the meatballs. Rewarm gently."),
  "Use milk instead of cream.", "A spoonful of red currant or cranberry jelly stirred in."),
 ("red-wine", "Red Wine Pan Sauce", ["Red Wine", "Sauce"], "gravy", ("holidays-06", 2, []), [],
  ("#5E1A24", "#2B2433", "#C9A24A"), "About ½ cup, for 2",
  ["Pour off all but 1 tbsp fat from the steak pan. Cook the onion over medium 1 minute.",
   "Add the wine and boil, scraping, until reduced by half, 2–3 minutes.",
   "Add the broth and boil 3 minutes until syrupy. Off the heat, swirl in the cold butter."],
  ("3 days", None, "Best made fresh in the steak pan."),
  "Skip it and top the steak with garlic butter.", "Add a pinch of dried thyme with the wine."),
 ("red-sauce", "Red Enchilada Sauce", ["Red", "Sauce"], "gravy", ("beef-turkey-17", 0, []), [],
  ("#8E2E1C", "#222A5C", "#6E7440"), "About 2 cups, for 4",
  ["Heat the oil in a pot over medium. Whisk in the flour, chili powder, cumin and garlic powder for 1 minute.",
   "Whisk in the tomato paste, then the broth.",
   "Simmer 8–10 minutes until it coats a spoon. Season with the salt."],
  ("5 days", "3 months", "Freeze in 2-cup jars. It's mild: the chili powder is the mild kind."),
  "Use 2 tsp chili powder for an even milder sauce.", "A square of dark chocolate melted in at the end."),
 ("garlic-butter", "Garlic Butter", ["Garlic", "Butter"], "gravy", ("steak-pork-01", 2, []), [],
  ("#E9C766", "#2B2433", "#222A5C"), "About ⅓ cup, for 4",
  ["Melt the butter in the pan over medium-low.",
   "Add the garlic and thyme and cook 30–60 seconds until fragrant. Don't let it brown.",
   "Toss the steak or vegetables in it right away."],
  ("1 week", "3 months", "Chill it in a little dish and slice off coins for steak, bread or vegetables."),
  "Butter and garlic only.", "A squeeze of lemon and a little grated Parmesan."),
 ("pan-sauce", "Roast Pan Sauce", ["Pan", "Sauce"], "gravy", ("christmas-12", 2, []), [],
  ("#8A5A30", "#4A3A8C", "#C9A24A"), "About ¾ cup, for 6",
  ["Scrape the roasting pan juices into a small saucepan with the broth and bring to a boil.",
   "Stir in the cornstarch mixture and simmer 1 minute, until glossy.",
   "Season with salt and pepper."],
  ("3–4 days", "3 months", "Freeze with the sliced roast so it stays moist."),
  "Just the pan juices, spooned over.", "A splash of apple cider in with the broth."),
 # ---- sweet and sticky
 ("honey-garlic", "Honey Garlic Sauce", ["Honey", "Garlic"], "sweet", ("chicken-01", 1, []), ["chicken-24", "seafood-01", "steak-pork-03", "christmas-14"],
  ("#C27F22", "#2B2433", "#C9A24A"), "About 1 cup, for 4",
  ["Warm the honey, soy sauce, garlic and butter in a skillet over medium until bubbling, 1–2 minutes.",
   "Stir in the vinegar, then the cornstarch mixture.",
   "Cook 30–60 seconds until glossy and lightly thick. It goes fast."],
  ("1 week", "3 months", "It thickens in the fridge; warm it with a spoon of water."),
  "Honey, soy sauce and garlic only.", "Brown the butter first for a nutty glaze."),
 ("teriyaki", "Teriyaki Sauce", ["Teriyaki"], "sweet", ("chicken-06", 1, []), [],
  ("#2E160B", "#9A3322", "#2B2433"), "About 1 cup, for 4",
  ["Whisk the soy sauce, water, honey, brown sugar, vinegar, garlic and ginger in a jug.",
   "Pour into a hot pan and simmer 2 minutes.",
   "Stir in the cornstarch mixture and simmer 1 minute more until glossy."],
  ("1 week", "3 months", "Keep a jar ready for quick rice bowls."),
  "Soy sauce, honey, garlic and cornstarch only.", "Toasted sesame seeds stirred in at the end."),
 ("orange", "Orange Sauce", ["Orange", "Sauce"], "sweet", ("chicken-10", 1, []), [],
  ("#E07A1C", "#2B2433", "#222A5C"), "About 1½ cups, for 4",
  ["Simmer the orange juice, zest, the juice of one orange, brown sugar, soy sauce, vinegar, garlic and ginger in a skillet over medium 3–4 minutes.",
   "Stir in the cornstarch mixture and simmer 1 minute until thick and glossy."],
  ("5 days", "3 months", "Warm with a splash of water before tossing."),
  "Carton juice only, no zest or ginger.", "A little honey and sesame seeds on top."),
 ("bbq", "BBQ Sauce", ["BBQ"], "sweet", ("steak-pork-05", 1, []), ["steak-pork-08", "chicken-18"],
  ("#7C2214", "#1E1A22", "#8E3B26"), "About 1½ cups, for 6",
  ["Stir the ketchup, brown sugar, vinegar, Worcestershire and garlic powder together in a small pot.",
   "Simmer 5 minutes, stirring, until slightly thick."],
  ("2 weeks", "3 months", "Sweet and smoky with no heat. Keep a jar in the fridge door."),
  "Ketchup and brown sugar only.", "Add ½ tsp sweet smoked paprika and a spoon of molasses."),
 ("maple-glaze", "Maple Glaze", ["Maple", "Glaze"], "sweet", ("steak-pork-07", 2, []), ["christmas-05"],
  ("#A0521C", "#222A5C", "#C9A24A"), "About ⅓ cup, for 4",
  ["Stir the maple syrup, soy sauce, vinegar and garlic together.",
   "Brush it on in the oven, then simmer what's left in the pan with the butter 1–2 minutes until syrupy."],
  ("1 week", "3 months", "Real maple syrup only; pancake syrup burns."),
  "Maple syrup and soy sauce only.", "A pinch of cinnamon and a knob of butter at the end."),
 ("ketchup-glaze", "Brown Sugar Ketchup Glaze", ["Ketchup", "Glaze"], "sweet", ("beef-turkey-11", 2, []), [],
  ("#A3261A", "#2B2433", "#C9A24A"), "About ½ cup, for one meatloaf",
  ["Stir the ketchup, brown sugar and vinegar together.",
   "Spread half on before baking and the rest for the last 15 minutes."],
  ("1 week", "3 months", ""),
  "Ketchup only.", "A spoon of maple syrup and a pinch of sweet paprika."),
 ("honey-orange", "Honey-Orange Glaze", ["Honey", "Orange"], "sweet", ("christmas-02", 1, []), [],
  ("#D58A2A", "#4A3A8C", "#C9A24A"), "About 1 cup, for a ham",
  ["Simmer the brown sugar, honey, orange juice, zest, butter, cloves and cinnamon in a small saucepan over medium.",
   "Stir 3–4 minutes until syrupy. It thickens more as it cools."],
  ("1 week", "3 months", "Lovely on carrots and pork chops too."),
  "Brown sugar and honey only.", "A splash of vanilla and extra orange zest."),
 ("katsu", "Katsu Sauce", ["Katsu"], "sweet", ("takeout-at-home-09", 1, []), [],
  ("#3A1A10", "#9A3322", "#C9A24A"), "About ½ cup, for 4",
  ["Stir the ketchup, Worcestershire, soy sauce and sugar together until the sugar dissolves."],
  ("2 weeks", None, "Keeps in a squeeze bottle in the fridge door."),
  "Ketchup and Worcestershire only.", "A spoon of applesauce for a fruitier sauce."),
 ("peanut", "Peanut Sauce", ["Peanut", "Sauce"], "sweet", ("takeout-at-home-10", 1, []), [],
  ("#B07A3A", "#2B2433", "#6E7440"), "About 1½ cups, for 4",
  ["Whisk the peanut butter, coconut milk, soy sauce, brown sugar, 1 tbsp lime juice and garlic powder in a small pot.",
   "Warm over medium-low 2–3 minutes until smooth. Thin with water if needed."],
  ("5 days", "3 months", "It firms up cold; warm it and whisk in a little water."),
  "Peanut butter, soy sauce, honey and water.", "Chopped peanuts and a squeeze of lime on top."),
 ("toffee", "Toffee Sauce", ["Toffee", "Sauce"], "sweet", ("christmas-20", 1, []), [],
  ("#6E3A16", "#222A5C", "#C9A24A"), "About 2 cups",
  ["Bring the butter, brown sugar, cream and salt to a boil in a saucepan, stirring.",
   "Simmer 3 minutes until slightly thickened."],
  ("5 days", "3 months", "Thaw overnight in the fridge, then rewarm. Great over ice cream."),
  "Butter and brown sugar with milk.", "A pinch more flaky salt on top."),
 ("applesauce", "Applesauce", ["Apple", "Sauce"], "sweet", ("steak-pork-13", 2, []), [],
  ("#D8B068", "#6E7440", "#9A3322"), "About 2 cups, for 4",
  ["Simmer the apples, water, brown sugar, cinnamon and salt in a covered pot over medium-low 12–15 minutes, until soft.",
   "Mash with a fork to the texture you like."],
  ("1 week", "3 months", "Freeze in small jars."),
  "Apples and water only.", "A knob of butter and a little maple syrup."),
 # ---- dips and dressings
 ("ranch", "Ranch", ["Ranch"], "dips", None, [],
  ("#EFE9D8", "#E7E2D2", "#5E6B3A"), "About 1¼ cups",
  ["Stir the mayonnaise, sour cream and milk together until smooth.",
   "Stir in the parsley, dill, garlic powder, onion powder, lemon juice, salt and pepper.",
   "Chill 30 minutes so the dried herbs soften."],
  ("1 week", None, "Shake or stir before using. It doesn't freeze."),
  "Mayonnaise, milk and garlic powder only.", "Use buttermilk instead of milk and add a little grated Parmesan."),
 ("tartar", "Tartar Sauce", ["Tartar"], "dips", ("seafood-10", 2, []), ["seafood-05"],
  ("#EDE6CC", "#3E5A9E", "#6E7440"), "About ½ cup, for 4",
  ["Stir the mayonnaise and chopped pickles together.",
   "Stir in the lemon juice and chill until serving."],
  ("1 week", None, "Mayonnaise sauces don't freeze."),
  "Mayonnaise with a little pickle juice.", "A pinch of dried dill and extra lemon zest."),
 ("lemon-mayo", "Lemon Mayo", ["Lemon", "Mayo"], "dips", ("seafood-09", 1, []), [],
  ("#F0E2A0", "#222A5C", "#C9A24A"), "About ⅓ cup, for 4",
  ["Stir the mayonnaise, lemon juice and garlic powder together. Chill until serving."],
  ("1 week", None, ""),
  "Mayonnaise and lemon only.", "Finely grated lemon zest and a pinch of sweet paprika on top."),
 ("garlic-lime-crema", "Garlic-Lime Crema", ["Lime", "Crema"], "dips", ("seafood-12", 1, []), [],
  ("#E5E3C2", "#3F5636", "#3E5A9E"), "About ¾ cup, for 4",
  ["Stir the sour cream, mayonnaise, lime juice, grated garlic and salt until smooth.",
   "Chill until serving."],
  ("3 days", None, ""),
  "Sour cream and lime only.", "A pinch of sweet smoked paprika stirred in."),
 ("garlic-sauce", "Garlic Sauce", ["Garlic", "Sauce"], "dips", ("chicken-16", 1, []), [],
  ("#F2EEE0", "#7A4A96", "#222A5C"), "About ¾ cup, for 4",
  ["Stir the sour cream, mayonnaise, grated garlic, lemon juice and salt together.",
   "Chill until serving."],
  ("4 days", None, "The garlic gets stronger overnight."),
  "Use ¼ tsp garlic powder instead of fresh.", "A drizzle of olive oil and a pinch of sweet paprika on top."),
 ("tzatziki", "Garlic-Cucumber Sauce", ["Cucumber", "Garlic"], "dips", ("chicken-19", 2, [5]), [],
  ("#E8EDDC", "#3E5A9E", "#6E7440"), "About 1½ cups, for 4",
  ["Grate the cucumber and squeeze it dry in a clean towel.",
   "Stir it with the sour cream, grated garlic, 1 tsp lemon juice and salt.",
   "Chill until serving."],
  ("3 days", None, "Squeeze the cucumber well or it gets watery."),
  "Skip the cucumber: sour cream, garlic and lemon.", "Use thick Greek yogurt and a pinch of dried dill."),
 ("caesar", "Caesar Dressing", ["Caesar"], "dips", ("chicken-25", 1, []), [],
  ("#EADFC0", "#222A5C", "#9A4A2A"), "About ¾ cup, for 4",
  ["Juice the lemon.",
   "Whisk the mayonnaise, Parmesan, 2 tbsp lemon juice, garlic, Worcestershire and pepper.",
   "Thin with a splash of water if thick."],
  ("5 days", None, ""),
  "Mayonnaise, Parmesan and lemon.", "Extra Parmesan and a few crunchy croutons."),
 ("honey-lemon", "Honey-Lemon Dip", ["Honey", "Lemon"], "dips", ("chicken-14", 2, []), [],
  ("#E8C25A", "#2B2433", "#3E5A9E"), "About ½ cup, for 4",
  ["Stir the mayonnaise, honey and lemon juice together."],
  ("1 week", None, ""),
  "Honey and mayonnaise only.", "A pinch of sweet paprika on top."),
 ("orange-dip", "Orange Dip", ["Orange", "Dip"], "dips", ("seafood-07", 1, []), [],
  ("#E8902A", "#4A3A8C", "#C9A24A"), "About ½ cup, for 4",
  ["Warm the marmalade with the lemon juice and soy sauce in the microwave 30 seconds.",
   "Stir until smooth."],
  ("2 weeks", None, ""),
  "Warm marmalade only.", "A squeeze of lime and a little honey."),
 ("donair", "Donair Sweet Sauce", ["Donair", "Sauce"], "dips", ("takeout-at-home-11", 1, []), [],
  ("#F4EFE2", "#9A3322", "#222A5C"), "About 2 cups, for 4",
  ["Whisk the evaporated milk, sugar and garlic powder until the sugar dissolves.",
   "Slowly drizzle in the vinegar while whisking; it thickens as you go.",
   "Chill."],
  ("4 days", None, "It doesn't freeze."),
  "Skip the garlic powder.", "A little more garlic powder and a dusting of sweet paprika."),
]

RANCH = [
 {"qty": 0.5, "unit": "cup", "name": "mayonnaise", "metric": {"qty": 125, "unit": "ml"}},
 {"qty": 0.5, "unit": "cup", "name": "sour cream", "metric": {"qty": 125, "unit": "ml"}},
 {"qty": 0.25, "unit": "cup", "name": "milk", "metric": {"qty": 60, "unit": "ml"}},
 {"qty": 1, "unit": "tsp", "name": "dried parsley"},
 {"qty": 0.5, "unit": "tsp", "name": "dried dill"},
 {"qty": 0.5, "unit": "tsp", "name": "garlic powder"},
 {"qty": 0.5, "unit": "tsp", "name": "onion powder"},
 {"qty": 1, "unit": "tsp", "name": "lemon juice"},
 {"qty": 0.25, "unit": "tsp", "name": "salt"},
 {"qty": 0.125, "unit": "tsp", "name": "black pepper"},
]
RANCH_GOES = ["chicken-14", "chicken-24", "chicken-20"]
# small additions a sauce needs on its own that its dinner keeps in another group
EXTRA = {"tartar": [{"qty": 1, "unit": "tsp", "name": "lemon juice"}]}
BANNED = ("mustard", "mushroom", "olives", "kalamata", "jalape", "cayenne", "sriracha", "hot sauce", "chili flakes", "fresh parsley", "fresh dill", "cilantro", "fresh basil")


def build(app):
    """Returns (sauces, problems)."""
    by_id = {}
    for f in glob.glob(os.path.join(app, "recipes", "*", "*.json")):
        cat = os.path.basename(os.path.dirname(f))
        if cat == "acura" or os.path.basename(f) in ("index.json", "categories.json", "prices.json", "sauces.json"):
            continue
        by_id[f"{cat}-{os.path.basename(f)[:2]}"] = json.load(open(f, encoding="utf-8"))
    out, problems, seen = [], [], set()
    for (sid, name, label, fam, src, used, col, makes, steps, keeps, basic, fancy) in S:
        if sid in seen: problems.append(f"sauces: duplicate id {sid}")
        seen.add(sid)
        if src:
            rid, gi, skip = src
            r = by_id.get(rid)
            if not r or gi >= len(r.get("groups", [])):
                problems.append(f"sauces/{sid}: source {rid} group {gi} missing"); continue
            items = [dict((k, v) for k, v in it.items() if k in ("qty", "unit", "name", "note", "metric")) for i, it in enumerate(r["groups"][gi]["items"]) if i not in skip]
            items += EXTRA.get(sid, [])
            frm, serves = rid, r.get("servings")
        else:
            items, frm, serves = RANCH, None, None
        for u in used + ([frm] if frm else []) + (RANCH_GOES if sid == "ranch" else []):
            if u not in by_id: problems.append(f"sauces/{sid}: unknown recipe {u}")
        text = json.dumps([name, items, steps, keeps, basic, fancy]).lower()
        for w in BANNED:
            if w in text: problems.append(f"sauces/{sid}: banned word {w!r}")
        at = {}
        for u in ([frm] if frm else []) + used:
            r = by_id.get(u)
            if not r: continue
            gs = [g["name"] for g in r.get("groups", []) if re.search(r"sauce|gravy|glaze|dressing|crema|mayo|\bdip\b|butter$", g.get("name", ""), re.I) and g["name"] not in ("Sauce", "Sauce & pasta", "Sauce and rice", "Meat sauce", "Cabbage and sauce")]
            if u == frm and src: gs = [r["groups"][src[1]]["name"]]
            gs.sort(key=lambda n: n.lower().endswith("butter"))  # a gravy or sauce before a seasoned butter
            if gs: at[u] = gs[0]
            else: problems.append(f"sauces/{sid}: no sauce group found in {u}")
        out.append({"id": sid, "at": at, "name": name, "label": label, "family": fam, "from": frm, "serves": serves,
                    "used": ([frm] if frm else []) + used, "goes": RANCH_GOES if sid == "ranch" else [],
                    "colour": list(col), "makes": makes, "items": items, "steps": steps,
                    "keeps": {"fridge": keeps[0], "freezer": keeps[1], "tip": keeps[2]}, "basic": basic, "fancy": fancy})
    # which dinners each spice blend goes in (from the blend's pairs), for the little jar on those recipes (#26)
    blend_in = {}
    for bid, r in sorted(by_id.items()):
        if bid.startswith("spice-blends-"):
            for p in r.get("pairs", []):
                blend_in.setdefault(p[0], [bid, p[1]])
    return {"families": [list(f) for f in FAMILIES], "sauces": out, "blendIn": blend_in}, problems
