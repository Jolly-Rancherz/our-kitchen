# Our Kitchen — project notes (read this first)

A couples cookbook for Corey and Faith: a static, offline iPhone home-screen web app (PWA), plain HTML/CSS/JS, no
framework and no build step besides `tools/build_index.py`.
Live: https://jolly-rancherz.github.io/our-kitchen/ (GitHub Pages, repo `Jolly-Rancherz/our-kitchen`, branch `main`).

## Versions (AK-6, 2026-12-07): real version numbers
Every update has a semantic version. The number is set by the size of the change:
- **Major (X.0)**: a drastic, whole-app change. 1.0 (the first opening), 2.0 (the big redesign: 15 parts, 114+ items)
  and 3.0 (Organized: every screen reworked, spice racks split, Settings in sections).
- **Feature (X.Y)**: a normal update: new features, a batch of dinners, a look pass. Minor goes up by one.
- **Fix (X.Y.Z)**: fix-only or polish-only. Adds a third number, nothing new to use.
Rules: oldest is 1.0 and numbers only go up (checked by `build_index.py`); `name` = "<version> <title>"; `kind` is
major, feature or fix; `was` is the old name ("Update 9.3", "2.0 update part 4"). **Entry `id`s never change**: the
"New in Our Kitchen" card shows when the top `id` differs from `state.seenWhatsNew`, so keeping ids keeps every
seen / unseen state exactly as it was. The Settings footer shows "version <name>"; Past updates shows each entry's
kind and former name. New entry: pick the next number by that size, add it at the TOP of `UPDATES`.
The old "2.4 Organized" had been one entry that grew; it is now two: 2.18 Easier to find (`u240-2026-11`, 2026-11-30,
the small first 2.4 release) and 3.0 Organized (`u240-2026-12`, 2026-12-07, the big rework; its id is unchanged, so
whoever already read it still has it read). Generated from `/workspace/cookbook/tools/ak6/` (spec.py, copy.py, apply.py).
Old code comments and the older sections of these notes still use the former names ("Update 9.3", "2.4 update"); use
the table to translate.

| Version | Date | Kind | Title | Entry id | Earlier called |
|---|---|---|---|---|---|
| 3.0 | 2026-12-07 | major | Organized | `u240-2026-12` | 2.4 Organized (the big rework) |
| 2.18 | 2026-11-30 | feature | Easier to find | `u240-2026-11` | 2.4 Organized (first release) |
| 2.17 | 2026-11-30 | feature | The pantry, drawn | `u230-2026-11` | 2.3 update |
| 2.16.1 | 2026-11-30 | fix | Faster updates | `u221-2026-11` | 2.2.1 update |
| 2.16 | 2026-11-30 | feature | The published-cookbook look | `u220-2026-11` | 2.2 update |
| 2.15 | 2026-11-30 | feature | A shorter Home, icons and fonts | `u210-2026-11` | 2.1 update |
| 2.14.1 | 2026-11-30 | fix | Nothing cut short | `u200p-2026-11` | 2.0 update · final touches |
| 2.14 | 2026-11-30 | feature | Remix and postcards | `u200o-2026-11` | 2.0 update · part 15 |
| 2.13 | 2026-11-30 | feature | Acura's vet notes and summer | `u200n-2026-11` | 2.0 update · part 14 |
| 2.12 | 2026-11-30 | feature | Planner, recipe box and taste map | `u200m-2026-11` | 2.0 update · part 13 |
| 2.11 | 2026-11-30 | feature | The budget ledger | `u200l-2026-11` | 2.0 update · part 12 |
| 2.10 | 2026-11-30 | feature | More of us on the recipe page | `u200k-2026-11` | 2.0 update · part 11 |
| 2.9 | 2026-11-30 | feature | Holiday menus | `u200j-2026-11` | 2.0 update · part 10 |
| 2.8 | 2026-11-30 | feature | Sauce swaps and jar labels | `u200i-2026-11` | 2.0 update · part 9 |
| 2.7 | 2026-11-30 | feature | Help at the stove | `u200h-2026-11` | 2.0 update · part 8 |
| 2.6 | 2026-11-30 | feature | You are here | `u200g-2026-11` | 2.0 update · part 7 |
| 2.5 | 2026-11-30 | feature | More on Home | `u200f-2026-11` | 2.0 update · part 6 |
| 2.4 | 2026-11-30 | feature | Prep screen, shelves and notepad | `u200e-2026-11` | 2.0 update · part 5 |
| 2.3 | 2026-11-30 | feature | A calmer Home you can arrange | `u200d-2026-11` | 2.0 update · part 4 |
| 2.2 | 2026-11-29 | feature | Recipe cards | `u200c-2026-11` | 2.0 update · part 3 |
| 2.1 | 2026-11-29 | feature | Spice Rack and Sauce Shelf | `u200b-2026-11` | 2.0 update · part 2 |
| 2.0 | 2026-11-29 | major | The big redesign | `u200a-2026-11` | 2.0 update · part 1 |
| 1.30 | 2026-11-25 | feature | The Kitchen Table | `u143-2026-11` | Update 14.3 |
| 1.29 | 2026-11-25 | feature | Crispy Fish Tacos | `u142-2026-11` | Update 14.2 |
| 1.28 | 2026-11-23 | feature | Holiday recipes | `u141-2026-11` | Update 14.1 |
| 1.27 | 2026-11-23 | feature | Breakfast and Spice Blends | `u140-2026-11` | Update 14.0 |
| 1.26 | 2026-11-23 | feature | Acura's twenty treats | `u137-2026-11` | Update 13.7 |
| 1.25 | 2026-11-23 | feature | The last twenty dinners | `u136-2026-11` | Update 13.6 |
| 1.24 | 2026-11-23 | feature | Another twenty dinners | `u135-2026-11` | Update 13.5 |
| 1.23 | 2026-11-23 | feature | Twenty more dinners | `u134-2026-11` | Update 13.4 |
| 1.22 | 2026-11-23 | feature | Twenty new dinners | `u133-2026-11` | Update 13.3 |
| 1.21 | 2026-11-23 | feature | More Christmas | `u132-2026-11` | Update 13.2 |
| 1.20 | 2026-11-23 | feature | Christmas arrives | `u131-2026-11` | Update 13.1 |
| 1.19 | 2026-11-23 | feature | Challenges and the date-night jar | `u127-2026-11` | Update 12.7 |
| 1.18 | 2026-11-23 | feature | Cooking together | `u126-2026-11` | Update 12.6 |
| 1.17 | 2026-11-23 | feature | Cooking, a little easier | `u125-2026-11` | Update 12.5 |
| 1.16 | 2026-11-23 | feature | The book closes | `u124-2026-11` | Update 12.4 |
| 1.15 | 2026-11-23 | feature | Our cooking calendar | `u123-2026-11` | Update 12.3 |
| 1.14 | 2026-11-23 | feature | Groceries by store | `u122-2026-11` | Update 12.2 |
| 1.13 | 2026-11-23 | feature | Search that forgives typos | `u121-2026-11` | Update 12.1 |
| 1.12 | 2026-11-23 | feature | A tidier Home | `u120-2026-11` | Update 12.0 |
| 1.11.5 | 2026-11-23 | fix | Every recipe, checked | `u112-2026-11` | Update 11.2 |
| 1.11.4 | 2026-11-22 | fix | A full check of every tab | `u111-2026-11` | Update 11.1 |
| 1.11.3 | 2026-11-22 | fix | Smoother Tonight's pick | `u110-2026-11` | Update 11.0 |
| 1.11.2 | 2026-11-16 | fix | A quick tidy-up | `u106-2026-11` | Update 10.6 |
| 1.11.1 | 2026-11-16 | fix | Little touches | `u105-2026-11` | Update 10.5 |
| 1.11 | 2026-11-16 | feature | Bookmarks | `u104-2026-11` | Update 10.4 |
| 1.10 | 2026-11-16 | feature | The scrapbook cookbook | `u103-2026-11` | Update 10.3 |
| 1.9 | 2026-11-16 | feature | The cookbook you can hold | `u102-2026-11` | Update 10.2 |
| 1.8.1 | 2026-11-16 | fix | Small fixes | `u101-2026-11` | Update 10.1 |
| 1.8 | 2026-11-16 | feature | A real cookbook | `u10-2026-11` | Update 10 |
| 1.7 | 2026-11-16 | feature | Edit and delete recipes | `u93-2026-11` | Update 9.3 |
| 1.6.1 | 2026-11-16 | fix | Pantry buttons fixed | `u92-2026-11` | Update 9.2 |
| 1.6 | 2026-11-16 | feature | Past updates and scratch cards | `u91-2026-11` | Update 9.1 |
| 1.5 | 2026-11-16 | feature | Basic, Classic and Fancy | `u9-2026-11` | Update 9 |
| 1.4.2 | 2026-11-16 | fix | Quiet updates | `u82` | Update 8.2 |
| 1.4.1 | 2026-11-16 | fix | A steadier launch screen | `u81` | Update 8.1 |
| 1.4 | 2026-11-16 | feature | Backup and a solid status bar | `u8` | Update 8 |
| 1.3 | 2026-11-16 | feature | Plan the week | `u7-2026-11` | Update 7 |
| 1.2.4 | 2026-11-16 | fix | Tabs that answer the first tap | `u61` | Update 6.1 |
| 1.2.3 | 2026-11-16 | fix | A better iPhone fit | `u6` | Update 6 |
| 1.2.2 | 2026-11-16 | fix | A taller tab bar | `u5` | Update 5 |
| 1.2.1 | 2026-11-16 | fix | Gliding sheets | `u4` | Update 4 |
| 1.2 | 2026-11-16 | feature | The Us tab and Acura's Kitchen | `u3-2026-11` | Update 3 |
| 1.1 | 2026-11-16 | feature | Cooking help and a smarter list | `u2-2026-11` | Update 2 |
| 1.0 | 2026-11-16 | major | Our Kitchen opens | `u1` | Update 1 |

## ABSOLUTE RULE: never reset or alter saved data
All personal data lives on each phone. An update must **never** wipe, reset, rename or rewrite it. Migrations are
add-only (new keys with defaults; never delete or change existing values). Change only what was asked.
Before every push, load the old version with realistic saved data, open the new version on top of it, and check
that every saved value survived (see `/workspace/cookbook/tools/preserve_*.mjs` for the pattern used so far).

## Files
- `index.html`: shell (splash, top bar, `#view`, tab bar, sheets, cook mode, welcome)
- `js/app.js`: the whole app (router, views, sheets, cook mode, storage, migrations, screen fit)
- `css/app.css`: theme + layout. Later "update N" blocks refine earlier rules; the iPhone fit is ONE block at the end
- `sw.js`: service worker. `VERSION` and the precache list are rewritten by the build script
- `recipes/<category>/NN-slug.json`: one recipe per file; `recipes/index.json` is GENERATED (don't edit it)
- `recipes/categories.json`, `recipes/prices.json`, `recipes/acura/` (dog treats)
- `assets/` (dish images, category tiles, Acura art, grain), `fonts/`, `icons/`, `vendor/` (receipt OCR, cached on use)
- Outside the repo (on the build box): `/workspace/cookbook/app_src/batch1.py`, `batch2.py` (recipe batch generators),
  `update2_data.py`, `acura_data.py`; test scripts in `/workspace/cookbook/tools/` (puppeteer, iPhone emulation)
- `tools/u9_levels.py`: the Update 9 Basic/Fancy specs, why notes and the recipe audit fixes, already applied to the
  JSON. Kept as a record; don't rerun it blind. **`app_src/acura_data.py` is older than Update 9: running it would
  rewrite `treats.json` without the levels, so edit `treats.json` directly instead**

## Build and deploy
1. `python3 tools/build_index.py` rebuilds `recipes/index.json`, checks the dislike list, sets the $/$$/$$$ and
   time tags, and **bumps the SW version** (a hash of the files). Run it after ANY change, or phones keep the old copy.
2. Test (saved-data preservation + iPhone emulation, including the 402×874 screen with an 812 viewport).
   Add the update's patch notes as a NEW entry at the TOP of `UPDATES` in app.js (see "Patch notes" below). That
   entry is also the version shown at the foot of Settings and drives the "New in Our Kitchen" card.
3. `git commit` and `git push` to `main`. Pages deploys in about a minute; check that the live `sw.js` shows the new `VERSION`.
4. Phones self-update: the new SW is applied only while the app is in the background (or on the next launch),
   never while it's on screen. A reload in view replays the splash and redraws all text, which reads as a jolt
   (Update 8.2). Leaving the app for a moment, or closing and reopening it, picks up a new version.

## Storage keys
- `localStorage["ourkitchen.v1"]`: the single state object (favourites, pantry, grocery, budget log, cooked,
  own recipes, photos, settings, Us/Acura data...). Collections are keyed by id with `updatedAt`, ready for sync.
- `localStorage["ourkitchen.weather"]`: cached London weather (safe to lose)
- `localStorage["ourkitchen.fit"]`: left by Update 5's removed switch. Now ignored; never delete it
- `sessionStorage["ok-scroll"]`, `["ok-updated"]`: transient (scroll restore and toast after a self-update)
- No IndexedDB and no other store: every photo (recipe photos, cooked-it photos, Acura's wall) is a JPEG data URL
  inside `ourkitchen.v1`
- Backups (Update 8 audit): Settings → Backup → Export writes `{ app, exportedAt, state, extra }`, where `state` is
  `ourkitchen.v1` byte for byte and `extra` holds every other `ourkitchen.*` key. iPhone: share sheet (files only) →
  Save to Files; elsewhere a download. Restore (Settings, or "Restore from backup" on the welcome screen of a fresh
  install) runs the same add-only `migrate()` as app start, writes the state as-is (no new `updatedAt`), puts back the
  `extra` keys and hides the welcome. Test: `tools/u8_backup.mjs` (4 MB of photos → export → empty profile → restore
  → every key identical; `FROM=old7` exports with the Update 7 build)
- Update 7 added (add-only) to the state: `plan` (week plan by date), `staples`, `priceLog` (last 12 receipt prices
  per item), `noteMeta` (who/when a recipe note was edited), `places`, `mystery`, `thanks`, `dateMenus`, `acura.photos`
  (640px JPEGs, max 30; all photos live in localStorage, so the phone's ~5MB limit applies)
- Update 9 added (add-only): `levels` (recipe id or `acura-<treat id>` → 'basic' | 'classic' | 'fancy', the last level
  used), `levelNotes` (id → level → { text, by, at }), `fancyNight` (id → 1), `bookmark` ({ h, y, at }: last recipe or
  treat page and scroll), `ourDish` ({ id, date, remind, at, seen }), `acura.paws` (treat id → time approved).
  Cooked entries made in Update 9 also carry `level`. The default timer sound for NEW installs is 'bell'; a saved
  pick is kept
- 2.0 added (add-only): `pins`, `stepPhotos` (part 11), `notTonight`, `familyBox`, `hmenu` (part 13), `fridgePhoto` (part 14), `bookSeen`, `recentQ`, `comfort` (part 15), plus `sauceSwap`, `buyLog`, `pinNote`, `cookSign` (parts 6–9)
- Update 9.1 added (add-only): `scratched` (recipe id or `acura-<treat id>` → time the first-time scratch card was
  revealed)

## Food rules (all recipes)
- No mushrooms, mustard or olives (olive oil is fine). The build script and the add-recipe form enforce this
- Few peppers. Not spicy, but well seasoned
- Herbs only as dried seasoning, never visible leaves or garnish
- Budget is $350–400 a month at No Frills. Price tags per recipe: `$` under $20, `$$` $20–30, `$$$` over $30
- **Every recipe needs all three levels** (Update 9). The recipe JSON as written is Classic. Add `levels.basic` and
  `levels.fancy` (`note`; `drop` item refs "g-i"; `add` [{ group, item }]; `stepNotes` { index: note }; `addSteps`;
  `costDrop` breakdown keys/labels; `costAdd` [{ label, amount }]; Fancy also needs `plating` [3 tips]), plus `why`
  ({ "g-i": one-line reason } for the 2–4 ingredients that matter most) and `fancyNight` (true for date-night dishes).
  Acura's treats need the same `levels` plus `levelCost` [basic, classic, fancy] and `why`, with dog-safe ingredients
  only (check `safety.foods`). `tools/build_index.py` refuses to build if any of this is missing.
- **Every recipe and treat needs a `funFact`** (Update 9.1): one short, true, checkable fact about the dish (treats:
  about dog nutrition), shown under the first-time scratch card. Also enforced by `build_index.py`.

## Locked style
Matte cream, navy, plum, lavender and gold. Cinzel plus an italic serif (Instrument Serif), Outfit for UI text. No
glow. **Never redraw the category tiles.** Keep the app uncluttered.

## Declined (don't build)
A names setting, a welcome tour, a help page, an accessibility check, a tile redraw, dinner bingo, sunset auto dark mode.
Anything that repeats an existing feature: a dice button (Spin the wheel / Surprise me), a second season decoration
(the seasonal layer), a second milestone badge (Badges). Extend the existing feature instead.

## Not built yet
- Faith sync (data is per phone; the state shape is ready for it)
- Recipes: 21 of the 101 planned are in; **80 still to add** in small batches (`app_src/batch*.py` pattern), each
  with all three levels (see Food rules)

## iOS 26 "strip", the status bar and the tab bar (Update 6.1 + Update 8)
On iOS 26.1+ with `apple-mobile-web-app-status-bar-style=black-translucent`, a home-screen app is drawn from the top
of the screen, but the viewport is one status bar short (iPhone 16/17 Pro: screen 874pt, viewport 812, insets 62/34).
WebKit fills the 62pt strip below with the **body** background colour. It does not draw page content there and does
not deliver taps there: Corey's 4:08 PM welcome screenshot (refs/u61-welcome-phone.jpg) shows the collage stopping at
exactly 812pt although the image continues.
- Update 4: bar ended at 812pt (centred content, looked high). Update 5: shell stretched by 62pt + switch (too low).
- Update 6 grew the shell to 840pt. That put the lower half of every tab (the labels) below 812pt, where taps are
  lost, so tabs often needed several taps; it also cut the welcome card. Removed in 6.1.
- Update 6.1: `fitScreen()` only marks `html.strip`; the shell stays inside the 812pt viewport. In strip mode the tab
  icons (25px) and labels sit at the foot of the bar (labels end at ~807pt), the body is the tab-bar colour (or the open
  layer's colour) so the bar's colour runs to the physical edge, and every tab's hit target is the full column × the full
  58pt bar (754–812pt), clear of the home-indicator gesture zone. The welcome card is edge to edge at the bottom and its
  cream continues into the strip. The gap from the labels to the home-indicator pill (~54pt) cannot be smaller
  without moving the icons into the dead zone. Settings shows a diagnostics line (screen, view, safe areas, strip).
- Update 8 (Corey said yes): `apple-mobile-web-app-status-bar-style` is now `default`. iOS reads it only when the icon
  is added, so there are two kinds of install, told apart by `fitScreen()`:
  - old install (black-translucent; Faith until she re-adds): top safe area 62 = the gap → `html.strip`, the exact
    6.1 layout above (pixel-identical, checked with tools against the Update 7 build)
  - new install: the view starts below a solid status bar (tinted by `theme-color`, which `applyTheme()` sets to the
    header colour: navy, or brown on Acura's tab) and reaches the bottom edge; top safe area 0, bottom 34 →
    `html.solid`: each tab runs to the bottom edge (all tappable), labels end ~11pt above the home-indicator pill
  - launch images (`tools/u8_launch.mjs`) centre the wordmark under the status bar, where the splash sits now
  - Emulation: `tools/u4_env.mjs` `mode: "solid"` (real `env()` insets via CDP `Emulation.setSafeAreaInsetsOverride`)
- The splash wordmark is sized in px (index.html), never rem: Bigger text must not enlarge it, or it jolts from the
  regular-size launch image to a bigger splash on every launch (fixed in 8.1)
- Re-adding the icon deletes that install's storage: always Export first, then Restore in the new install.

## Smoothness rules (Update 6)
- `render()` never replays the screen-enter animation, keeps the scroll position, and keeps the tapped control under
  the finger (scroll anchor). The enter animation only runs on real navigation (`animateView`).
- Home search only swaps `#homeBody` (120ms debounce). The input is never recreated, and result cards are reused.
- Sheets with tabs update only their panel (Ideas has a fixed height). Photo stamps and cook mode update in place.

## Update 7: where things live (no new tabs)
- Recipes tab: filter "Ready to make now" (Our pantry group); thank-you note card at the top; nudges for prep ahead
  (tomorrow's planned dinner, thaw reminders), weather dinners and Fridge-clear Friday; Ideas sheet = Surprise me
  (time/budget/mood limits), Mood, Fridge clear, In season (Ontario, monthly), While-you-wait, Weather, Wish list.
- Recipe page: "Acura's share" (pup-safe leftovers), swaps on every ingredient (rules: no mushrooms/mustard/olives),
  notes show who edited them and when, "Rate together · in secret" then reveal (also in More).
- Cook mode: next-step preview under each step; our notes on step 1 and in the ingredients panel.
- Grocery tab: aisles in No Frills walking order; "Plan the week" (7 dinners → one merged list, pantry "Have it"
  unticked); "Staples" (editable, add in one tap); receipt review flags prices that jumped (≥20% and ≥$0.50).
- Settings → receipt prices: "See" lists the last price of each item.
- Us tab: Mystery meal, Thank-you jar, Date-in menu (`#/menu`, one per month, shuffle), Places we love (`#/places`,
  with the closest home recipe), keepsake printable cookbook (`#/keepsake`, from Our story; on iPhone Share → Print).
  Badges: 6 new (week planned, thank-you, mystery, 3 places, date-in, Acura photo).
- Acura tab: "Can Acura eat this?" search (`recipes/acura/treats.json` → `safety.foods`), Acura's photo wall.

## Update 9: where things live (no new tabs)
- Recipe page: Basic / Classic / Fancy switch under the stats (`levelBar`; remembered per recipe, with "How was
  Fancy?" notes and "Make it with what I've got", which picks the richest level the pantry covers). Levels are
  applied by `applyLevel()`, which keeps each ingredient's original "g-i" key, so ticks, swaps and the grocery list
  keep working. Price pill and Money section follow the level (`levelCost`). Fancy adds a plating card. Ingredients:
  ⓘ why-it-matters note, and a spice backup line under a spice the pantry has as out or low (`SPICE_BACKUP`).
- "Fancy night" chip in the plan row: the recipe then always opens on Fancy.
- Swipe left/right on a recipe or treat page turns to the next/previous one in the same category ("N of M" on the
  kicker). Turn engine: `initPageTurn` (transform only, ~400ms, never from the left 28pt edge, sliders, scroll rows
  or the level switch; vertical scroll wins unless the move is clearly sideways). Reduced motion: no animation.
- Home: gold bookmark ribbon (last recipe/treat page, reopens at the same scroll), "Our dish" card the week of its date.
- (Update 9 also shipped a dice button, a Home season mark and quiet 10/25/50 badges. They repeated existing features
  that had been declined as duplicates, so 9.1 removed them; see the 9.1 section.)
- Hero: "Cooked ♥ N×" ink stamp (treats: "Baked"). Our dish: More → Our dish (pill on the page, heart on cards).
- Timer: 7 sounds (Settings → Timer alarm, or the Alarm button in cook mode), rings louder every 2.6s for ~30s with a
  pulsing banner and Stop. iPhone: sound only while the app is open (no background alarms for web apps); while it
  rings the audio session is set to playback so the silent switch doesn't mute it (iOS 16.4+).
- Acura: levels on every treat, paw of approval (approved treats sort first, "Acura approves" on the card).
- Status bar: `#topbar` is `position: sticky` so iOS 26 colours the status bar from the header itself (brown on
  Acura's tab, navy elsewhere), instead of the page colour.
- Tests (on the build box, `/workspace/cookbook/tools/`): `u9_smoke.mjs` (every feature), `u9_preserve.mjs` (Update 8.2 → 9 on the same phone, backup
  restore both ways), `u9_shots.mjs` (previews), `/tmp/pw/smooth9.mjs` (WebKit/Chromium frame timing).

## Update 9.1: patch notes history, scratch card, no doubles
- **Patch notes** (rule): `UPDATES` in `js/app.js` is THE one list of patch notes, newest first, strict JSON between
  `/* UPDATES:BEGIN */` and `/* UPDATES:END */`. Each entry: `{ name, version, title, id, date: "YYYY-MM-DD", kind, was, intro, notes: [[heading,
  text], ...] }` (see "Versions" at the top), written in friendly plain words. Every future update adds ONE entry at the top; nothing else to bump
  (`APP_UPDATE` and `WHATSNEW_ID` come from the top entry; a new `id` shows the Home card again). `build_index.py`
  checks it is valid, complete, unique and newest first. "See what's new" opens the top entry, with a small "Past
  updates" link under it: one-line rows (name + date, all updates so far shipped on 2026-11-16) that open in place.
- First-time scratch card (#107): on a recipe never cooked (treat never baked), above the level switch.
  `scratchCard`/`bindScratch`: a canvas of matte gold foil over the `funFact`; scratched past half, it fades and
  `state.scratched` remembers it. The card disappears once cooked. The fact is real text under the canvas
  (screen readers read it). The card is in `NO_TURN` so scratching never turns the page.
- No doubles: the dice (Spin the wheel and Surprise me already pick a random dinner), the Home season mark (the
  seasonal layer #21/#30 — snow, October pumpkin, Valentine's and anniversary hearts — is the one season system) and
  the quiet 10/25/50 badge (milestones/Badges already cover 10, 25 and 50 dinners, with their toast as before) were
  removed. `checkMilestones` is back to its Update 8 form.
- Tests (build box): `u91_shots.mjs` (What's new, Past updates, scratch → reveal → remembered, hidden once cooked,
  Acura), `u9_preserve.mjs` with `OLD=old9` (Update 9 → 9.1) and the default (Update 8.2 → 9.1).

## Update 9.2: pantry buttons hotfix
- Cause: Update 9 added a recipe-level `setLevel(id, k)` while the pantry already had `setLevel(key, name, cat,
  level)`. Both are top-level function declarations in the same scope, so the later one silently replaced the pantry's:
  Lots / Have / Low / Out wrote a junk `state.levels[<pantry key>] = <item name>` and never changed the stock. The
  recipe one is now `setRecipeLevel`. Leftover junk keys in `state.levels` are inert (only read by recipe id) and are
  left untouched (no saved-data changes).
- Acura status bar (still blue on Corey's iPhone 17 Pro, iOS 26, installed with status-bar-style `default`): iOS 26
  home-screen apps ignore live `theme-color` changes and tint the solid status bar from the `<html>` background. `html`
  is `background: var(--bar)`, but Acura's `--bar` was only set on `body.acura`, so `<html>` stayed navy. `applyTheme`
  now mirrors the class onto `<html>` (`html.acura` brown / dark brown). `theme-color` is still updated for older iOS.
  Not testable off-device; if it is still blue, the only other route is status-bar-style `black-translucent` (needs a
  re-install from the home screen).
- Rule: one name per top-level function in `js/app.js`; `build_index.py` fails the build on a duplicate.
- Test: `/tmp/pw/taps92.mjs` (WebKit, touch taps on every tab with saved data; `BASE=old91` reproduces 9.1).

## Update 9.3: edit + delete meals, calm start-up, steady level switch
- Launch flash: the launch image (what iOS shows first) is navy with cream words, but in the light theme the splash
  painted cream on its first frame — a full-screen navy-to-cream flash. In the home-screen app the splash is now
  always the launch navy (inline styles in index.html, `@media (display-mode: standalone)`), then fades as before.
  Also, the weather arriving 1.5 s after start redrew all of Home and pushed everything down; now `#wxLine` always
  holds its one line and `loadWeather` only changes its text.
- Image shake: a level switch (and servings, Fancy night, paw…) redrew the whole recipe with innerHTML, so WebKit
  re-created and re-decoded the photo (a blank frame). `render(html, page)` now patches the DOM when the same page is
  drawn again (`patchChildren`/`patchNode`): unchanged nodes stay, the photo node is never replaced, scroll stays.
  Rule: bind recipe/treat page handlers with `el.onclick =`, not addEventListener (a patched node keeps its listeners).
  `.pill.price` has a fixed width so $ / $$ / $$$ never re-wrap the pills.
- Edit recipe (`viewEditRecipe`, `#/add/<id>`; Add a recipe stays `viewAdd`): rows per ingredient (amount, unit,
  "name, note") and per step, add/remove, plus Basic / Fancy extras for built-ins. Built-in edits are overrides in
  `state.edits[id]` with `refs: 1`: every item keeps its original `ref` (new items `n…`), steps keep `sref`, a level's
  extras go in `lvAdd`. So ticks, why notes, step links, level drops/swaps/step notes, pantry matching (`pantryFor`),
  the missing-ingredients sheet, grocery list, search and the pantry catalog (`bookSummary`) all follow the edit.
  Cost: live receipt prices unless the total was changed. "Reset to original" (confirm) deletes the override (kept in
  `state.versions`, undo toast). Edits saved before 9.3 (no `refs`) still work as before (no levels).
- Delete meal: last item of the hold menu (and the recipe's More menu), quiet red, confirm sheet like Reset everything.
  Built-ins: `state.deleted[id]` (new, add-only); `allRecipes()` drops them, so lists, wheel, plans, page turns, N of M
  and Surprise me all lose them; Settings → Deleted recipes → Restore. Our own recipes are deleted for real.
  Acura's treats have no hold menu, so no edit/delete there.
- Tests: `/tmp/pw/ed93.mjs` (hold menu, delete/restore, own delete, legacy edit, full edit flow through levels,
  pantry, search, missing sheet, grocery, reset), `lv93.mjs` (same photo node, no movement, scroll kept),
  `launch92b.mjs` (one Home render), `splash93.mjs`, `taps92.mjs`, `u9_smoke.mjs`, `u9_preserve.mjs OLD=old92`.

## Update 10: the cookbook
- Paper: `body::before` is a fixed, tap-through sheet (z 45, under the header/tab bar) with a spine gutter on the
  left, edge darkening (radial deckle + right edge) and a faint long-fibre SVG texture over the existing grain.
  Plain alpha, no blend modes (cheap to composite while scrolling and turning). Dark theme: shadows only.
- Chapters: `#/c/<slug>` opens on a chapter divider (`.chapter`: "Chapter I…" from the category order, gold `ORN`
  rules). `chapterList(cat)` = chapter page + recipes in book order is the flip order for both, so you swipe from the
  divider into recipe 01 and back. "N of M" counts recipes only.
- Flourishes: `ORN` (gold ornamental rule) under the recipe stats; a Cinzel drop cap on every recipe/treat lead;
  photos framed as printed plates (`.hero .tile` cream mat + gold hairline + soft shadow, matte filter; card thumbs
  framed with outset shadows and `align-self:start`).
- Page turn: still follows the finger (rotateY from the spine, transform only). New `.curl` shade inside the turning
  page whose opacity tracks the turn (darkens toward the lifting edge, ends in an edge shadow) — opacity only, no
  box-shadow. New page settles in 120 ms. Test: `/tmp/pw/flip10.mjs` (synthetic 60 Hz touches in WebKit: frame gaps,
  settle time, chapter flips, cancel cleanup, taps pass through the paper); `flip10b.mjs` at DPR 1 vs `BASE=old93`.

## Update 10.1: fixes
- Scratch card revealed by a level switch (9.3+): the DOM patch copied attributes from the fresh markup, which has no
  canvas width/height, so the live canvas was resized — and a resized canvas is wiped. `patchNode` now leaves a canvas
  untouched. Test: `/tmp/pw/scr101.mjs` (foil coverage after Basic/Fancy/Classic on a treat and a recipe).
- Fit: audited every recipe, treat and main screen at 402 px and 360 px (Display Zoom), Bigger text on/off
  (`/tmp/pw/clip10.mjs`, `clip10w.mjs` with W=360). Only narrow screens clipped (header title, Acura bone words).
  Root fixes in the "update 10.1: fit" CSS block. Title block: line-height 1.06, contained drop cap.
- The full cookbook shipped in Update 10.2.

## Update 10.2: our cookbook (book mode)
- Entered only from Home's gold book icon (top left, `.bookbtn`, the gear's line style). Routes `#/book/<part>`:
  `cover` (the welcome design, no name picker), `title` (the splash: OUR KITCHEN, Corey ♥ Faith), `about`,
  `contents` (tappable, page numbers), `c/<slug>` chapter plates in Home's tile order (`bookCats()`), `r/<id>` and
  `t/<id>` printed read-only recipe/treat pages (Classic, as written), `c/acura` last, `back`. `bookPages()` is the
  one continuous flip order (turnList uses it for any `#/book/` hash), page numbers come from it.
- `body.book` (set by the router for `#/book` only) hides the header and tab bar; the page sits on the navy cover board
  with a curved fore-edge, page thickness (hard-edged stacked shadows), a deeper spine gutter and full-page grain;
  `#bookX` is the one small close control. The app never opens inside the book: a cold start on `#/book…` goes Home.
- In-app recipe swipes are recipes only, stopping at the ends of a category (`chapterList`). The in-app category page
  keeps its chapter header but is not a swipe page.
- Test: `/tmp/pw/book10.mjs` (opens from the icon, chrome hidden, 40 pages cover → back by finger swipes, close,
  in-app swipe stops at the category end, scratch foil intact, never the launch state).

## Update history
| Update | Commit | What |
|---|---|---|
| 1 | c73371c, 922aac2 | App + Mom's potato soup; batch 1 (10 recipes) |
| 2 | 1d1978e | Cooking help, grocery + receipt scan, ideas, our story, extras |
| – | 8784ec7 | Budget: no double counting after a receipt scan |
| 3 | 4fd37a7 | 10 recipes, Us tab, Acura's Kitchen, app shell, self-update |
| 4 | 731d494 | Gliding sheets, first iPhone fit, no tap flash |
| 5 | 8b12ea6 | Tab bar stretched into the strip + switch (too low; replaced) |
| 6 | see `git log` | Middle-ground tab bar fit (no switch), splash fit, no shake on taps, smooth search, wheel re-spin fix, notes |
| 6.1 | see `git log` | Shell back inside the viewport (tabs fully tappable), bigger tab icons, edge-to-edge welcome card |
| 7 | see `git log` | Week plan, staples, price memory, prep ahead, swaps, notes, places, mystery meal, thank-you jar, date-in menu, keepsake, secret rating, Acura search/share/photo wall, weather/Friday/season/surprise ideas, ready filter, badges |
| 8 | see `git log` | Solid status bar for new installs (no strip; old installs keep 6.1), backup audit: Export/Restore complete and byte-identical, Restore from the welcome screen |
| 8.1 | see `git log` | Splash wordmark no longer jolts small→big on launch with Bigger text on |
| 8.2 | see `git log` | Self-update never reloads in front of you (it was the remaining open/return jolt); first frame verified in WebKit |
| 9 | see `git log` | Basic/Classic/Fancy levels on every recipe and treat, spice backups, make it with what I've got, why notes, Fancy night, level notes, cost by level, page-turn swipe + dice, bookmark ribbon, cooked stamp, louder timer with sounds, paw of approval, our dish, seasonal accent, quiet badges, recipe audit, Acura status bar brown |
| 9.1 | see `git log` | Past updates in What's new (one patch-notes list), first-time scratch card with a fun fact, dice / Home season mark / quiet badges removed as duplicates |
| 9.2 | see `git log` | Pantry Lots / Have / Low / Out buttons work again (duplicate function name from Update 9); Acura status bar from the html background |
| 9.3 | see `git log` | Edit recipe + Delete meal (hold menu), no launch flash, steady photo on level switch |
| 10.2 | see `git log` | Our cookbook: full-screen book from Home's book icon, cover to back page |
| 10.1 | see `git log` | Scratch card no longer revealed by level switch; narrow-screen fit fixes |
| 10 | see `git log` | Cookbook look: paper, chapter pages, ornaments, drop caps, plate-framed photos, shaded page curl |


## Update 10.3 — scrapbook cookbook (2026-11-16)
- Cover = the welcome screen (shares `#welcome .cover/.panel` CSS with `.bk-cover`; edge to edge via `#view.bk-cover-on`; grain + season layer hidden on it via `body.bkcover`).
- Scrolling: `bookScrollFit()` measures each book page after render (and on resize); a page that fits gets `#view.noscroll` (overflow-y hidden + overscroll-behavior none). Full-page designs (cover, title, dedication, back) are `.bk.bk-fixed` (height 100%), and `body.book #view` has no bottom padding, so they are exactly one page and centre perfectly.
- The book always uses its own cream paper palette (`body.book` overrides the theme vars), whatever the app theme; the router no longer adds `body.acura` inside the book (`acuraLook`).
- Per-chapter accents: `BOOK_ACC` / `bookAcc()` → `--acc` on `.bk[data-ch]` (divider wash, `.bk-tab` page tab, ornaments, ingredient card top). Acura = browns + paw trail + paw sticker.
- Scrapbook pieces (all in margins / own blocks, never over text): `.bk-plate` taped tilted photos (`tl`/`tr` by page parity, occasional caption), `.bk-card` recipe-card ingredients, `.bk-dots`, `.bk-stamp`, `.bk-index` contents card, `.bk-scrap`, chapter `.bk-sticker` (the category tile).
- New pages: `#/book/dedication` (after title; shows the anniversary if set) and `#/book/together` (before back; tally of cooked dinners). `bookMargin(id)` = read-only handwritten notes from `cooked`, `ratings`, `favBy`, `loveNotes`, `notes`/`noteMeta` (Corey navy ink, Faith plum). The book never writes saved data.
- Font: `fonts/Caveat.woff2` (OFL, latin) for handwriting, precached automatically.

## Update 10.4 — book bookmarks (2026-11-16)
- New additive key `state.bookBookmarks` (page key like `r/chicken-01`, `c/seafood`, `about` -> ts); added to migrate's object-key list, so old saves and backups get `{}`; exported/restored with the whole state.
- `.bk-rib#bkRib` ribbon at each book page's top edge (right:62px, clear of ×); tap toggles in place (class only, no re-render); it's in `NO_TURN` so it never starts a page turn. Cover/title show a `.pull` ribbon (when bookmarks exist) with the page number that jumps to the newest bookmark.
- Contents card: "Bookmarked" list (`bkMarks()`, newest first, max 8) + `.mini-rib` on chapter rows holding a bookmark. Separate from the app's Home ribbon (`state.bookmark`).

## Update 10.5 — Recipes tab polish (2026-11-16)
- Weather now rides on the greeting line (`.greet` + inline `#wxLine`, one line with ellipsis; `wxLine()` returns ' · 1°C cloudy' or '' so the line never moves when it arrives). The old separate weather row and its mood words are gone from Home (weather dinner nudges unchanged).
- Tonight's pick: photo fades in (`img.in`), swipe the card left (touch, horizontal only, `touch-action: pan-y`; `.pick-card` in NO_TURN) = the existing Not tonight; Let's make it opens the recipe straight away with a ✓ toast.
- Pick + quick buttons are a 2×2 grid of equal 44px buttons, one-line labels; fine gold dividers between Home sections (`#homeBody>.sec+.sec::before`).
- Book: the welcome-style cover page is removed; `#/book/title` is the front cover and page 1 (old `#/book/cover` links redirect). The latest-bookmark pull ribbon lives on the title page. Page numbers come from `bookPages()`, bookmarks are keyed by page name, so nothing else changed.

## Update 10.6 — sweep (2026-11-16)
- Sweep: all tabs + Settings + a recipe at 360/393/430pt, Bigger text on/off, WebKit: no JS errors, no horizontal overflow, saved data unchanged (only updatedAt/recent from viewing).
- Tabular numerals for `.amt`, pills and buttons in the main view.

## TODO (after the Sunday usage reset)
- Pantry: bigger tap targets on the Lots/Have/Low/Out segments; empty-state line when a filter shows nothing.
- Grocery: subtle progress line (x of y ticked) on the trip card; tidy the "Swipe right to tick" hint.
- Budget: align the month's cooked list amounts in one column; gentle empty month state.
- Us: even spacing on the stat tiles; date-night card tap target.
- Acura: Treat jar empty state copy and spacing; chip row alignment.
- Frame-time re-test of book page turns and Home swipe on a real iPhone; check "Your page" sits right under the new greeting.

## Update 11.0 — Tonight's pick swipe (2026-11-22)
- Causes: (1) Home's pull-to-refresh started on any downward drift, so a sideways swipe that drifted down pulled the page down and could refresh Home mid-swipe (navy flash + new pick); (2) Not tonight redrew all of Home, and render() kept the tapped button anchored, so a title wrapping differently scrolled the page; (3) the new photo loaded after the swap, showing the navy card (plus a duplicate 10.5 fade on top of the global `img.ld` fade).
- Fixes: pull-to-refresh only engages for clearly vertical pulls; the pick changes in place (`advance()` in viewHome: slide out, swap text + a pre-decoded `<img>` element, slide in; next pick chosen and decoded ahead); swipe locks direction on the first 8px and preventDefaults only once horizontal; the 10.5 `.in` fade removed (the global `.ld` fade covers it).
- Test kit now lives in /workspace/pwtest (playwright + webkit; `a0b.mjs` swipe repro, `pres.mjs` saved-data + real Restore round trip). Local server: `python3 -m http.server 8770` in /workspace/serve (our-kitchen -> app symlink).

## Update 11.1 — Phase A rundown (2026-11-22)
- Full passes with /workspace/pwtest/crawl.mjs (every route incl. book, every view/topbar button and one level into each sheet: ~232 taps per config) at 360/393/430pt × Bigger text on/off × light/dark, plus gest.mjs (pull-to-refresh, tab switches frame by frame, in-app recipe swipe both ways, edge back, grocery swipe-tick, the whole book 41 pages by swipe) and a0b.mjs (pick swipe). Final pass: no JS/console errors, no overflow, no empty/faded frames, no scroll jumps.
- Fixed: the pick card could widen the page mid-slide (`.sec.pick{overflow-x:clip}`); two-up button rows wrapped at 360 + Bigger text (nowrap + smaller font in html.big); Budget header actions wrapped ("+ Add", nowrap).
- Polish (TODO list): Pantry stock buttons 40px tall, per-filter empty states; Grocery trip card "x of y in the cart" bar, shorter swipe hint; Budget friendlier empty month. Us/Acura reviewed: nothing worth changing (stat tiles and date-night row already even/full-width; treat jar empty state already reads well).
- Read-aloud: `bestVoice()` ranks English voices (Siri > Premium > Enhanced > neural/natural > known good iOS names; en-CA > en-US > en-GB > en-AU; novelty voices excluded), re-ranked on `voiceschanged`; rate unchanged (0.98). Note iOS doesn't expose Siri voices to web pages; Premium/Enhanced only if downloaded in Settings › Accessibility › Spoken Content › Voices.

## Update 11.2 — Phase B recipe triple-check (2026-11-23)
- Every recipe (21) and all 6 Acura treats read line by line: amounts at Basic/Classic/Fancy, step order, plan-ahead, times, temps, doneness, wording, food rules, dog safety.
- `tools/audit_recipes.py` = objective checker (food-rule words, °C/°F pairs, item↔step uses, level refs, cost sums, safe temps, timers vs prep+cook, missing fields, Acura unsafe words). Its 20 remaining findings are reviewed false positives (dried-herb context, Acura warning texts, the tacos "not cayenne" note).
- Content fixes: lasagna "hot sauce" → "warm sauce", rest step trimmed; teriyaki swap temp; doneness added (potato soup, broccoli cheddar, mac and cheese); chicken parm sheet-pan wording; creamy garlic duplicate salt note removed; orange chicken juice wording; potato soup trims; broccoli Fancy °F added; beef stew cook 165 min; alfredo cutlets 4–5 min a side + Fancy toast butter listed; meatball panade wording; salmon to 70°C (158°F) per Health Canada.
- Scaler (`fmtQty`): whole eggs/cloves/slices/strips; tsp→tbsp→cup on kitchen fractions; ⅛ cup → 2 tbsp, <1 tbsp → tsp; ≥1000 g/ml → kg/L; plural follows the number shown ("1 clove", "1 can"). Checked with pwtest/scale2.mjs: all 21 recipes × servings 1/3/7/10 × Basic/Classic/Fancy.
- `nameFor(name, amt)`: a bare count of 1 (or a lone fraction) reads singular in the list and the step 'uses' line. Items whose note describes the full recipe (`~550 g`, `1 box`, `juice of ½`, …) carry `"asWritten": true` in the recipe file; when servings differ from the base the note gets " (as written)". 28 items flagged (recipe files only, no saved data).

## Update 12.0 — layout refresh (2026-11-23)
- Home order is now: greeting + search → Tonight's pick → idea tiles → nudges / In the fridge → **Categories** (tiles untouched, just moved up) → Favourites → Recently cooked → Recipe of the week → Recently viewed → Contents (now `<details class="sec toc-fold">`, closed by default; patchNode keeps it open across in-place redraws) → Guides.
- Idea shortcuts: `.quick` is one row of three `.qt` index-card tiles (Spin the wheel, What can we make?, More ideas). The old "surprise me · mood · fridge clear · in season" caption lives inside the More ideas sheet only.
- Scrapbook touch (main app, much lighter than the book): `.lead.hand` (Caveat) for the page notes under tab titles (10 pages), the "…'s pick tonight" line in Caveat, washi tape (`.pick-card .im::before/::after`, `.wkcard .im::after`). Palette, fonts and category tiles unchanged.
- Before/after previews: app_preview/u120-before-*.png, u120-after-*.png, u120-before-home-strip.png, u120-after-home-strip2.png, u120-after-home-dark.png.

## Update 12.1 — quick wins (2026-11-23)
- Typo-tolerant search: `fuzzyHas(hay, w)` + `editWithin(a, b, k)` (bounded Levenshtein). Exact substring first; from 5 letters one typo, from 8 letters two, against whole words or word starts. Used by the plain search and the "a + b" ingredient search.
- Tab tap animation: `tabpop` spring on the active tab icon + `tabbar` draw-in of the gold bar (off under reduced motion). Runs only when the tab becomes active.
- Already there and re-verified (pwtest/t121.mjs): per-tab scroll memory (`scrollMem` restored on `dir === 'tab'`), tap the active tab → smooth scroll to top.
- Photos: all 63 are already WebP. AVIF was measured at only 18% smaller (2.77 → 2.27 MB) and would mean a second copy of every photo in the offline cache, so we stayed on WebP.
- iPhone 16 Pro (402 × 874) added to the crawl configs.

## Update 12.2 — grocery: store, prices, tax, in-store (2026-11-23)
- New saved fields (additive only): `settings.store` (default 'nofrills') and `storePrices` (storeId → pantryKey → { price, date, name, src }). `migrate()` fills both; existing `prices` / `priceLog` untouched.
- `STORES`, `curStore()`, `storeName()`. The kicker reads "<Store> run". `#gStore` select in `.storebar` with the Flyer chip (`flippLink(store)` = `https://flipp.com/action?command=query&text=…&type=search`; flipp.com's AASA lists `/action`, so on iPhone it opens the Flipp app if installed, otherwise flipp.com) and the Receipt chip (old Scan receipt button moved here).
- `priceOf(key)`: this store's remembered price → latest receipt price (any store) → typical No Frills pack (recipes/prices.json). Receipt save also calls `rememberStorePrice(key, price, name, 'receipt')`. The item sheet entry saves 'entry' and logs the price.
- HST: `TAXABLE` keyword guess (paper/cleaning/personal care/candy/chips/pop/pet/etc.) × 13%, only on priced items; unpriced taxable items are counted in words. Always labelled "an estimate".
- In-store mode (`ui.instore`, session only): `.instore` big rows and ticks, its own wake lock `storeLock` (re-requested on visibility, released on Done or when leaving #/grocery). `forgotCard()` = pantry low/out + staples not already on the list (ticked or not), max 10, tap to add.
- Hold a row (`longPress`, 520 ms, cancels on 8 px move; contextmenu on desktop) → `openGroceryItem`: recipes that use it (pantry key or a loose singular-name match), price at this store + other stores, Find on Flipp.
- Scrapbook touch on Grocery: handwritten lead, a tape strip on the trip card, store tools grouped in one bar.

## Update 12.3 — cooking calendar + .ics (2026-11-23)
- Route `#/calendar(/YYYY-MM)` → `viewCalendar` (tab: Us). Month grid is Sunday-first (`calWeekStart`; the older Monday `weekStart` is for streaks and is untouched). `.cday` shows a gold dot per cooked dinner (max 2) or a ring for a plan; today has a gold border and a handwritten number. Week view (`ui.calMode`) has one `.cwrow` per day: cooked entries with hats, or the plan with "start by".
- Swipe (direction-locked, ignores 26 px edge starts) or ‹ › to change month/week, with a short translate slide-in (no opacity, so no flash). "Back to today" chip.
- `planOn(iso)`: today/future → `plannedFor`; past → `state.plan`. `cookedOn(iso)` = `realDinners()` that day.
- Day sheet `openCalDay`: cooked list (recipe links, who, cost); for today or later, a plan select that writes the same `state.plan` / `state.tonight` shape as Plan the week.
- `.ics` (`buildIcs`/`exportIcs`): one VEVENT per planned dinner, DTSTART = start-cooking time (dinnerAt − total − 5 min), DTEND = dinner, floating local time, a VALARM at start, and a −20 h VALARM when `thawLine()` says something needs thawing. Delivered with Web Share (files) when available, else a download. Buttons: week plan sheet "Add to my calendar" and the calendar week view.
- Links: Us → "Our calendar" tile (first in Just for us), week plan sheet → "Open our calendar", Year in review → "See YYYY day by day" (busiest month), calendar → "Our YYYY in review".
- Us scrapbook touch: `.lead.hand` line, washi tape on `.sigcard`.
- crawl.mjs now includes #/calendar and #/calendar/2026-01.

## Update 12.4 — book: close, sounds, lamp, envelope, firsts, doodles (2026-11-23)
- New saved fields (additive only): `settings.bookSound` (false) and `settings.bookLamp` (false); filled by the settings-default merge.
- `closeBook()`: fixed `.bk-shut` overlay; a navy back cover (`--tile1`, gold border + heart) rotates from rotateY(-172deg) to 0 on its left spine (0.82 s), small settle, then `go('#/')` underneath and fade out. Reduced motion → straight home. Used by the back page's Close button and by turning past the last page (swipe forward on #/book/back).
- `bookSound('turn')`: a short filtered-noise paper rustle via Web Audio (no audio files). Only when `bookSound` is on. Called from `turnTo` inside the book.
- Corner controls `.bkctl` (#bookSnd, #bookLamp) next to the × , drawn by `bookCtlDraw`; hidden when a sheet or cook mode is open. Lamp = `#bkLampGlow` fixed multiply layer (its own element, so the grain on body::after is untouched).
- Back page: `envelopeHTML()` / `bindEnvelope()` — sealed envelope (CSS only); tap opens it and shows a love note (`state.loveNotes`), tap again for the next. Part of NO_TURN so it never starts a page turn. Page still fits without scrolling (checked 360–430, Bigger text).
- `#/book/firsts` (before Cooked together, in Contents): `ourFirsts()` reads cooked entries, photos, love notes and Acura treats — read only.
- `doodle(slug)`: small SVG per chapter on chapter opening pages (not Acura's, which has paw prints).
- Tests: pwtest/t124.mjs (firsts, doodle, lamp, sound toggle saved, envelope, no-scroll back page, close animation frames, lands on #/). Previews app_preview/u124-*.png.

## Update 12.5 — cooking (2026-11-23)
- `cookResumeAt(id, r)`: reads `state.checks[id]` (written by cook mode / the page); if ticked in the last 12 h with steps left, returns the first unticked step. `openCook` starts there; the recipe's cook button reads "Pick up at step N". No new saved data.
- Cook-mode progress bar `#cProg` is tappable (10 px padding hit area): jumps to the tapped step, no ticks change, reads it aloud if read-aloud is on.
- Done toast adds "· N min at the stove" when the session started at step 1, single dish, ≥ 5 min (`sess.t0`, `sess.from0`; session only).
- Scrapbook-tidy: recipe subtitle `.lead.hand`, one washi strip `.hero::before` on the recipe (and Acura treat) hero, cook-mode note `.cnotes` in Caveat.
- Test: pwtest/t125.mjs. Previews app_preview/u125-*.png.

## Update 12.6 — cook together, landscape, keeps, pairs, snapshots, strip move (2026-11-23)
- Recipe files (additive fields): `together` (one lane letter per Classic step: A = mains, B = sides & prep, * = both; hand-written per recipe; Broccoli Cheddar Soup and Chicken Fried Rice have none — one pot / one wok), `keeps` { fridge, freezer|null, note } (Health Canada 2-hour rule, 2–4 day leftovers, reheat to 74°C; freezer ranges from USDA FoodKeeper; null where texture suffers), `pairs` [[recipeId, why]] only between real existing recipes.
- Cook together (`togetherLanes`, `laneOwner`, `laneWho`; session `sess.together`, `sess.who` defaults to profile.me): Next/Back skip the other person's steps; `.tgbar` name toggle, Swap jobs (saved as `settings.togetherMain`, added field), "Meanwhile, X: …" line, partner steps dashed in the progress bar. Not offered for our own recipes, step-edited copies or recipes without lanes.
- Landscape (`orientation:landscape` and height ≤ 540): cook mode becomes a two-column grid, step text 1.8rem (2rem Bigger text) on the left, controls on the right. The manifest stays portrait (iOS home-screen apps rotate anyway when rotation lock is off).
- Candlelight: `isDate()` in openCook now also true for `rr.lvl === 'fancy'` or `isFancyNight(id)`. Level notes in cook mode were plum on navy — now gold-soft.
- Safety snapshots: IndexedDB `ourkitchen-snapshots` (never localStorage, not in backups), 4 s after boot and then at most every 6 h on save, skipped when identical to the newest, last 5 kept. Settings → Backup → Safety snapshots → Restore (confirm; snapshots the current state first; then `restoreState`, which has Undo).
- Strip install move: only when `FIT.strip` — a home card (`stripMoveCard`, hide = `settings.stripMoveHide`, added) and a Settings row → `openStripMove` (Export → re-add icon → Restore from backup).
- Scrapbook-tidy: Budget gets a handwritten lead and tape on the spent card; Acura's plaque lead is handwritten and the treat jar is taped. (Pantry already had the handwritten lead.)
- Skipped/flagged: "make-ahead and reheat" already existed on all 21 recipes (with temps) — added the keeps/freezer/thaw info instead; candlelight already existed for date nights — extended to Fancy.
- Tests: pwtest/t126.mjs (together sequence, swap saved, landscape geometry, candle on Fancy, keeps, pairs), t126b.mjs (snapshots: taken on open, forced, restore with confirm, no extra localStorage keys; strip guide; tab screenshots).

## Update 12.7 — monthly challenge, date-night jar, Christmas tab framework (2026-11-23)
- Monthly challenge: `CHALLENGES` (home12, both4, new3, cats4, plan5, soup2) and `CHALLENGE_BY_MONTH` (same on both phones). Measured only from logged dinners / plans. `checkMilestones` checks this month and last month; a finished challenge is saved as `milestones['ch-YYYY-MM']` (added key in the existing collection). `challengeCard()` sits above Badges on Us; earned ones show under the badge grid (`challengeBadges`).
- Date-night jar: new state key `dateFund` (null until "Start our jar"): { start, goal (150), at, cashed: [{ date, amount, at }] }. Each completed month from `start` with ≥ 8 logged entries (`FUND_MIN`, same bar as the budget badge) adds max(0, budgetMax − spent). Card on Budget (current month only) with a jar SVG, Goal and "We went out ♥" (takes money out, recorded in `cashed`). Months that didn't count are listed.
- Christmas tab framework: `XMAS = 'christmas'`. Shown only Nov–Feb (`xmasSeason`) AND when visible recipes with category 'christmas' exist (`xmasOn`); `syncXmasTab()` inserts the tab before Acura and sets `#tabbar.n7`. Route `#/christmas` → `viewChristmas` (countdown line, Foods / Desserts by `tags.course` includes 'dessert'). `tabOf` maps #/christmas, #/c/christmas and #/r/christmas-* to the tab; `body.xmas` / `html.xmas` palette (pine #1F3B2D, cranberry #9E2B35, cream, gold) and status bar colour like Acura's. Home category grid excludes the Christmas category (tiles unchanged). Book: chapter accent cranberry + holly doodle; bookCats picks it up automatically.
- For the 13.x Christmas batch: add {"slug":"christmas", …} to recipes/categories.json, recipes in recipes/christmas/NN-*.json with tags.course ['dessert'] on the 9 desserts; then decide whether Christmas recipes should be left out of Tonight's pick / Spin the wheel / suggestions outside the season (not handled yet — no recipes).
- Toast: wraps long messages (was nowrap + max-width, so long text ran off the edge at 360 pt Bigger text).
- Tests: pwtest/t127.mjs (mock Christmas category via route interception: tab, label fit, palette + theme-color, recipe page in palette, book chapter, palette off on other tabs; MOCK=0: tab hidden; challenge card; jar start/goal/cash out, saved shape).

## Update 13.1 — first Christmas batch (2026-11-23)
- 10 recipes in `recipes/christmas/` (generator: `/workspace/cookbook/app_src/b13/x1.py` foods, `x2.py` desserts, helpers `xlib.py` on top of `app_src/b2/common.py`; `make()` resolves '@key' refs in levels/why and asserts together length + cost sum). Foods: 01 turkey breast (main), 02 glazed ham (main), 03 bread stuffing, 04 scalloped potatoes, 05 carrots & parsnips, 06 cranberry sauce (sides). Desserts: 07 gingerbread, 08 shortbread, 09 Nanaimo bars, 10 butter tarts. `tags.course` is ['main'], ['side'] or ['dessert'].
- `recipes/categories.json` gained {"slug": "christmas", "name": "Christmas", "colour": "#9E2B35"} (no tile — the Home grid skips it). 33 new price keys in `prices.json` (No Frills estimates, same style).
- Photos: GenerateImage with existing dish photos as style references (white dish, navy napkin, beige table), 960×720 + 360×270 `-sm` WebP. No visible herb leaves.
- `dinnerPool(list)`: Christmas recipes join the dinner pickers only Nov–Feb and only if `course` includes 'main'. Used by Tonight's pick (+ swipe), Spin the wheel (`spinPool`), More ideas / Surprise me (`openIdeas`), Mystery meal and Home's nudges (cook again, use it up, recipe of the week, weather, fridge clear). Search, Contents, the book and plans still list everything.
- `keepsHTML`: optional `room` (Counter row, for cookies), optional `fridge`, optional `thaw` text (for things served cold). Existing recipes render exactly as before.
- Food-safety temps: turkey 74°C; stuffing 74°C; ham (fully cooked) 60°C per USDA, leftovers 74°C; sausage (Fancy stuffing) 71°C; Nanaimo base egg cooked to 71°C.
- For 13.2 (5 foods + 5 desserts): same generator pattern, numbers 11–20, and add pairs back from 01–10 where real.

## Update 13.2 — second Christmas batch (2026-11-23)
- 10 more in `recipes/christmas/` (generator `app_src/b13/x3.py` foods 11–15, `x4.py` desserts 16–20; `review.py 'christmas/1*.json'` prints a line-by-line review dump). Foods: 11 tourtière (main), 12 roast pork loin with apples (main), 13 garlic mash, 14 Brussels sprouts with bacon, 15 dinner rolls (sides). Desserts: 16 crinkles, 17 pecan snowballs, 18 fudge, 19 trifle, 20 sticky toffee pudding. Pairs added back from 01, 02, 06, 08, 09.
- `xlib.make()` now also asserts every ingredient is used by at least one step and no stepNote points past the last step.
- 15 new price keys (prices.json now 129). `nameFor` also singularizes potato/apple/cake at a quantity of 1.
- Temps: ground pork/beef 71°C (tourtière filling), pork loin 71°C, reheats 74°C; rolls 90°C bread doneness.
- Tourtière and the pork loin are 'main', so they join the Nov–Feb dinner pickers through `dinnerPool`.

## 2.4 Organized (2026-11-30) — UPDATES id u240-2026-11
- PLACES (app.js, above qpadHTML): one list of every page [label, hash, keywords]; placeHitsHTML(q) shows up to 4 "Go to" chips above Home search results (q ≥ 3 chars, not ingredient "+" searches). Only entry point is the existing search — no new buttons.
- Us "Just for us": same tiles, now in two labelled groups (.tools-k full-width labels): Plan & remember (calendar, story, menu, places) and Little games & jars (the rest, original order).
- Homemade jars: paGroupOf() puts an item whose state.pantry[k].jar.where is set on a "Homemade · fridge/cupboard/freezer" shelf (PA_HOME, PA_ZONE) — display only; restores the 2.0 #53 placement lost in 2.3.
- pantry-art.js: salmonFillet() (fillets on a tray; low = tail piece), parmesan shaker tub (low lies on its side), eggs low = lid off, two larger eggs front-centre.
- Recipe steps audited (858 steps, 153 recipes): all already have short sentence-case titles and clean text; none changed, so no amounts or temperatures touched.
- Fix (Corey: "I need a way to access all the spices and sauces"): the only links to #/spices and #/sauces were small text links at the foot of the Home "Spice rack & sauces" section (hidden entirely if that section is hidden in Arrange Home), and the Library "Spices" book went to the 8 blend recipes, not the spices. Now shelfNavHTML() ("All spices ›" / "All sauces ›" chips) sits under the Home section title, at the top of Pantry, and on Home as a fallback row whenever the section is hidden or empty; plus drawer, Pantry tab hold-shortcuts, Library (Spices → #/spices), search Go to. Home foot links: "N blend recipes ›" + spice wheel (no duplicate links). Display only.
- Second pass: pageJump(after, secs, pre, label) builds a chip row from the sections on the page (ids pz-<pre><i>, .pjt scroll margin): Settings (.setgroup) and recipe pages (Ingredients/Method/Fix it/Good to know/Our notes, after .stats).
- Grocery: ticked rows leave their aisle for one <details class="gdone"> "In the cart" group (newest checkedAt first). Planner chalk: "N of 7 planned", weekday + date, "Next week" divider at Monday. Holidays page gets a back arrow to Home.
- Christmas herb-butter turkey: step 6 "Make the gravy" split into Strain the pan juices / Cook the flour (timer 2, uses 2-0,2-1) / Simmer the gravy (timer 5, uses 2-2,2-3). Text is the original sentences verbatim (asserted). Step-indexed fields moved with it: together "ABAAAB*" → "ABAAABBB*", levels.basic/fancy stepNotes "5" → "7".

## 2.3 update (2026-11-30) — the pantry, drawn (UPDATES id u230-2026-11)
- js/pantry-art.js (classic script loaded before app.js, exposes window.PantryArt): every pantry item matched by name (RULES, ordered regexes) to a drawn SVG archetype (fruit/veg piles, chicken pieces on a foam tray, whole chicken/carcass, fish/skeleton, steaks, roasts, mince, bacon, sausages, ham, ribs, deli slices, egg carton, gable carton with fill strip, butter, cheese wedge/slices, tubs, bags with windows, boxes with windows, cans, bottles and jars with fill lines, spice jars, bread, tortillas, frozen bags) at 4 levels: lots (more units), have, low (depleted art), out (dashed ghost in currentColor). All 208 recipe pantry items match a rule; unknown/user items use FALLBACK by shelf group. Art is built once per look into <symbol>s in one hidden sprite and drawn with <use>. Shared gradients in DEFS (pa-vol, pa-ball, pa-glass, pa-foil, pa-frost…). svg() crops with viewBox "6 12 68 60".
- PantryArt.group(name, cat) = display shelf only (oils, canned, seafood→meat, tortellini→grains); saved categories untouched. Pantry list view uses the same groups (paGroups).
- app.js: paTile() (cross-fades old→new art via PA_PREV when a level changed; Calm/reduced motion = straight swap), pantryShelvesHTML now shows ALL items (unset ones faded "Not set"), jump chips (bindViewBits). PSHAPE/PZONES removed. Note: the 2.0 #53 homemade-jar zone no longer places a jar in a zone; jars show in their shelf group.
- #/spices (viewSpices): spices by kind (SPICE_KINDS) + all blends (blendJarsAll) on rack rows or as a list; blends use jarLevelOf; taps open openPantryItem / openBlendCard. Home link "The whole spice rack ›".
- Sauce Shelf: Fridge door | List toggle + jump chips (existing families kept).
- View choices live in their own key `ourkitchen.views` ({spice, sauce}); Pantry keeps settings.pantryView as before.
- Tests: t21a selectors now '.pa-tile[data-pk]' and accept svg.pa.

## 2.2.1 update (2026-11-30) — speed and smoothness pass (UPDATES id u221-2026-11)
- sw.js: pictures/fonts/icons (assets/, fonts/, icons/) now live in a long-lived cache `ok-media`, keyed `url?v=<sha1[:8]>`; build_index writes the `/*MEDIA*/{url: hash}/*ENDMEDIA*/` map, and PRECACHE holds only the shell (index, css, js, manifest, recipe json). Install fetches only media whose hash isn't cached; activate prunes media keys no longer listed. Before, every release re-downloaded all ~23.5 MB (cache:'reload' on 668 files). Verified with a SW test (swtest.mjs): install 163 shell + 505 media, offline render OK, a one-picture change fetches exactly 1 media file. The first update after 2.2.1 still fetches everything once (new cache).
- build_index: skips dotfiles (".gitignore" was precached; a worktree's ".git" file was too).
- initSW registers after window load, so the first-ever install doesn't compete with on-screen images.
- Measured and clean (no change needed): scroll frames (p95 17 ms, 4x CPU throttle) on Home, chapter, recipe, pantry, grocery, Us, Christmas, Settings; route/tab/sheet frames; CLS 0; heap ~10 MB stable over 7 route cycles (DOM retention is bounded: each view keeps only its last render via runObs/homeDragOff); no 4xx over all 172 routes; axe 0 issues.
- Left as is on purpose: document-level non-passive touchmove for edge-swipe back and pull-to-refresh (needed to preventDefault; arming them lazily risks the gesture on iOS).

## 2.2 update (2026-11-30) — published-cookbook edition (UPDATES id u220-2026-11)
- CSS only (one layer at the end of css/app.css, starting "2.2 — the published-cookbook edition"); no markup or data changes.
- Tokens: --rule, --rule-soft, --sp-sec (30px section rhythm), --lift, --dia (gold diamond SVG).
- Title pages: `.wrap > :is(.kicker:first-child, .xm-band + .kicker)` is centred with rules on both sides; the following .h1 is 2.4rem and centred; the .lead is centred and ends with a rule–diamond–rule ornament (::after). Home's .home-head greeting/temperature and the recipe .r-head (drop cap) are deliberately untouched by these selectors.
- Plate cards: 1px --rule border + inset card/rule-soft rings on .card, .tooltile, .wkcard, .librow, .rmx, .fontpick button, .pick-card, .fs-card, .ac-card, .annv, .kt-card.
- .sec-title::after = hairline + diamond; .sheet border-top 4px double gold, sheet h2 1.45rem; #topbar second rule; recipe .stats = transparent spec table with hairlines; .group-name rule; .steps .stepnum gold margin numerals (done = gold fill); .setgroup/.setrow spacing.
- Kept exactly: foggy purple background, Home greeting + live temp, tile images, bottom tab sizes, Settings width/scroll, all 2.1 work.

## 2.1 update (2026-11-30) — CHANGES_round2.md (UPDATES id u210-2026-11)
Corey's post-2.0 round, all 11 items. Saved data: nothing in `ourkitchen.v1` is rewritten; only additive `settings.font`.
- #1 Spices + sauces = ONE Home section `spices` → `spiceSauceHTML()` (rack, then the fridge-door bin, then `.shelflinks`). Replaced `spiceRackHTML`/`sauceShelfHTML`; the `sauces` Home key is gone. Categories drops the `spice-blends` tile unless `spices` is hidden (`tiles` in viewHome). Index data was always clean (8 blends, no duplicates).
- #2 `HOME_SECS` reordered (door, notes, table, cats, moods, favs, spices, week, season, cooked, strip, cover, acura, contents, library); `radio`, `sauces`, `viewed` removed. `cooked` = `latelyHTML()` (Cooked / Viewed switch, `ui.lately`, `bindLately`). `ourkitchen.home` is NOT rewritten: `homeLayout()` only honours a saved order tagged `v: 2` (written by `saveHomeLayout` the next time Arrange Home is used); older saved orders are ignored at read time, saved hides still apply.
- #3 `.cat-tile` aspect 1/.8, `mask: assets/tile-edge.png` (deckled edge), `::before` = `tile-scratch.webp` + `tile-frame.webp` (rough inner rule). Tile pictures untouched. Generated by numpy/PIL on the box.
- #4 the wrapped-surprise Home note (`surpriseNote`, `#giftNote`, `.nudge.gift`/`.gift-box`) removed. The Mystery meal tool itself (Us tab) stays; `state.mystery` untouched.
- #5 the Home weather nudge (`weatherNudge`, `.nudge.wxn`) removed; More ideas' Weather tab stays.
- #6 header unchanged; weather fetch now lat 42.9849 lon -81.2453, 20-min cache, refresh on `visibilitychange`; `wxTemp` is always °C (the °C/°F setting stays for oven/safe temps via `tempText`).
- #7 ONE matcher near the top of app.js: `FI` (drawn 24×24 line icons), `FOOD_MATCH`/`foodKey(name, cat)` (+ `FOOD_CAT` fallback), `unitKey(qty, unit)` (tbsp, tsp/½/¼, cup 1/½/⅓/¼, jug, scale, pinch, clove, can, pack, slice), `STEP_MATCH`/`stepKey(title, text)`; helpers `fic`, `foodIc`, `itemIc`, `aisleIc`. Used by `ingLine` (4th arg `withIcon`, default on: recipe list, cook-mode list, sauce/blend cards, kitchen sheet), recipe steps, cook-mode step title + NEXT, step use-chips (page + cook mode), mise bowls (icon in the bowl), grocery rows + aisle headers, pantry rows + headers + shelf jars, both add-to-list sheets, the book page. CSS `.fic` (+ `.u` gold measure, `.st` step).
- #8 pantry item sheet (`openPantryItem`): a tap only fills `.pseg button.on` gold (#C9A24A); the last pick applies through `sheetExit` (new hook run by `finishCloseSheet` and by `openSheet` before replacing content). Delete clears the pick.
- #9 type systems: all CSS font-families now go through `--fd` display / `--fa` accent / `--fb` body / `--fn` notes (per-person handwriting classes `hw-*` stay). `[data-font=…]` sets them: classic, supper (Playfair/Cormorant/Jost), diner (Bebas/Pacifico/Work Sans), farm (Fraunces/Kaushan/Nunito), gallery (Syne/DM Serif/Manrope), recipebox (Abril/Special Elite/Karla), deco (Big Shoulders/Baskerville/Josefin). Fonts in /fonts (Google Fonts latin woff2, OFL), precached; `size-adjust` evens their sizes. `FONTS` + Settings `#fontSeg`; `applyTheme` sets `html[data-font]`; index.html sets it before first paint and preloads the files. Canvas text in the scratch card uses `roleFont()`. Share images and the splash keep the brand fonts.
- #10 kitchen radio removed (HOME_SECS, `radioHTML`/`radioOut`/`bindRadio`/`RADIO_FM`, `kSound('static')`, `.rad*` CSS).
- #11 `--stex` (`assets/surf-light|dark.webp`, generated fibre grain) on cards, sheets, tabs, top bar, buttons, chips, segmented controls, Settings rows; the `#view` page art is unchanged.

## 2.0 update · final touches — the run-through (2026-11-30)
"No text may run off any image or label: wrap it, never use an ellipsis." Removed every `text-overflow:ellipsis` and `-webkit-line-clamp` (tb-title, rc-t, alarm, lvbar, fs-card, ptok, cv-body, greet/wx) and every `'…'` cut in JS: `lvShort` returns the first clause in full; the spin wheel (`WL_FIT`) wraps a name onto 1–4 tspans, smaller each step; `shareImage` wraps each ingredient (`pcLines`) and steps the type down to fit; cook mode's next line is the step title only; the family-box card shows the story's first sentence. Checked with pwtest/t20p.mjs (wheel tspans inside the circle, no clipped leaf text) and a11y.mjs (axe: 0 issues).

## 2.0 update · part 15 — batch 4: NEW stamp, search notepad, postcards, remix, comfort scale, kitchen radio, hero close-ups (2026-11-30)
IDEAS_redesign #12, #20, #83, #114, #98, #115, #101.
- #12 `markBookSeen()` at boot after loadIndex: `state.bookSeen[id]` (added key) = first time this phone saw the recipe; the first run marks the whole book 0. `isNewInBook(r)` (< 14 days, not custom) → `NEW_STAMP` (`.newstamp`, perforated mask) in `rcard`'s image.
- #20 `#qPad` under Home search: `qpadHTML()` (recent `state.recentQ`, added key, max 6, saved on change/idea tap only when the search finds something) + `QPAD_IDEAS` (queries or filter keys). Pointerdown is prevented so the keyboard stays.
- #83 Our story timeline → Postcard (`data-pc`) → `openPostcard(c)`: `drawPostcard` (1500×1000 canvas; `pcFit`/`pcLines` wrap and shrink type, never cut) with our photo from that day or the book's; share as a file or download.
- #114 `REMIX` rules (base/protein/veg/cheese swaps, all within the food rules) → `remixFor(r)` (skips swaps to something already in it; pantry-have first) → `openRemix(r)` from `#remixBtn` (not blends or desserts); "Add X to the list".
- #98 `state.comfort[name] = { v 1–3, wk Monday }` (added key) on the Us tab (`comfortHTML`, seg class `.cmf`; `.cf` is the coin flip). `comfortMood()` (avg ≤ 1.5 fav, ≥ 2.5 new) → `comfortNudge()` narrows Tonight's pick (seasonalPick + next pick) when ≥ 3 remain; kicker says "something new".
- #115 Home section `radio` (HOME_SECS, drag order) → `radioHTML()`/`bindRadio()`: stations are the MOODS with recipes, needle + knob move (no motion in calm/reduced), `kSound('static')` only with Gentle sounds; `ui.radio` keeps the last station this visit.
- #101 `HERO_ART` close-ups (assets/hero/<slug>.webp, 800 px) under each chapter divider (`.herox`). Generated in the concept-art style, dried herbs only.

## 2.0 update · part 14 — Acura vet notes, birthday page, bake two at once; summer tab; fridge photo; offline tag; accessibility (2026-11-30)
IDEAS_redesign #88, #86, #85, #94, #69, #113, #112.
- #88 `vetCardHTML()` (#acVet, edits `AC().profile` incl. new `food` field #apF) replaces the old allergy line; `allergyHit(t)` matches allergy words (> 3 letters, stop-words dropped) against ingredient names; `vetLine(t)` on the treat page (`.ac-vet`, `.hot` when it hits — not `.warn`, which is a global class).
- #86 `viewAcuraBirthday()` at `#/acura/birthday` (crumb 'Her birthday'); the `.ac-bday` banner links there.
- #85 `ovenOf(t)` (°C from steps, only with a cook time) + `openBatchPlan(D)` (#acBatch): groups by temperature, pick two, timeline staggers the shorter bake.
- #94 `summerOn()` (Jul–Aug) / `summerRecipes()` (dinner pool, stovetop or air fryer, no oven-bake, not soups, ≤ 45 min) → `viewSummer()` at `#/summer`; `seasonTab` gives the slot to Summer unless a holiday tab is in season; tabOf/TAB_ROOTS/crumbs/route names updated, `syncXmasTab` redirects off-season.
- #69 `fridgeHTML()`/`bindFridge()` on the grocery list: `state.fridgePhoto = { data, at }` (added key; 900 px JPEG 0.66), hidden after 4 days, tap to enlarge (`ui.frBig`), Remove with Undo.
- #113 `offlineTag()` adds `#offTag` to the top bar; toggled by online/offline events (fade only, none under reduced motion).
- #112 axe-core contrast pass (pwtest/a11y.mjs, 16 routes × light/dark × Bigger text): `--gold-deep`/`--kicker` #8E6E26 → #856722, new `--on-tile:#ECDDB4` for stat-tile labels, Acura light `--tile3`/`--peri` #B0703A → #96592C, `a.ac-bday` cream text again, aria-labels on the Settings number/date/time inputs.

## 2.0 update · part 13 — not tonight, special days, taste map, passport, family recipe box, planner (2026-11-30)
IDEAS_redesign #96, #80, #82, #118, #117, #120, #92.
- #96 `state.notTonight[id] = { why, at }` (added key). `NT_REASONS` long (no block) / recent 21 days / missing 5 days; `ntFilter` used for Tonight's pick (`seasonalPick`, `choose`) and `spinPool` (blocked ids); two "too long" in 30 days → weeknight picks ≤ 40 min. Reason chips (`ntWhy`) appear under the pick after Not tonight. The monthly cover still uses the unfiltered pool.
- #80 `specialToday()` (anniversary from settings, HOLIDAY_DAY valentines/easter/thanksgiving, Dec 24/25) + `specialMemory()` (same day in the last 10 years) → `specialCard`; replaces the ±3-day "One year ago" card that day (same dismiss key flashSeen).
- #82 `FLAVOURS` regexes over title + subtitle; `tasteMap()` from cooked hearts (h − 2) and favBy loves (+4), normalised per person; SVG radar on the Us tab (`.tmap`).
- #118 `CUISINES` (regex or category) → `passport()` and `viewPassport()` at `#/passport` (Us tab, crumbs). Only cuisines with a recipe in the book get a stamp space. Grid class `.ppgrid` (`.stamps` is the cooked-stamp row).
- #117 build_index adds `family` to each index entry. `inBox(r)` = family or `state.familyBox[id]` (added key); `viewBox()` at `#/box`; recipe page: "Keep in the family box" toggle or "In our family recipe box ›".
- #120 `viewPlanner()` at `#/planner`: `chalkHTML()` (next 7 days via `plannedFor`), Plan the week; linked from the drawer and the Grocery tab's hold menu. The Kitchen Table stays on Home.
- #92 openHolidayMenu → "Put the countdown on the planner" saves `state.hmenu = { name, ids, eat, date }` (added key; date from `holidayDateFor`); `countdownSteps()` loads each recipe for `thaw` (fridge move at 9 am/6 pm before), desserts the day before at 2 pm, then each start time; shown day by day (`.cdown`), Clear removes it.

## 2.0 update · part 12 — budget ledger, plates, weather, price lines; low jars, sauce of the month, fill a jar, spice wheel (2026-11-30)
IDEAS_redesign #73, #74, #75, #77, #55, #56, #57, #58.
- #77 `BWX` + `budgetWeather(total, proj, lo, hi)` (sun < 90% of low, part ≤ high, cloud ≤ 110% high, rain) → `wxHTML` top-right of `.bigtotal` (this month uses the projected total, past months the total). Named BWX because `WX` is the weather cache.
- #74 `platesHTML(entries, takeoutCost)`: our cost (`mealCost`) vs nights × takeoutCost, CSS coin stacks (≤ 9 coins, scaled to the larger).
- #73 `inkGraph` (cumulative by day vs the lo–hi band) above `ul.cooked.ledger`; `runningTotals` gives each row its running total (`.run`). Row titles in the note hand.
- #75 `priceSpark(key)` from `state.priceLog` (≥ 2 prices) in grocery rows (`g.key`) and the price list.
- #55 `useJars(rid)` at the top of `afterCooked`: a pantry entry with `jar` (made by a jar label, key `pantryKey(name + ' homemade')`) steps down via `LEVEL_DOWN` for the recipe's blend (`SAUCES.blendIn`) and sauces (`sc.at`). Rack jar gets `.low`/`.out` (glass overlay beside/below the label, calibrated to the jar art), `lowJarsCard()` on the grocery list links to the blend recipe.
- #56 `sauceOfMonth()` (month hash, like the cover) → `sauceMonthHTML()` on the Sauce Shelf page and a link under Home's sauce bin.
- #57 `sauceMl(s)` parses "About 1½ cups" (×250 ml); `jarChips` (As written / 125 / 250 / 500 ml, `ui.sjar`, this visit) scale `ingLine` in `sauceBody` (card and page).
- #58 `SPICE_WHEEL` (12 dried herbs/mild spices: kind, strength 1–3, partners, uses) and `viewWheel()` at `#/wheel` (route, back name 'Wheel', crumb 'Spice wheel'); linked under the Spice Rack. HTML buttons round a circle, SVG curves to partners.

## 2.0 update · part 11 — the recipe page, part two (2026-11-30)
IDEAS_redesign #29, #99, #25, #32, #102, #64, #104, #38, #10, #43, #47, #100.
- #29 `GEAR_ART` (regex → 40×40 line sketch) + `gearArt`/`gearHTML`; ticks live in `ui.gear` only (this visit), toggled in place (no re-render).
- #99 `state.pins[id] = [{ t, at, by }]` (added key, max 5): `pinTip`/`pinsHTML` under the pills in the recipe card; pin buttons on each Fix-it item (`data-pinfix`) and our note (`#notePin`).
- #25 `needNow(v, rh)` from `runningHead`: a scroll handler (rAF) reads the un-used `.use` chips of the step at 40% of the view into `.runhead .need`. Its listener is removed at the top of every runningHead call.
- #32 `familyTreeHTML(id)`: blend family from `SAUCES.blendIn` (blend recipe → recipes using it) and sauce families (sauce `at` + `used`), up to 2 trees × 6 nodes, CSS branch lines.
- #102 `cmpHTML`/`cmpWire`: our newest photo over the book's with `clip-path: inset(0 0 0 var(--x))`; button cycles Book → split (drag) → Ours (`ui.cmp`). The overlay has class `ld` so the tile shimmer stops.
- #47 `heroParallax()`: translate3d(0, scrollTop×0.08 ≤ 21px) on a 1.18-scaled hero image; skipped when `reducedMotion()`.
- #64 openCooked has a framed "Snap the finished plate" picker (`#cPlate`, capture); `shrinkPhoto(file, max, aspect, q)` crops 4:3; saved into `state.photos[id]` with `plate: true` on save.
- #104 `stepPhotoHTML` in cook mode: `state.stepPhotos[id][step] = { data, date }` (added key; 520px JPEG q.66 ≈ 30–40 KB; one per step, retake replaces). Counts toward the ~5 MB localStorage limit like every photo.
- #38 `lovedLevel(n)` → `.loved.l1–l3` on the recipe card (3/6/10 cooks): assets/ring.svg as ::after; hidden with `html.notex`.
- #10 Home dividers: assets/div/{whisk,sprig,spoon}.svg centred on the gold rule, cycling by nth-child.
- #43 `oldstyle-nums` on Cinzel (stat tiles, stamps, titles). Outfit has no onum, so the meta line stays as is.
- #100 warm grade (sepia .14, saturate 1.06) on `.ph img`, the compare overlay and step photos only — book photos are untouched.

## 2.0 update · part 10 — holiday menu builder, wrapped surprise (2026-11-30)
IDEAS_redesign #93, #81 — batch 2 complete.
- #93 `openHolidayMenu(list, name)`: picks by `courseOf` (main 1, sides many, dessert 1); timeline from settings.dinnerAt (editable in the sheet) minus each dish's total (+5 min for savoury dishes); "Add it all" adds each picked recipe's index `pantry` items not at lots/have via `addGrocery` (from = recipe title, so meal ribbons show). Buttons: `[data-hmenu]` in holidaySections (holidays with a main and 3+ recipes) and `#xmMenu` on the Christmas tab.
- #81 `surpriseNote()` in Home's quietNotes while state.mystery is unrevealed (the existing Mystery meal); tap opens openMystery.
- Clean-up: holidaySticker now uses the existing `HOLIDAY_DAY` + `daysTo`, buyRhythm uses `daysSince` (no duplicate helpers).

## 2.0 update · part 9 — swap a sauce, jar labels, meal ribbons, restock rhythm, kitchen sounds, our handwriting (2026-11-30)
IDEAS_redesign #54, 53, 68, 72, 105, 79. (#81 is the existing Mystery meal; #93 holiday menu builder is still to do.)
- #54 `applySauceSwap(r)` runs after `applyLevel` in viewRecipe: the group named in `sauce.at[rid]` is replaced by the other sauce's items (scaled by servings/serves, refs `ss<gi>-<n>`, added to byRef so ticks/? work) and a lvNote goes on the first step that mentions the sauce. New key state.sauceSwap {rid: {group, sauce, at}}. Candidates: same `family`. Sheet `openSauceSwap`; cost stays the level cost.
- #53 `openJarLabel(name, keeps, cat)` from the sauce page and blend recipes (`#jarBtn`): days from keeps.fridge/freezer/room via `keepDays`; saves state.pantry[`<name>-homemade`] with level lots, useBy, `zone` and `jar {made, where}`. pantryShelvesHTML honours `zone` before the cat → zone map.
- #68 `ribbonMeals()` / `ribsHTML()`: up to 6 meals (from g.from titles) get palette colours; legend under the lead.
- #72 `logBuy`/`unlogBuy` on grocery ticks → new key state.buyLog {key: [iso…]} (last 12). `buyRhythm` needs 3 buys / 2 gaps; due at 90% of the average gap. Due items lead `forgotList()` (why 'due'); outside the store `dueCard()` shows just those.
- #105 `kSound('spoon'|'lid'|'page')` (filtered noise + a soft tone) behind the existing Gentle sounds switch (off by default): checklist tick, viewSauce/openSauceCard, viewCategory (not on re-sorts).
- #79 `HANDS`, `handOf(who)`, `handCls(who)`; settings.hands {Corey, Faith} (defaults Kalam / Caveat). Fonts fonts/Kalam.woff2, fonts/PatrickHand.woff2 (OFL, Google Fonts). Used on the pinned note and love note.
- Test: pwtest/t20h.mjs (covers parts 8 and 9).

## 2.0 update · part 8 — doneness pictures, step pictures, ingredient cards, night light, rescue (2026-11-30)
IDEAS_redesign #34, 60, 28, 65, 119 (#63 voice next and #106 step buzz already existed — checked).
- #34 `donenessKind(r)` + `DONE_ART` + `donenessArt(r)` under the DONENESS card (Health Canada temps: steak 63/71/77, pork 71, poultry pieces 74 / whole 82 (whole only for whole-bird recipes), ground 71 / ground poultry 74, fish 70).
- #60 `STEP_ART` (dredge, butterfly, sear, whisk, roll out, rest, fold) + `stepArt(st, big)` on recipe steps and in cook mode.
- #28 `GLOSSARY` + `NF_AISLE` + `glossFor(it)`: the swap button becomes a "?" for these and `openSub` shows what it is, where at No Frills, then the swap. No photos (none on hand) — text only.
- #65 `nightOn(sess)`: settings.cook.night 'auto' (21:00–05:00) | 'on' | 'off'; sess.night overrides for the session (the Night light link in cfoot). Candlelight wins when it's on. CSS `#cook.night`.
- #119 `RESCUES` + `openRescue(r)` (recipe fixIt first) from `#cRescue` in cook mode.

## 2.0 update · part 7 — breadcrumbs, running headers, chapter openers + ink, tab shortcuts, paper settle (2026-11-30)
IDEAS_redesign #13, 37, 40, 42, 17, 48.
- #13 `crumbTrail(h)` / `addCrumbs(h)`: called at the end of `render()` (so in-place re-renders keep it); inserts `nav.crumbs` at the top of `.r-head` or the first `.wrap`. None on tab roots, the book, add/settings. Wraps instead of truncating.
- #37 `runningHead(cat, title)`: sticky zero-height `.runhead` at the top of #view, shown by an IntersectionObserver once the recipe h1 scrolls above the top; `runObs` is disconnected in the router on every route.
- #40 `OPENER` line drawings (11 chapters; preview art20/openers/prev.png) via `openerArt(slug)` at the top of the chapter divider.
- #42 `setInk(slug)`: sets `--ch` + `.inked` on #view for chapter and recipe pages (router clears it first). CSS derives `--chi` (readable line/text ink, lighter in dark) and `--chb` (background ink, mixed toward midnight so cream text reads) with color-mix.
- #17 `TAB_SHORTCUTS` + `openTabMenu` + `tabHold()` IIFE: 480 ms hold opens `#tabMenu .tmenu` above the tab; the click after a hold is swallowed (capture on #tabbar); moving >10px cancels. Tab sizes untouched.
- #48 `SHEET_IN` now has a tiny overshoot (cubic-bezier(.25,1.1,.4,1), .44s); `.sheet` box-shadow fills below so no gap shows. Calm/reduced motion: no animation (unchanged path).
- Test: pwtest/t20g.mjs.

## 2.0 update · part 6 — more on Home: cover, fridge door, film strip, moods, in season, Acura corner, countdown, lost & found (2026-11-30)
Batch 2 begins (IDEAS_redesign #116, 11, 78, 8, 19, 76, 90, 84, 87, 91, 22, 2). All new Home blocks are HOME_SECS entries (cover, door, strip, moods, season, acura), so Arrange Home can move/hide them; homeLayout() slots new keys after their neighbour for anyone with a saved order.
- #116 `coverPick()` hashes monthKey() over dinners with photos (stable all month); `coverHTML()` swaps to our latest photo + "We made it" stamp once cooked that month.
- #11/#78 `doorHTML()`: pinned note (new key state.pinNote {text,by,at}, sheet `openPinNote`) and flip sign (new key state.cookSign {date,who,by}; only shows on its date; cycles Corey → Faith → Together → blank; small swing, none in Calm/reduced motion).
- #8 `filmStripHTML()` from state.cooked over the last 7 days.
- #19/#76 `MOODS` + `moodList()` + `moodsHTML()`; page `viewSet` at `#/set/:key` (weeknight, date, crowd, freezer, rainy, cheap). Ranked by our ratings/favourites/cooks.
- #90 `IN_SEASON` (Ontario, by month; Nov–Apr labelled storage crops) — `seasonHTML()` only lists produce one of our dinners uses (no repeats).
- #84/#87 `acuraCornerHTML()` + `pawMeter()`; + Treat writes acura.given[today] (same field the Acura page uses).
- #91 `holidaySticker()` (uses the existing `HOLIDAY_DAY` + `daysTo`; part 10 removed a duplicate holidayDay) — inside quietNotes, only in the 30 days before a holiday's window opens.
- #22 `trailAdd()` keeps the last 40 visited recipe/sauce/treat/chapter/mood/guide routes in its own localStorage key `ourkitchen.trail` (this phone only, not in backups); `viewFound` at `#/found`; drawer item + "See all" on Recently viewed.
- #2 `saveBookmark` also stores p (0–1 read fraction); Kitchen Table shows "N% read".
- Test: pwtest/t20f.mjs. CSS block "2.0 update · part 6" at the end of css/app.css (classes .cover20/.cv*, .door/.pin-note/.flipsign, .film/.frame, .moodgrid/.mtile — `.mood` was taken, .inseason/.isn, .acorner/.paws, .hsticker, .lfrow).

## 2.0 update · part 5 — cook prep, while you wait, pantry shelves, eat me first, notepad, tabs, back, speed (2026-11-30)
- Ideas #59, #61, #66, #70, #67, #16, #21, #35, #109, #110, #111. This finishes batch 1.
- #59 `miseDraw()`: cook mode starts on GET READY when the session starts at step 1, `settings.mise !== false` (Settings → Cooking → Prep screen first). Bowls tick the recipe page's own `state.checks[id].i`. Classes `.mbowls/.mbowl/.mbw` (not `.bowl`, which is Acura's bowl SVG).
- #61 `waitTip()`: shown under a running timer with > 3 min left: a later no-heat prep step (`PREPPY`, not `HEATY`), or one of `WAIT_JOBS`.
- #66 `pantryShelvesHTML()`: zones `PZONES` (fridge / freezer / cupboard / spice rack), token shape by category `PSHAPE`, fill by level (lots/have/low/out). Only items with a level are on shelves (a note links to the list). `settings.pantryView` 'shelves' (default) | 'list'. The item sheet now has the four levels; both paths use `pantrySetLevel()` (auto-restock on Out lives there only).
- #70 `eatFirstHTML()`: use-by from 2 days past to 4 days ahead, max 4, each with the first dinner whose pantry list has it.
- #67 the aisle groups sit in `.notepad` (torn top via mask, ruled rows, margin line); the name is `.gn` in Caveat and a tick draws a 2px pen line (background-size).
- #16 tab icons redrawn in index.html (ink lines + a gold wash path `.w`); the active label is Caveat. Tab heights unchanged.
- #21 `routeName()` + setTop: the back button shows where it goes (the page you came from, or the parent when this page was opened first), e.g. "‹ Seafood".
- #35 CSS vars `--f-title/--f-lead/--f-note/--f-body`; every `.hand/.margin/.hw` uses the note face.
- #109 build_index writes `tone` (average colour of the -sm photo) into index.json; `img()` paints it as the img background (and, for big photos, the -sm thumb blurred, sharpening when `.ld` lands). #110 `warmNext()` (idle, from Home): fetches + decodes up to 3 likely recipes. #111 `thumbCook()`: a fixed Cook pill above the tabs whenever `#cookBtn` is off screen.
- Tests: `pwtest/t20e.mjs`; t125/t126 now tap Skip on the prep screen.

## 2.0 update · part 4 — Home: headline, arrange, favourites shelf, drawer, library, empty art (2026-11-30)
- Ideas #9, #95, #3, #14, #15, #103. viewHome (not searching) = system cards → the headline (tonightCard or the pick + quick buttons) → `secs[k]` for each key of `homeLayout().order` not hidden → "Arrange Home". Section keys/labels: `HOME_SECS`. The anniversary, our dish, recap, year, prep/weather/Friday/use-it-up nudges, fridge leftovers, flashback and cook-again sit in one `quietNotes()` block.
- #95: `homeLayout()` / `saveHomeLayout()` use the separate localStorage key `ourkitchen.home` ({order, hide}) so it's per phone and not in backups; unknown keys are dropped and new sections slot in after their default neighbour. `openArrange()` sheet: drag ≡ (handle) + a switch per section; Reset removes the key.
- `dragSort(box, sel, {axis, hold, handle, onDrop})`: one shared press-and-drag reorder (touch events with preventDefault once lifted, pointer events for mouse). The lifted item follows the finger and others step aside; the click right after a drag is swallowed on that item only.
- #3: `favShelfHTML()` + `favOrder()`; new additive key `state.favOrder` (ids in shelf order; favourites not in it go first, newest first). Long press 420 ms lifts a card.
- #14: `openDrawer()` (top panel, 3-column cards from `drawerItems()`); opened by a downward swipe on `#topbar` (`bindDrawerPull`) or the `#drawerGrip` button added to index.html. Closes on scrim, grip, swipe up, a card or any route change. Calm = no slide.
- #15: `#/library` → `viewLibrary()` (six cloth-bound "books": Spices, Sauces, Safe temps, Thawing, Leftovers, Freezer). The Home GUIDES box was replaced by the `.librow` (Library) row + the holiday row. Guide sections have ids (`g-temps`, `g-thaw`, `g-leftovers`, `g-money`) and `#/guide/<sec>` opens at that section through the new `ui.anchor` hook in router (computed before `vTo`).
- #103: `assets/empty/{plate,shelf,note,heart,acura}.svg` (source `/workspace/cookbook/art20/empty/`), shown by `.empty::before`; `data-art` picks one (plate is the default).
- Test: `pwtest/t20d.mjs` (4 widths/themes incl. Bigger text and Calm: headline first, long-press reorder saved and a tap still opens, Arrange drag + hide saved to ourkitchen.home only, drawer, library books + art, guide anchor, empty art, no overflow, ourkitchen.v1 keeps every key).

## 2.0 update · part 3 — the recipe page as a recipe card (2026-11-29)
- Ideas #23, #27, #30, #31, #33, #36, #39, #62. viewRecipe's top is now `.r-top`: the photo, then `.r-head.rc23` (lined card, gold hairline, -0.6° tilt, drawn `.clip`) overlapping it by ~46px. The stamp moved to the photo's top-right so the card doesn't hide it.
- `pageNo(id)` = (chapter index + 1) × 100 + recipe number ("p. 122"); `recipeTag(s)` = label + page, used on `rcard`, the pick lists and the cook-mode sheet heads. Search: "p 122" / "page 122" matches only that page.
- `.rc-meta` (Serves · total min · tier ~$); the price span has a min width so switching levels never moves anything. `glanceStrip()` (#27) replaced the price/method pills; badges already shown there are filtered out of the pills.
- `.lvbar` = three fanned cards with `lvShort()`'s "what changes" line (2-line clamp); Calm drops the tilt. `heatDial()` (#62) reads "over medium heat" style text in a step; `marginNotes()` (#31) moves an ingredient's `why` beside the first step that uses it (the ingredient's own why button hides then).
- Pencil ticks (#39): `CHECK` is a hand-drawn path; `.box svg` draws in with stroke-dashoffset, graphite in light, cream in dark; no gold fill.
- `leftoverPlan()` (#33): the first pair whose note mentions leftovers/next day; "Plan it for tomorrow" writes `state.plan[tomorrow]` (existing key). That pair is skipped in Goes great with so it isn't shown twice. Not on blends.
- Test: `pwtest/t20c.mjs` (4 widths/themes incl. Bigger text and Calm: card + clip overlap, page no., meta, glance, 3 level lines, margin notes, no layout shift on level switch, pencil tick drawn, plan for tomorrow saved, heat dial on chicken-20, search "p 122", no overflow, ourkitchen.v1 keeps every key).

## 2.0 update · part 2 — Spice Rack, Sauce Shelf, sauce pages, quick cards (2026-11-29)
- Ideas #4, #26, #45, #50, #51, #52. Art: `/workspace/cookbook/art20/items.py` draws every jar, bottle, the tiered rack and the fridge-door bin with gen.py's code (labels auto-fit in Chromium; `render_items.mjs` shoots each piece at 3×, transparent), saved as `assets/shelf/*.webp` (~370 KB). Lids are separate images so they can pop. Re-run both scripts after adding a sauce or blend, then convert to WebP (see the notes in items.py).
- Data: `tools/sauces.py` holds the 33 sauces (id, label, family, source recipe + group, used-in, colours, makes, steps, keeps, Basic/Fancy lines; Ranch is standalone). `build_index.py` calls `sauces.build()` and writes `recipes/sauces.json` every build (amounts copied from the source group so they always match; banned-word and missing-recipe checks go into PROBLEMS). It also writes `at` (recipe → its group name for that sauce) and `blendIn` (dinner → [blend id, pairs note]).
- App: `SAUCES` loads with the index. Home: `spiceRackHTML()` and `sauceShelfHTML()` after Categories (featured: Ranch, Honey Garlic, Teriyaki, BBQ, Garlic-Lime Crema). Routes `#/sauces` (`viewSauces`, bins of 5 per family + a text list) and `#/sauce/:id` (`viewSauce`). `popThen()` tips the jar/bottle and pops the lid (skipped in Calm mode). `openBlendCard`, `openSauceCard` (sheet). Recipe page: `quickFor()` adds a jar button on a sauce/blend group, `blendLine()` adds one "works here" line when the dinner lists the spices separately. New additive key `state.sauceLv` (sauce → basic/fancy; default is Settings → Start recipes on).
- Test: `pwtest/t20b.mjs` (4 widths/themes incl. Bigger text and Calm: 8 jars, 5 bottles, order Categories → Spice Rack → Sauce Shelf → Favourites, art loads, pop, both cards, Fancy line, 33 bottles/links on #/sauces, sauce page, recipe jars on seafood-12/beef-turkey-01, blend line on chicken-22, no overflow, ourkitchen.v1 keeps every key).

## 2.0 update · part 1 — foundation: palette, page art, paper, textures, calm, Settings (2026-11-29)
- The 2.0 plan and every decision live in `/workspace/cookbook/IDEAS_redesign.md` (bottom sections: batches 1–4, conflicts, colour, texture, art style). Art direction: `app_preview/concept-art-style-v2.png` (source `mockup2/gen.py`). The scrapbook book, category tiles, tab sizes, saved data and recipe content stay.
- Palette: old navy/plum/cream/gold hexes were remapped everywhere (css, js, index.html splash, manifest) to Midnight #222A5C, Indigo #4A3A8C, Denim #3E5A9E, Plum #7A4A96 (accent), Lavender #C9B8E8 (accent), Antique Gold #C9A24A, Cream #F6F0E4, Ink #2B2433. Acura's and the Christmas tab's own colours are untouched.
- Page art: `assets/bg-{light,dark}.webp` and `assets/tex-{light,dark}.webp` are rendered by `/workspace/cookbook/art20/bg.py` + `render.mjs` (same SVG ink-wash filters as gen.py; the texture layer is transparent: flour dust, seasoning flecks, scorch). They sit on `#view`'s own background (the scroller, so they never move) as `var(--tex),var(--sea),var(--pfx),var(--art)`. Not on body.book / body.acura / body.xmas.
- Paper: `settings.paper` = 'seasonal' (default) | 'classic' | 'linen' | 'parchment'. `applyPaper()` (called from applyTheme) sets `html[data-paper]`, `html[data-sea]` from `paperSeason()` (christmas Dec 1–26, halloween Oct 15–31, valentine Feb 1–14, else winter/spring/summer/fall), `html.notex` (settings.textures false) and `html.calm`.
- Calm mode: `settings.calm`; `reducedMotion()` returns true when it's on, and `html.calm *` drops animations/transitions (same as Reduce Motion).
- Settings sections: Look & feel (theme, paper, textures, Bigger text, Calm), Seasonal touches, Sounds (gentle sounds, volume, alarms), Cooking (start level, keep awake, dinner time, playlist, shake to undo), then the rest unchanged. Same page width. New added-only settings: paper, textures, calm, volume (0.2–1, scales `tone()`), defLevel (levelFor fallback when a recipe has that level), awake (cook mode wake lock).
- CHIMES: +eggtimer, spoon, clink, kettle, musicbox (12 total).
- Test: `pwtest/t20a.mjs` (360 Bigger light, 393 dark, 430 light: art on, sections, 12 alarms, no overflow, every switch works and persists, defLevel reaches a recipe, ourkitchen.v1 keeps every key and nothing outside settings changes). Preview script: `pwtest/p20.mjs` (TAG, PAGES, COMBOS, SET, DATE, SCROLL env).

## Update 14.3 — The Kitchen Table on Home (2026-11-25)
- Idea #1 from `/workspace/cookbook/IDEAS_redesign.md` (Corey asked for this one only). `kitchenTable()` + `bindKitchenTable()` in app.js, `.kt*` styles at the end of app.css. It sits at the top of the Home body, under the system cards and above Tonight's pick.
- The open card is the ribbon's bookmark when it's a recipe (`state.bookmark`), otherwise `state.recent[0]`. Tapping it reuses the ribbon's `ok-scroll` restore, so it reopens at the saved scroll spot. The level comes back through `levelFor` (`state.levels`). The header ribbon now only shows for Acura treat bookmarks, so the same thing isn't on Home twice.
- The fan shows up to 3 favourites. Its "Favourites" label scrolls to `#favSec` (the existing Favourites section, unchanged). Category tiles are untouched. No new saved-data keys.
- Test: `pwtest/t143.mjs` (393 light/dark, 393 and 360 Bigger text: table shows, nothing spills out, resumes at Fancy and the same scroll spot).

## Update 14.2 — Crispy Fish Tacos with Garlic-Lime Crema (2026-11-25)
- One recipe only (Corey's request): `recipes/seafood/12-crispy-fish-tacos-with-garlic-lime-crema.json`, generated by `app_src/b14/fish142.py`. Main method: air fryer (200°C, 8–10 min in batches, flip once, 70°C; Corey's choice). The oven method (220°C rack, 12–14 min) sits in a new optional `oven` field, shown as "Oven version" under Good to know (app.js, next to `airFryer`). Basic leaves the slaw undressed and drops tomato and avocado. Fancy adds mango salsa and smoked paprika in the crema.
- Pairs both ways with Mild Taco Seasoning (spice-blends-01, `sb.py`). New price keys: `tex-mex-cheese-shredded`, `mild-taco-seasoning`, `wild-pacific-cod-fillets-frozen` (Seaquest Wild Pacific Cod, 400 g, $7.50, Corey's pick; 600 g needed, so buy 2 bags). Swaps: haddock or pollock; basa is cheapest but softer. Photo in `img14/map142.txt`.
- **Future idea from Corey (not built yet):** a Sauces spot that shows all the sauces across the recipes (crema, tartar, gravies, pan sauces, dressings…) and how to make each one.

## Update 14.1 — Holiday recipes: Thanksgiving, Valentine's, Easter (2026-11-23)
- 13 recipes in `recipes/holidays/` (category `holidays`, not a book chapter, no Home tile), generated by `app_src/b14/hol1.py` (Thanksgiving 01–05), `hol2.py` (Valentine's 06–09) and `hol3.py` (Easter 10–13). `tags.holiday` picks the season and `tags.course` picks the section: "The main event", then "Sides and sweets" (or "Something sweet" for Valentine's).
- Mains (01, 06, 07, 10) join Tonight's pick and the wheel only in their holiday window. Sides and desserts never do.
- 12 new price keys (prices.json now has 234). Pantry names avoid accents so the slug matches (e.g. "Pure pumpkin puree").
- Photos: `img14/map141.txt`. Test: `pwtest/t141.mjs` (5 seasonal states × 4 widths × light/dark × Bigger text, live switches on Jan 31→Feb 1 and Feb 14→15, end-of-season redirect from #/holiday, all 13 pages at every level, #/holidays, holrow, pools, book, search).
- Fix: the kicker star on #/holiday and #/holidays had no size rule outside `.xm`, so it rendered huge. Now `.hol`/`.hols .kicker svg` share the Christmas rule. It wasn't visible in 14.0 because there were no holiday recipes yet.
- The weather fetch (open-meteo) can return 429 during long test runs. That's external and harmless.

## Update 14.0 — Breakfast & Brunch, Spice Blends, seasonal tab slot (2026-11-23)
- Generators in `app_src/b14/` (`lib.py` helpers, `bf1–5.py` breakfast, `sb.py` blends, `extras140.py` add-only `airFryer`/`drink` on 13 crispy + 29 Fancy-night recipes; it inserts keys as text and asserts nothing else changes). Dry-run with `python3 dry.py file.py` (writes /tmp/dry). Photos map `img14/map140.txt`.
- New optional recipe fields: `drink` (DRINK PAIRING card) and `airFryer` ("Air fryer version" in Good to know). `keeps.room`/`keeps.thaw` used for baked goods.
- Categories: `breakfast` (10), `spice-blends` (8, `"noun":"blend"`, course `blend`), `holidays` (0 so far; reserved). Book order: … Comfort & Soups (VII), Christmas (VIII, unchanged), Breakfast (IX), Spice Blends (X). `holidays` is never a book chapter and never a Home tile (`bookCats`, Home `cats` filter).
- Blends: no Mark as cooked / Plan tonight / Cook for me / Acura's share (hidden, bindings kept); DONENESS card reads FOOD SAFETY without the thermometer line. Breakfast and blends never join the dinner pickers (`NOT_DINNER`).
- Seasonal tab slot (Corey): ONE slot before Acura. Christmas Nov 1–Dec 31 (was Nov–Feb; pickers follow `xmasSeason`). Holidays use `HOLIDAY_WINDOWS`: Valentine's Feb 1–14, Thanksgiving Sept 25–Oct 14, Easter = computus Sunday −14 days … Easter Monday. In season the holiday takes the slot (`#/holiday`, short labels Valentine / Easter / Harvest so 7 tabs keep today's size); its mains join the pickers only then. Out of season: a quiet `.holrow` at the very foot of Home opens `#/holidays` (all sections, next first); `#/c/holidays` redirects there. Search keeps them all year.
- Tab bar: grid columns = tab count (6 or 7), so no gap; 7-tab size is unchanged from 13.x. A day change while open re-syncs (60 s check + visibilitychange) and cross-fades the bar (`#tabbar.swap`), boot sync happens under the splash. Test `pwtest/t140.mjs` covers all 4 widths × light/dark × Bigger text × {Christmas, none, holiday} and the Dec 31→Jan 1 switch (no height/page shift).
- Odd tile count: the last Home tile runs full width (`.cats .cat-tile:last-child:nth-child(odd)`), existing tiles untouched.
- Holidays recipes (Thanksgiving, Valentine's, Easter) are planned for 14.1: put them in `recipes/holidays/` with `tags.holiday` and `tags.course`.

## Update 13.7 — Acura's treats 7–20 (2026-11-23)
- Generator `app_src/acura/a2.py` appends 14 treats to `recipes/acura/treats.json` (asserts the file still has exactly the original 6 first and never edits them). Photos in `assets/acura/` (map `img13/mapac.txt`, same cream plate / tan napkin style, ref `img13/ref_acura.jpg`).
- New: turkey-sweet-potato-bites, cheesy-carrot-crunchers, blueberry-oat-crunchers, frozen-watermelon-bites, salmon-sweet-potato-bites, dried-apple-rings, birthday-pupcakes, liver-training-bites, green-bean-crisps, chicken-ice-cubes, kibble-pumpkin-stuffer, pb-oat-balls, cranberry-oat-stars, pumpkin-pup-pancakes.
- Safety: no onion, garlic, salt, sweeteners, nutmeg or raisins; peanut butter always flagged xylitol-free; pumpkin flagged "not pie filling"; apple seeds/cores out; meat to 74°C (salmon 70°C before mixing, bites to 74°C because of the egg). Liver flagged as vitamin A rich. kcal per piece are rough estimates from typical USDA values for the ingredients (same "~" style as the first six).
- Warn texts avoid the audit's dog-safety words so audit stays at the 20-finding baseline.

## Update 13.6 — 20 more dinners, Corey's 80 done (2026-11-23)
- Generators `app_src/b13/c7.py` and `c8.py`; photos mapped in `img13/map136.txt`; prices added by `app_src/b13/prices136.py`. Safe dry run of any generator: `python3 app_src/b13/dry.py cX.py` (writes to /tmp/dry only).
  - chicken 23 Parmesan-crusted chicken & green beans, 24 baked wings & fries, 25 Caesar wraps
  - pasta-italian 14 ham & cheese calzones (prep 90 incl. 1 h rise), 15 rosé penne (meatless), 16 pepperoni pizza pasta bake (serves 6)
  - beef-turkey 18 turkey meatball subs, 19 pot roast (serves 6), 20 turkey burgers & sweet potato fries
  - steak-pork 11 striploin & loaded baked potatoes, 12 peameal bacon on a bun, 13 oven pork chops & applesauce
  - seafood 10 panko haddock & lemon rice, 11 seafood chowder (serves 6)
  - takeout-at-home 10 chicken satay, 11 Halifax donairs, 12 beef chow mein
  - comfort-soups 13 chicken gnocchi, 14 French onion (beef broth, so not called meatless), 15 mild chicken tortilla (all serve 6)
- 13 new price keys (prices.json 210): chicken-wings, romaine-hearts, rotini, ground-turkey, beef-blade-roast, red-wine, peameal-bacon, kaiser-buns, peanut-butter, potato-gnocchi, black-beans-canned, bay-scallops-frozen, oyster-crackers. keycheck: none missing.
- Temps: chicken and ground turkey 74°C, ground beef/donair loaf 71°C, peameal and pork chops 71°C, striploin 63°C (71°C medium), pot roast braised to ~90°C, haddock/cod 70°C, shrimp and scallops 74°C, reheats 74°C.

## Update 13.5 — 20 more dinners (2026-11-23)
- Generators `app_src/b13/c5.py` and `c6.py` (c6 local helpers KETCH, WOR). Photos mapped in `img13/map135.txt`.
  - chicken 19 souvlaki & lemon potatoes, 20 crispy chicken burgers, 21 cordon bleu, 22 roast chicken & pan gravy (82°C thigh)
  - pasta-italian 11 stuffed shells (serves 6), 12 pepperoni pizza (prep 85 incl. 1 h rise), 13 chicken & bacon penne
  - beef-turkey 15 Korean-style beef bowls, 16 cabbage roll casserole (serves 6), 17 beef enchiladas
  - steak-pork 08 oven BBQ back ribs & corn, 09 sausages & mash, 10 brown sugar ham steak & scalloped potatoes
  - seafood 08 shrimp tacos, 09 salmon cakes; takeout-at-home 08 chicken pad Thai, 09 chicken katsu
  - comfort-soups 10 split pea & ham, 11 lasagna soup, 12 mild beef chili (all serve 6)
- 23 new price keys (prices.json 197): the 18 new ones plus the 5 older gaps (fresh-mozzarella, aged-white-cheddar, frozen-pearl-onions, balsamic-vinegar, striploin-steak). keycheck now reports none missing.
- Steps name herbs as "dried thyme" / "dried oregano" so audit's herb rule stays at the 20-finding baseline.
- seafood-02 garlic butter shrimp said 70°C; now 74°C (Health Canada, shellfish) in doneness and the final step.
- js `nameFor`: a leading container word (can, jar, slice, rack, ear, bag, package, head) now follows the shown count both ways ("1 can (398 ml) …", "2 cans (796 ml) …"; "(398 ml each)" drops "each" at one). Found by scalex at 3 servings on cabbage roll casserole and chili ("1 cans"). pwtest `scalex.mjs` plural check now also covers slices, racks, ears and bags.
- audit_recipes.py: the "fish without a safe temp" rule looks at ingredient names only (the garlic shrimp fun fact mentions salmon).
- Temps: chicken pieces 74°C, whole chicken 82°C thigh, ground beef 71°C, pork sausages/ribs 71°C, shrimp 74°C, salmon cakes 74°C (egg), precooked ham reheated to 74°C.

## Update 13.4 — 20 more dinners (2026-11-23)
- Generators `app_src/b13/c3.py` and `c4.py`. New `dlib.py` helpers: `C(lines)` (cost total computed from the lines), CHED, MOZ, SCREAM, PANKO, CARROT, CELERY. `xlib.make` now also asserts every `pairs` id exists (or is listed in `PENDING`).
  - chicken 16 shawarma rice bowls, 17 one-pan cheesy chicken & rice, 18 oven BBQ drumsticks & wedges
  - pasta-italian 09 spaghetti Bolognese, 10 sausage & tomato rigatoni
  - beef-turkey 12 cheeseburgers & oven fries, 13 beef stroganoff, 14 beef & bean burritos
  - steak-pork 05 oven pulled pork sandwiches (serves 6), 06 pan-seared sirloin & garlic butter potatoes, 07 maple-glazed pork tenderloin & sweet potatoes
  - seafood 05 oven fish & chips, 06 shrimp scampi linguine, 07 crispy coconut shrimp
  - takeout-at-home 05 cashew chicken, 06 pork egg roll bowls, 07 mild Mongolian beef
  - comfort-soups 07 creamy tomato soup & grilled cheese, 08 chicken & dumplings, 09 hamburger soup
- 23 new price keys (prices.json 174), incl. red-onions and baguette that were missing before. Still missing (older): fresh-mozzarella, aged-white-cheddar, frozen-pearl-onions, balsamic-vinegar, striploin-steak.
- Pasta-water salt is now 1 tbsp (`salt2`) in every pasta recipe.
- `app_src/b13/deepcheck.py REGEX`: flags ingredients never named in step text, doneness temps missing from steps, and meat recipes with no safe temp in the steps. It found steps that only said "no pink" / "steaming hot": sloppy Joes, cheeseburger macaroni, baked ziti, ham chowder, ginger beef (13.3) and burritos, stroganoff, hamburger soup, Bolognese, Mongolian beef (13.4) now state 71°C / 63°C / 74°C in the step.
- pwtest `scalex.mjs`: the "1 cloves" plural check matched "11 cloves" (false alarm on shrimp scampi at 7 servings); now anchored to a word start.
- Temps: chicken 74°C, ground meat 71°C, pork shoulder/tenderloin 71°C (shoulder taken on to ~90°C to pull), sirloin and beef strips 63°C, fish 70°C, shrimp opaque/70°C, reheats 74°C.

## Update 13.3 — 20 new dinners (2026-11-23)
- Generators `app_src/b13/c1.py` and `c2.py` (helpers `dlib.py`: herb, SP, BROTH(kind=), EGGS, RWATER, LEMON, MILK, CREAM, PARM, FLR, OREG, THY). Numbered after each category's current max; existing gaps left alone. All serve 4 (`NOTE2`) except baked ziti, tuna casserole, chicken noodle soup, chowder and meatloaf (6).
  - chicken 11 butter chicken, 12 pot pie, 13 sheet-pan lemon garlic chicken, 14 air fryer tenders & fries, 15 quesadillas
  - pasta-italian 07 creamy tomato tortellini, 08 baked ziti
  - beef-turkey 08 sloppy Joes, 09 Salisbury steak, 10 cheeseburger macaroni, 11 glazed meatloaf
  - steak-pork 03 honey garlic pork chops, 04 pork schnitzel
  - seafood 03 lemon butter cod, 04 tuna noodle casserole
  - takeout-at-home 03 sweet and sour chicken, 04 crispy ginger beef
  - comfort-soups 04 chicken noodle soup, 05 ham & potato chowder, 06 Swedish meatballs
- No new chapters yet: the 80 go into the existing categories first; new chapters (breakfast, holidays, spice blends) are held until after the recipes, per Corey's priority.
- 22 new price keys (prices.json 151). `app_src/b13/keycheck.py` lists any recipe price key missing from prices.json (7 older ones were already missing before 13.3: red-onions, fresh-mozzarella, aged-white-cheddar, frozen-pearl-onions, balsamic-vinegar, baguette, striploin-steak).
- audit_recipes.py: the olives rule no longer matches the `olive-oil` price key.
- Temps: chicken 74°C, ground beef/pork 71°C, pork chops/schnitzel 71°C, cod 70°C, ginger beef fried well past 63°C, reheats 74°C.
- Recipe pills: a "Freezer-friendly" badge is skipped when `tags.leftovers` already has freezer (it showed twice on beef stew and several Christmas recipes).


## 2.4 Organized — final pass (Dec 2026)
- Spice racks are two places. `#/spices` (viewSpices) is the Home hub: Our blends on the wooden rack + spices by kind, each spice opens `openSpiceCard` (dinners that use it, from pantryCatalog().recipes). It reads and writes NO stock (jarBtn no longer shows low jars). `#/pantry/spices` (viewPantrySpices, tab = Pantry via tabOf) is the stock rack: rack/list, level tiles/segments, Add low & out to grocery list, plus homemade blend jars (`state.pantry[jarKey].jar`). `redrawPantry()` redraws the right one after a level change (pantrySetLevel, openPantryItem).
- Home "Spice rack & sauces" now starts with `shelfTiles()` (two hub tiles, still `.shelfnav a[href="#/spices"|"#/sauces"]`); Pantry uses `shelfNavHTML(true)` (Spice rack → #/pantry/spices, All spices, All sauces); the hidden-section fallback still uses plain chips.
- New settings (all additive keys in state.settings, read with defaults, nothing migrated): `startTab` (home|pantry|grocery|planner, applied in boot() only when the launch hash is empty), `showWeather` (false hides the wxLine on the greeting; default shown), `grocerySort` (aisle|az|recent), `lowBadge` (Pantry tab count of low/out, `#pantryBadge` in index.html, updateBadge), `spiceView`, `pantrySpiceView`, `sauceView` (each also writes the remembered view in `ourkitchen.views` through setViewPref so it applies immediately; pantryView existed already).
- Settings sections (jump grid, `.setjump`): Look & feel, Seasonal touches, Sounds, Home & launch, Cooking, Measurements, Shelves & lists, Us & this phone, Budget, Recipes (own/hidden/deleted as `.setsub`), Backup & more. `.setgroup` is a framed card.
- `emptyCard(art, title, text, cta, style)` is the one empty-state shape (title in --fd caps, one line, optional next step).
- Look layer: last block of css/app.css ("2.4 — Organized"): bookmark section heads, pill chips, raised buttons, rounded sheets with grip + gold last action, solid empty cards, hub tiles, `.stockbar`, cook-mode `.cfl` pills.
- Home chapters: `.cats` is three across (last tile spans the rest of the row); tile images, edge mask and frames unchanged. moodsHTML picks a different picture per mood (`used` set).
- pantry-art svg(): cat 'spices' uses viewBox "21 26 36 45" with `<use width="80" height="72">` (symbol at its own size, cropped to the jar), so jars fill the 64px art box and stand on the plank. Other items keep "6 12 68 60" exactly.
- Grocery: the add row moved up, directly under the store bar (before the fridge snap and trip card).
- What's new id for this update: `u240-2026-12` (the pass-1 `u240-2026-11` was already live, so the card shows again with the full list). The name may be renumbered later.
- Tests live in /workspace/pwtest (copy in /workspace/cookbook/tools/v24): `EXTRA=t21a.mjs WN=u240-2026-12 bash fullpass.sh TAG`, `bash fonts22.sh` (needs port 8771 → serve2), `live_tmp.mjs`, `snap24.mjs` (screenshots).
