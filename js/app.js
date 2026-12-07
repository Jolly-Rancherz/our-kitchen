/* Our Kitchen — Corey ♥ Faith
   Vanilla JS single-page app. All data lives in one state object in localStorage
   (key "ourkitchen.v1"), structured so shared sync could be added later:
   every collection is keyed by id and carries updatedAt timestamps. */
(() => {
'use strict';

// ---------------------------------------------------------------- constants
const STORE_KEY = 'ourkitchen.v1';
const BANNED = [[/mushroom/i, 'mushrooms'], [/mustard/i, 'mustard'], [/\bolives?\b(?!\s+oil)/i, 'olives']];
const PANTRY_CATS = [
  ['meat', 'Meat & Seafood'], ['produce', 'Vegetables & Fresh'], ['dairy', 'Dairy, Eggs & Cheese'],
  ['grains', 'Pasta, Rice & Grains'], ['sauces', 'Sauces & Condiments'], ['spices', 'Spices & Seasonings'],
  ['baking', 'Baking & Pantry Staples'], ['frozen', 'Frozen'], ['other', 'Other'],
];
const PCAT = Object.fromEntries(PANTRY_CATS);
const LEVELS = [['lots', 'Lots', 'Have lots'], ['have', 'Have', 'Have it'], ['low', 'Low', 'Running low'], ['out', 'Out', 'Out']];
const FILTERS = [
  { key: 'price', label: 'Price', opts: [['$', '$', 'under $20'], ['$$', '$$', '$20–30'], ['$$$', '$$$', 'over $30']] },
  { key: 'time', label: 'Time', opts: [['under-30', 'Under 30 min'], ['30-45', '30–45 min'], ['up-to-60', 'Up to 1 hour']] },
  { key: 'method', label: 'Cooking method', opts: [['air-fryer', 'Air Fryer'], ['oven-bake', 'Oven Bake'], ['one-pan', 'One Pan / One Pot'], ['stovetop', 'Stovetop']] },
  { key: 'base', label: 'Base', opts: [['rice', 'Rice'], ['pasta', 'Pasta'], ['noodles', 'Noodles'], ['potatoes', 'Potatoes'], ['bread-wraps', 'Bread & Wraps']] },
  { key: 'occasion', label: 'Occasion', opts: [['weeknight', 'Weeknight Easy'], ['date-night', 'Date Night'], ['takeout-night', 'Takeout Night'], ['comfort-night', 'Comfort Night']] },
  { key: 'leftovers', label: 'Leftovers', opts: [['lunch', 'Great for Lunch'], ['freezer', 'Freezer-Friendly']] },
];
const TAGLABEL = {};
FILTERS.forEach((g) => g.opts.forEach((o) => { TAGLABEL[g.key + ':' + o[0]] = o[1]; }));

// ---------------------------------------------------------------- icons
const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  heart: '<path d="M12 20.5s-7.5-4.9-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.3-7.5 10.2-7.5 10.2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.2 6.2a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M7 5v14l11-7z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
  share: '<path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.2"/><circle cx="17" cy="20.5" r="1.2"/>',
  pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 6.5c0-1 .8-1.5 1.5-2M13 6.5c0-1 .8-1.5 1.5-2"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4.5 7h15M10 4h4M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.5.8-1.6 2.2-3.1 3.5M6.4 7.4C4.6 8.6 3.2 10.4 2.5 12c1 1.5 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  jar: '<path d="M8 3h8v3H8zM7 6h10l1 3v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9z"/><path d="M9 12h6v4H9z"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  // before-you-start icons
  thaw: '<path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5L4.9 17.5"/><path d="M9.5 3.5L12 5.5l2.5-2M9.5 20.5l2.5-2 2.5 2"/>',
  oven: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><rect x="7" y="12" width="10" height="5"/>',
  airfryer: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M5 11h14M9 15h6M12 6.5h.01"/>',
  rice: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M7 8c1-2 3-3 5-3s4 1 5 3"/>',
  knife: '<path d="M4 20L16 8c2-2 4-2 4 0v1L8 21z"/><path d="M14 10l2 2"/>',
  cheese: '<path d="M3 17l9-11 9 6v5z"/><path d="M3 17h18M8 13.5h.01M14 14h.01M16 11.5h.01"/>',
  cup: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/>',
};
ICON.thumbUp = '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7"/>';
ICON.thumbDown = '<path d="M17 13V4h3v9zM17 13l-4 7c-1.5 0-2.5-1-2.2-2.6l.6-3.4H5a2 2 0 0 1-2-2.3l1.2-6A2 2 0 0 1 6.2 4H17"/>';
ICON.dice = '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/>';
ICON.moon = '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';
ICON.pantry = '<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M8 3h8v4H8zM6 12h12"/>';
// the 2.0 update: ink icons for the "at a glance" strip (#27)
ICON.stove = '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.2"/>';
ICON.skillet = '<ellipse cx="10" cy="13" rx="7" ry="5"/><path d="M17 12.2l5-1.6"/><path d="M6.5 12.4c1.5-1.2 5.5-1.2 7 0"/>';
ICON.flake = '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>';
ICON.ahead = '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.8 1.8M9 2.8h6"/>';
ICON.mild = '<path d="M7 18c4.5 0 9-4 9.5-10.5"/><path d="M16.5 7.5c.2-1.6 1.2-2.7 2.8-3"/><path d="M7 18c-2.2 0-3-2-1.5-3.3 3-2.6 6.5-4.4 11-7.2"/><path d="M4 20L20 4"/>';
// update 10: the cookbook's gold ornamental rule (a small matte flourish between two hairlines)
const ORN = '<div class="orn" aria-hidden="true"><i></i><svg viewBox="0 0 64 16"><path d="M32 3c2.4 2.8 2.4 7.2 0 10-2.4-2.8-2.4-7.2 0-10zM26 8c-3-3.6-8-4-12-1.4 4 .8 7 1.8 12 1.4zM38 8c3-3.6 8-4 12-1.4-4 .8-7 1.8-12 1.4zM26 8c-3 3.6-8 4-12 1.4 4-.8 7-1.8 12-1.4zM38 8c3 3.6 8 4 12 1.4-4-.8-7-1.8-12-1.4z"/><circle cx="8" cy="8" r="1.4"/><circle cx="56" cy="8" r="1.4"/></svg><i></i></div>';
const roman = (n) => [['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]].reduce((o, [r, v]) => { while (n >= v) { o += r; n -= v; } return o; }, '');
const svg = (name, extra = '') => `<svg viewBox="0 0 24 24" ${extra}>${ICON[name] || ICON.pot}</svg>`;
// 2.0 #39: a hand-drawn pencil tick (drawn in with stroke-dashoffset)
const CHECK = '<svg viewBox="0 0 24 24"><path d="M4.2 13.2c1.4.9 2.9 2.4 4.4 4.6.4.6.9.6 1.2 0 2.2-4.6 5.4-8.4 9.9-11.6"/></svg>';

// ---------------------------------------------------------------- helpers
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const now = () => Date.now();
const uid = () => Math.random().toString(36).slice(2, 9) + now().toString(36).slice(-4);
const money = (n, dec) => '$' + (dec || (n % 1 && n < 100) ? Number(n).toFixed(2) : Math.round(n));
const pad2 = (n) => String(n).padStart(2, '0');
const monthKey = (d = new Date()) => d.getFullYear() + '-' + pad2(d.getMonth() + 1);
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
const monthName = (key) => { const [y, m] = key.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }); };
const shortDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }); };
const priceTier = (t) => (t < 20 ? '$' : t <= 30 ? '$$' : '$$$');
// whole dollars that never contradict the tier ($30.40 shows as ~$31 next to $$$, $19.60 as ~$19 next to $)
const tierDollars = (t) => { const d = Math.round(t); return t > 30 ? Math.max(31, d) : t < 20 ? Math.min(19, d) : d; };
const timeBucket = (m) => (m <= 30 ? 'under-30' : m <= 45 ? '30-45' : 'up-to-60');
const bannedIn = (text) => BANNED.filter(([rx]) => rx.test(text)).map(([, w]) => w);

// fractions for kitchen units
const FR = [[0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
function fraction(q) {
  let whole = Math.floor(q); const rest = q - whole;
  let best = FR[0], d = 9;
  for (const f of FR) { const dd = Math.abs(rest - f[0]); if (dd < d) { d = dd; best = f; } }
  if (best[0] === 1) { whole += 1; best = FR[0]; }
  if (!whole && !best[1]) return '⅛';
  return (whole ? whole : '') + best[1];
}
const PLURAL = { cup: 'cups', clove: 'cloves', crown: 'crowns', slice: 'slices', can: 'cans', head: 'heads', bunch: 'bunches', package: 'packages', jar: 'jars', strip: 'strips' };
// update 11.2: scaled amounts read like a cookbook — eggs, bay leaves, slices and strips stay whole; 3+ tsp become
// tbsp and 4+ tbsp become cups when that lands on a kitchen fraction (6 tsp → 2 tbsp, 8 tbsp → ½ cup); tiny cups and
// tbsp step down (⅛ cup → 2 tbsp, ¼ tbsp → ¾ tsp), 1000+ g reads in kg, and the plural follows the number shown
const WHOLE = /\begg|bay lea|\bslices?\b|\bstrips?\b|tortilla|\bbuns?\b|\brolls?\b|fillet/i;
const onFR = (x) => FR.some(([v]) => Math.abs((x - Math.floor(x)) - v) < 0.02);
function fmtQty(q, unit, name) {
  if (q == null) return '';
  if (unit === 'tsp' && q >= 3 && onFR(q / 3)) { q = q / 3; unit = 'tbsp'; }
  if (unit === 'tbsp' && q >= 4 && onFR(q / 16)) { q = q / 16; unit = 'cup'; }
  if (unit === 'cup' && q < 0.24) { q *= 16; unit = 'tbsp'; }
  if (unit === 'tbsp' && q < 0.9) { q *= 3; unit = 'tsp'; }
  if (unit === 'kg' && q < 1) { q *= 1000; unit = 'g'; } else if (unit === 'L' && q < 1) { q *= 1000; unit = 'ml'; }
  else if (unit === 'g' && q >= 1000) { q /= 1000; unit = 'kg'; } else if (unit === 'ml' && q >= 1000) { q /= 1000; unit = 'L'; }
  let txt;
  if (['clove', 'slice', 'strip'].includes(unit) || (!unit && name && WHOLE.test(name))) txt = String(Math.max(1, Math.round(q)));
  else if (['cup', 'tbsp', 'tsp', 'lb'].includes(unit)) txt = fraction(q);
  else if (unit === 'g' || unit === 'ml') txt = String(q >= 100 ? Math.round(q / 10) * 10 : Math.max(5, Math.round(q / 5) * 5));
  else if (unit === 'kg' || unit === 'L') txt = String(Math.round(q * 20) / 20).replace(/\.?0+$/, '');
  else txt = fraction(Math.max(0.5, Math.round(q * 2) / 2));
  const u = unit ? (txt !== '1' && !/^[⅛¼⅓½⅔¾]$/.test(txt) && PLURAL[unit] ? PLURAL[unit] : unit) : '';
  return (txt + (u ? ' ' + u : '')).trim();
}

// a bare count of one reads singular ("1 large egg", "1 bay leaf"); counts with a unit keep their own noun
const ONE = /^[⅛¼⅓½⅔¾]?$|^1$/;
// update 13.5: a leading container word follows the count too: "1 can (398 ml) tomato sauce", "1 slice bacon",
// "2 cans (796 ml) crushed tomatoes" (not "1 cans (398 ml each)" or "2 can (796 ml)")
const CONT = /^(can|jar|slice|rack|ear|bag|package|head)s?\b/;
const nameFor = (name, amt) => {
  if (!amt || !/^[\d⅛¼⅓½⅔¾]+$/.test(amt)) return name;
  if (ONE.test(amt)) return name.replace(/\bleaves$/, 'leaf').replace(/(egg|carrot|orange|onion|tortilla|banana|lemon|roll|shell|breast|noodle|tomato|potato|apple|cake)(e?s)$/, '$1')
    .replace(CONT, '$1').replace(/\((\d[\d.,]* ?(?:ml|g|kg|L)) each\)/, '($1)');
  return name.replace(CONT, '$1s');
};
// ---------------------------------------------------------------- state
const DEFAULT_STATE = () => ({
  v: 1,
  createdAt: now(), updatedAt: now(),
  device: uid(),
  profile: { me: null, names: ['Corey', 'Faith'] },
  settings: { theme: 'auto', bigText: false, budgetMin: 350, budgetMax: 400, takeoutCost: 50, welcomed: false, anniversary: '',
    // update 2 (added fields only)
    units: 'both', temp: 'both', snow: true, hearts: true, haptics: true, autoRestock: true, lastBackup: null, backupSnooze: null, cook: {},
    // update 3 (added fields only)
    sounds: false, chime: 'bell', shake: false, playlist: '', dinnerAt: '18:30', seasonal: true,
    // update 12.2 (added field only): the store we shop at, drives the list title, prices and the Flipp flyer link
    store: 'nofrills',
    // the 2.0 update (added fields only): paper, kitchen textures, calm mode, alarm volume, default recipe level, keep awake
    paper: 'seasonal', textures: true, calm: false, volume: 1, defLevel: 'classic', awake: true, mise: true,
    // update 12.4 (added fields only): page-turn sounds and the night-reading lamp in the book
    bookSound: false, bookLamp: false,
    // update 12.6 (added field only): who takes the mains when we cook together
    togetherMain: 'Corey',
    stripMoveHide: false },
  favourites: { 'comfort-soups-01': now() },      // recipeId -> ts (Mom's soup pre-hearted)
  recent: [],          // [recipeId]
  hidden: {},          // recipeId -> ts
  checks: {},          // recipeId -> { i: {key:1}, s: {idx:1}, at }
  servings: {},        // recipeId -> n
  pantry: {},          // pantryKey -> { name, cat, level, at }
  grocery: {},         // itemId -> { id, name, cat, key, from, checked, at }
  cooked: {},          // entryId -> { id, recipeId, title, date, amount, estimate, by, at }
  custom: {},          // recipeId -> recipe object (add-your-own)
  ratings: {},         // recipeId -> 1..5
  notes: {},           // recipeId -> text
  photos: {},          // recipeId -> [{ id, data, date }]
  leftovers: {},       // id -> { id, recipeId, title, date, portions }
  picks: {},           // id -> { id, recipeId, ok, date, by }
  seededSoup: 1,
  // update 2 (added collections only — nothing above changes shape)
  seenWhatsNew: null,  // id of the last "What's new" card dismissed
  loveNotes: {},       // recipeId -> { text, by, at, date }
  stories: {},         // recipeId -> text (family recipe story)
  freezer: {},         // id -> { id, name, portions, date, at }
  wish: {},            // id -> { id, text, by, date, at }
  prices: {},          // pantryKey -> { price, at, date, src, name } (learned from receipts)
  turn: null,          // 'Corey' | 'Faith' — whose turn to pick
  guests: {},          // recipeId -> people (guest mode)
  edits: {},           // recipeId -> edited copy of a built-in recipe
  versions: {},        // recipeId -> { prev, at } (the version before the last edit)
  milestones: {},      // key -> date reached
  recapSeen: {},       // monthKey -> ts (monthly recap card dismissed)
  // update 3 (added collections only — nothing above changes shape)
  favBy: {},           // recipeId -> { Corey: ts, Faith: ts } (who loves it)
  tonight: null,       // { date, recipeId, by, eatAt, at }
  nicknames: {},       // recipeId -> our name for it
  signature: null,     // recipeId of our signature dish
  dateNight: null,     // { date, time, recipeId, note, by, at }
  dessertJar: {},      // id -> { id, text, by, date, at, made }
  tasteTests: {},      // id -> { id, recipeId, date, guesses: {Corey, Faith}, result, at }
  dishes: {},          // id -> { id, date, who, at } (coin flips)
  flashSeen: {},       // date -> ts
  annivSeen: {},       // year -> ts
  groceryDate: null,   // { on, start, split: { itemId: name } }
  acura: { favs: {}, baked: {}, notes: {}, ratings: {}, profile: {}, given: {}, photos: {}, paws: {} }, // dog treats — kept apart from our pantry & budget
  // update 7 (added collections only — nothing above changes shape; acura gains photos: id -> { id, data, date, at })
  plan: {},            // ISO date -> { recipeId, by, at, synced } (week plan; today's becomes tonight's plan once)
  staples: null,       // [{ name, cat }] once edited (until then the starter staples list is shown)
  storePrices: {},     // update 12.2: storeId -> pantryKey -> { price, date, name, src: 'receipt' | 'entry' } (what we paid there)
  priceLog: {},        // pantryKey -> [{ price, date, name }] every receipt price, newest last (state.prices keeps the latest)
  noteMeta: {},        // recipeId -> { by, at } who last edited our notes
  places: {},          // id -> { id, name, date, dish, note, by, at } places we love
  mystery: null,       // { recipeId, by, at, revealed } mystery meal in progress
  thanks: {},          // id -> { id, from, to, text, date, at, seen } thank-you jar
  dateMenus: {},       // monthKey -> { starter, main, dessert, at } date-in menu we chose
  // update 9 (added collections only — nothing above changes shape; acura gains paws: treatId -> ts, cooked entries gain level)
  levels: {},          // recipeId -> 'basic' | 'fancy' (last level used; missing = Classic, the recipe as written)
  buyLog: {},          // 2.0 #72: { pantryKey: [iso dates we ticked it on the list] } (last 12)
  sauceSwap: {},       // 2.0 #54: { recipeId: { group, sauce, at } } a recipe's sauce swapped for another from the shelf
  pinNote: null,       // 2.0 #11: { text, by, at } the note pinned on Home
  cookSign: null,      // 2.0 #78: { date, who, by } tonight's who's-cooking sign (only counts on its date)
  favOrder: [],        // 2.0 #3: favourite recipe ids in our own shelf order (new favourites go to the front)
  sauceLv: {},         // 2.0: sauceId -> 'basic' | 'fancy' on the Sauce Shelf (missing = the Start recipes on level)
  levelNotes: {},      // recipeId -> { basic|classic|fancy: { text, by, at } } quick 'how was it' per level
  fancyNight: {},      // recipeId -> ts (marked Fancy night: opens on Fancy with plating tips)
  bookmark: null,      // { h, y, at } the gold ribbon: last recipe page and where it was scrolled
  ourDish: null,       // { id, date: 'YYYY-MM-DD' | '', remind, at, seen: { year: ts } } the one meal that's ours
  // update 9.1 (added only)
  scratched: {},       // recipeId or 'acura-<treatId>' -> ts the first-time scratch card was revealed
  // update 9.3 (added only; state.edits entries saved from now on also carry refs: 1, item refs, step srefs, lvAdd)
  deleted: {},         // built-in recipeId -> ts deleted (gone from every list; Settings → Deleted recipes restores it)
  // update 12.7 (added only)
  dateFund: null,      // { start: 'YYYY-MM', goal, at, cashed: [{ date, amount, at }] } the date-night jar
});
let state = load();
function load() {
  try { return migrate(JSON.parse(localStorage.getItem(STORE_KEY))) || DEFAULT_STATE(); } catch (e) { return DEFAULT_STATE(); }
}
// add-only migration, shared by app start and Restore: fills in collections an older save doesn't have yet and never
// changes an existing value. Returns null when the object isn't an Our Kitchen state (version 1).
function migrate(raw) {
  if (!raw || raw.v !== 1) return null;
  const d = DEFAULT_STATE();
  const st = { ...d, ...raw, settings: { ...d.settings, ...raw.settings }, profile: { ...d.profile, ...raw.profile } };
  ['storePrices', 'loveNotes', 'stories', 'freezer', 'wish', 'prices', 'guests', 'edits', 'versions', 'milestones', 'recapSeen', 'favBy', 'nicknames', 'dessertJar', 'tasteTests', 'dishes', 'flashSeen', 'annivSeen', 'plan', 'priceLog', 'noteMeta', 'places', 'thanks', 'dateMenus', 'levels', 'levelNotes', 'fancyNight', 'scratched', 'deleted', 'bookBookmarks'].forEach((k) => { if (!st[k] || typeof st[k] !== 'object') st[k] = {}; });
  if (!st.acura || typeof st.acura !== 'object') st.acura = d.acura;
  ['favs', 'baked', 'notes', 'ratings', 'profile', 'given', 'photos', 'paws'].forEach((k) => { if (!st.acura[k] || typeof st.acura[k] !== 'object') st.acura[k] = {}; });
  if (!st.seededSoup) { st.favourites = { ...st.favourites, 'comfort-soups-01': st.favourites['comfort-soups-01'] || now() }; st.seededSoup = 1; }
  return st;
}
let saveTimer;
function save() {
  state.updatedAt = now();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { toast('Storage is full — export a backup'); }
    if (typeof maybeSnapshot === 'function') maybeSnapshot();
  }, 120);
  updateBadge();
}
window.addEventListener('pagehide', () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} });

// ---------------------------------------------------------------- data
let INDEX = { categories: [], recipes: [] };
const RECIPE_CACHE = {};
async function loadIndex() {
  const res = await fetch('recipes/index.json', { cache: 'no-cache' });
  INDEX = await res.json();
}
// every recipe in the book: built-ins (minus deleted ones, update 9.3) as edited, then our own. Everything that lists,
// picks, plans, turns pages or counts recipes reads this, so a deleted meal is gone everywhere at once.
function allRecipes() {
  const custom = Object.values(state.custom).map(customSummary);
  return INDEX.recipes.filter((r) => !state.deleted[r.id]).map(bookSummary).concat(custom);
}
function deletedRecipes() { return INDEX.recipes.filter((r) => state.deleted[r.id]).map(bookSummary); }
// a built-in's list summary with our edits laid over it: name, times, cost and (update 9.3) the edited ingredients, so
// search, the pantry, "ready to make" and price/time filters follow the edit
function bookSummary(r) {
  const e = state.edits[r.id]; if (!e) return r;
  const s = { ...r, title: e.title || r.title, subtitle: e.subtitle != null ? e.subtitle : r.subtitle };
  if (!e.refs) return s; // edits saved before update 9.3: name and description only, as before
  const names = []; const pantry = [];
  e.groups.forEach((g) => g.items.forEach((it) => { names.push(it.name); if (it.pantry && !pantry.find((p) => p.name === it.pantry.name)) pantry.push(it.pantry); }));
  const cost = e.cost && e.cost.total > 0 ? e.cost.total : r.cost;
  return { ...s, prep: e.prep, cook: e.cook, total: e.prep + e.cook, servings: e.servings, cost, price: priceTier(cost), ingredients: names, pantry,
    tags: { ...(e.tags || r.tags), price: [priceTier(cost)], time: [timeBucket(e.prep + e.cook)] } };
}
function visibleRecipes() { return allRecipes().filter((r) => !state.hidden[r.id]); }
function catOf(slugName) { return INDEX.categories.find((c) => c.slug === slugName) || { slug: slugName, name: slugName, colour: '#7A4A96' }; }
function summary(id) { return allRecipes().find((r) => r.id === id); }
function customSummary(r) {
  const names = []; const pantry = [];
  r.groups.forEach((g) => g.items.forEach((it) => { names.push(it.name); if (it.pantry && !pantry.find((p) => p.name === it.pantry.name)) pantry.push(it.pantry); }));
  return {
    id: r.id, custom: true, category: r.category, num: r.num, title: r.title, subtitle: r.subtitle || '', image: r.image || null,
    prep: r.prep, cook: r.cook, total: r.prep + r.cook, servings: r.servings, cost: r.cost.total, price: priceTier(r.cost.total),
    tags: { ...(r.tags || {}), price: [priceTier(r.cost.total)], time: [timeBucket(r.prep + r.cook)] }, ingredients: names, pantry,
  };
}
async function getRecipe(id) {
  if (state.custom[id]) return state.custom[id];
  const base = await getBaseRecipe(id);
  const e = base && state.edits[id];
  if (!e) return base;
  // edits are overrides laid over the recipe file (which never changes). Update 9.3 edits keep each ingredient's
  // original ref, so ticks, why notes, step links and the Basic / Fancy changes still find it; lvAdd replaces a
  // level's extra ingredients.
  const r = { ...base, ...e, id, category: base.category, num: base.num, edited: true, baseGroups: base.groups.length,
    costEdited: !!(e.cost && e.cost.total !== base.cost.total) };
  if (e.lvAdd && base.levels) { r.levels = { ...base.levels }; Object.entries(e.lvAdd).forEach(([k, add]) => { if (r.levels[k]) r.levels[k] = { ...r.levels[k], add }; }); }
  return r;
}
async function getBaseRecipe(id) {
  if (RECIPE_CACHE[id]) return RECIPE_CACHE[id];
  const s = INDEX.recipes.find((r) => r.id === id); if (!s) return null;
  const r = await (await fetch(s.file)).json();
  RECIPE_CACHE[id] = { ...r, id, category: s.category, num: s.num };
  return RECIPE_CACHE[id];
}
const recipeLabel = (s) => catOf(s.category).name + ' ' + pad2(s.num);
function pantryKey(name) { return slug(name); }
function pantryCatalog() {
  // every ingredient across all recipes, plus anything added by hand
  const map = {};
  visibleRecipes().forEach((r) => r.pantry.forEach((p) => {
    const k = pantryKey(p.name);
    if (!map[k]) map[k] = { key: k, name: p.name, cat: p.cat || 'other', recipes: [] };
    map[k].recipes.push(r.id);
  }));
  Object.entries(state.pantry).forEach(([k, v]) => { if (!map[k] && v.name) map[k] = { key: k, name: v.name, cat: v.cat || 'other', recipes: [] }; });
  return map;
}
const stockBar = (c) => { const n = c.lots + c.have + c.low + c.out; if (!n) return ''; const w = (v) => (v / n * 100).toFixed(2) + '%'; return `<div class="stockbar" role="img" aria-label="${c.lots + c.have} stocked, ${c.low} low, ${c.out} out, ${c.none} not set"><i class="sb-lots" style="width:${w(c.lots)}"></i><i class="sb-have" style="width:${w(c.have)}"></i><i class="sb-low" style="width:${w(c.low)}"></i><i class="sb-out" style="width:${w(c.out)}"></i></div>`; };
const levelOf = (key) => (state.pantry[key] && state.pantry[key].level) || null;
function setLevel(key, name, cat, level) {
  const cur = state.pantry[key] || { name, cat };
  state.pantry[key] = { ...cur, name, cat, level: cur.level === level ? null : level, at: now() };
  save(); updateBadge();
}
function onList(key) { return Object.values(state.grocery).some((g) => g.key === key && !g.checked); }
function addGrocery(name, cat, key, from, amts) {
  key = key || pantryKey(name);
  const existing = Object.values(state.grocery).find((g) => g.key === key && !g.checked);
  if (existing) {
    if (from && !(existing.from || '').includes(from)) existing.from = existing.from ? existing.from + ', ' + from : from;
    if (amts && amts.length) existing.amounts = (existing.amounts || []).concat(amts);
    existing.at = now(); return false;
  }
  const id = uid();
  state.grocery[id] = { id, name, cat: cat || guessCat(name), key, from: from || '', checked: false, at: now() };
  if (amts && amts.length) state.grocery[id].amounts = amts;
  return true;
}
function guessCat(name) {
  const n = name.toLowerCase();
  const cat = pantryCatalog()[pantryKey(name)];
  if (cat) return cat.cat;
  const rules = [
    ['meat', /chicken|beef|pork|steak|bacon|turkey|shrimp|salmon|fish|sausage|ham|ground/],
    ['produce', /onion|garlic|potato|carrot|broccoli|lettuce|tomato|lemon|lime|apple|banana|celery|corn|spinach|cucumber|avocado|fruit|veg/],
    ['dairy', /milk|cream|cheese|butter|yogurt|egg|parmesan|cheddar|mozzarella/],
    ['grains', /rice|pasta|noodle|spaghetti|fettuccine|penne|bread|tortilla|wrap|bun|flour|oats/],
    ['sauces', /sauce|ketchup|mayo|vinegar|honey|syrup|dressing|salsa|soy/],
    ['spices', /salt|pepper|powder|paprika|seasoning|cumin|oregano|thyme|basil|cinnamon|spice/],
    ['frozen', /frozen|ice cream/],
    ['baking', /oil|sugar|cornstarch|baking|broth|stock|can|beans/],
  ];
  for (const [c, rx] of rules) if (rx.test(n)) return c;
  return 'other';
}

// ---------------------------------------------------------------- UI utils
let toastTimer;
function toast(msg, action, fn) {
  const t = $('#toast');
  t.innerHTML = esc(msg) + (action ? ` <button type="button">${esc(action)}</button>` : '');
  if (action) { $('button', t).onclick = () => { lastUndo = null; fn(); t.classList.remove('show'); }; if (action === 'Undo') lastUndo = { fn, at: now() }; }
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), action ? 5000 : 2600);
}
$('#sheetWrap').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
{ const sb = $('#sheetBody'); if (sb && window.MutationObserver) new MutationObserver(() => sheetHead(sb)).observe(sb, { childList: true }); } // 2.4 part 2: one head for every sheet, also when a sheet redraws itself
function confirmSheet(title, text, okLabel, fn, danger) {
  openSheet(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p>
    <div class="btnrow" style="margin-top:18px"><button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" id="okBtn">${esc(okLabel)}</button></div>`,
  (b) => { $('#okBtn', b).onclick = () => { closeSheet(); fn(); }; });
}
function heartBurst(el) {
  const r = el.getBoundingClientRect();
  const b = document.createElement('div'); b.className = 'burst';
  b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.top + r.height / 2 + 'px';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2; const i2 = document.createElement('i');
    i2.style.setProperty('--x', Math.cos(a) * 30 + 'px'); i2.style.setProperty('--y', Math.sin(a) * 30 + 'px');
    b.appendChild(i2);
  }
  document.body.appendChild(b); setTimeout(() => b.remove(), 800);
}
// 2.0 #21: a short name for where a route goes, for the back label ("‹ Seafood")
function routeName(h) {
  h = h || '#/'; let m;
  if (/^#?\/?$/.test(h)) return 'Recipes';
  if ((m = /^#\/c\/([\w-]+)/.exec(h))) { const n = catOf(m[1]).name; return n.length > 9 ? n.split(/[\s&,]+/)[0] : n; }
  if (/^#\/r\//.test(h)) return 'Recipe';
  if ((m = /^#\/acura\/t\//.exec(h))) return 'Treat';
  const names = { pantry: 'Pantry', grocery: 'Grocery', budget: 'Budget', us: 'Us', acura: 'Acura', christmas: 'Christmas', settings: 'Settings', library: 'Library', guide: 'Guide', sauces: 'Sauces', sauce: 'Sauce', freezer: 'Freezer', wish: 'Wish list', places: 'Places', story: 'Story', calendar: 'Calendar', year: 'Year', holidays: 'Holidays', holiday: 'Holiday', summer: 'Summer', book: 'Book', found: 'Found', wheel: 'Wheel', passport: 'Passport', box: 'Box', planner: 'Planner', set: 'Moods', menu: 'Menu', keepsake: 'Keepsake' }; // fits the 72px back column at 10.5px (longest: Christmas)
  m = /^#\/([a-z]+)/.exec(h); return (m && names[m[1]]) || 'Back';
}
function setTop({ title = 'OUR KITCHEN', back = null, right = '', left = '' } = {}) {
  $('#tbTitle').innerHTML = title;
  // 2.0 #21: one back rule everywhere: the page you came from (or the parent when you opened this page first), named
  const dest = history.length > 1 && lastRoute ? lastRoute : back; const bl = back ? routeName(dest) : '';
  $('#tbLeft').innerHTML = back ? `<button class="iconbtn backlbl" id="backBtn" aria-label="Back to ${esc(bl)}">${svg('back')}<span>${esc(bl)}</span></button>` : left;
  if (back) $('#backBtn').onclick = () => (history.length > 1 && lastRoute ? history.back() : go(back));
  $('#tbRight').innerHTML = right + `<a class="iconbtn" href="#/settings" aria-label="Settings">${svg('gear')}</a>`;
}
function go(hash) { location.hash = hash; }
function updateBadge() {
  const n = Object.values(state.grocery).filter((g) => !g.checked).length;
  const b = $('#groceryBadge'); if (b) b.textContent = n ? String(n) : '';
  const pb = $('#pantryBadge'); if (pb) { const lo = state.settings.lowBadge ? Object.values(state.pantry).filter((p) => p && p.name && ['low', 'out'].includes(p.level)).length : 0; pb.textContent = lo ? String(lo) : ''; }
}
// update 12.1: typo-tolerant search. A word matches if it is in the text, or (5+ letters) it is within one typo of a
// word in the text or of that word's start ("lasagne", "chiken", "brocoli", "parmasan"); two typos allowed from 8 letters
function editWithin(a, b, k) {
  if (Math.abs(a.length - b.length) > k) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < best) best = cur[j]; }
    if (best > k) return false; prev = cur;
  }
  return prev[b.length] <= k;
}
function fuzzyHas(hay, w) {
  if (!w || hay.includes(w)) return true;
  if (w.length < 5) return false;
  const k = w.length >= 8 ? 2 : 1;
  return hay.split(/[^a-z0-9&']+/).some((t) => t.length >= w.length - k && (editWithin(w, t, k) || (t.length > w.length && editWithin(w, t.slice(0, w.length), k))));
}
// 2.0 #109: while a photo loads, its own colour shows (thumbs), or its small thumb blurred, sharpening in (big photos)
let TONES = null, TONES_OF = null;
function toneOf(src) {
  if (typeof INDEX === 'undefined' || !INDEX || !INDEX.recipes) return null;
  if (TONES_OF !== INDEX) { TONES_OF = INDEX; TONES = new Map(); INDEX.recipes.forEach((r) => { if (r.tone && r.image) { TONES.set(r.image, r.tone); TONES.set(thumb(r.image), r.tone); } }); }
  return TONES.get(src) || null;
}
function img(src, alt = '') {
  if (!src) return '';
  const c = toneOf(src); const big = !/-sm\.webp$/.test(src) && thumb(src) !== src; const sm = big ? thumb(src) : src;
  const st = c ? ` style="background:${c}${big ? ` url(${esc(sm)}) center/cover` : ''}"` : '';
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${st}${c ? ` class="lq${big ? ' lqb' : ''}"` : ''}>`;
}
function placeholderArt(r) {
  const c = catOf(r.category);
  return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${c.colour}"><svg viewBox="0 0 24 24" style="width:40%;height:40%;fill:none;stroke:#F6F0E4;stroke-width:1.2">${ICON.pot}</svg></div>`;
}

// ---------------------------------------------------------------- 2.1 #7: icons everywhere — ONE matcher for every food,
// amount and step (recipes, cook mode, grocery, pantry and anything we add ourselves). Sharp drawn 24×24 line icons.
// foodKey(name, cat) → item icon · unitKey(qty, unit) → measuring icon · stepKey(title, text) → tool icon.
const FI = {
  ginger: '<path d="M4 15c2-3 5-3 7-2 1-3 3-4 5-3 2-2 4-1 4 1s-2 3-4 3c0 2-2 4-5 4-3 1-6 0-7-3z"/><path d="M11 13c0 1 .5 2 1.5 2.5"/>',
  egg: '<path d="M12 3c3.6 0 6 5.4 6 9.6A6 6 0 0 1 6 12.6C6 8.4 8.4 3 12 3z"/><path d="M9.2 13.5a3 3 0 0 0 2.4 2.7"/>',
  milk: '<path d="M8 8l2-4h4l2 4v12H8z"/><path d="M8 8h8M10 4h4"/><path d="M10.5 12.5h3v4h-3z"/>',
  bread: '<path d="M5 11a3.5 3.5 0 0 1 2-6.4h10A3.5 3.5 0 0 1 19 11v9H5z"/><path d="M9 9.5l1.5-1.5M12.5 9.5L14 8"/>',
  cheese: '<path d="M3 15l12-8 6 3v8H3z"/><path d="M3 15h18"/><circle cx="8" cy="17.3" r=".9"/><circle cx="15" cy="12.5" r="1"/><circle cx="17" cy="17" r=".8"/>',
  butter: '<path d="M4 14l4-5h12v6l-4 4H4z"/><path d="M4 14h12l4-5M16 14v5"/>',
  chicken: '<path d="M14.5 4.5a5 5 0 0 1 2.2 8.4l-3.6 3.6-3.6-3.6-.1-3.5A5 5 0 0 1 14.5 4.5z"/><path d="M9.5 13l-3.7 3.7"/><path d="M5.8 16.7a1.6 1.6 0 1 0-1 2.5 1.6 1.6 0 1 0 2.5-1z"/>',
  beef: '<path d="M4 11c0-4 4-6 8-6s8 2 8 6-3 8-8 8c-4 0-8-3-8-8z"/><path d="M9 9.5c2-1 4-.5 5 1s-.5 3.5-3 3.2"/><circle cx="15.5" cy="14.5" r="1.4"/>',
  pork: '<path d="M5 9.5C5 6.5 8 5 11.5 5 16 5 20 7 20 11.5S16.5 19 12 19c-4 0-7-2.5-7-5.5"/><path d="M5 9.5c2 .5 3 2 3 4"/><circle cx="13.5" cy="12" r="2.3"/>',
  bacon: '<path d="M3 8c3-2 5 2 9 0s6-2 9 0M3 16c3-2 5 2 9 0s6-2 9 0"/><path d="M3 8v8M21 8v8"/><path d="M3 12c3-2 5 2 9 0s6-2 9 0"/>',
  sausage: '<path d="M6 17.5c-2-2-1.5-5 1-7.5l3-3c2.5-2.5 5.5-3 7.5-1s1.5 5-1 7.5l-3 3c-2.5 2.5-5.5 3-7.5 1z"/><path d="M4.5 19.5l1.5-2M18 6l1.5-2"/><path d="M10 10l2 2"/>',
  fish: '<path d="M3 12c3-4 7-6 11-6 3 0 5 2.5 6 6-1 3.5-3 6-6 6-4 0-8-2-11-6z"/><path d="M3 12l-1-3.5M3 12l-1 3.5"/><circle cx="16" cy="10.5" r=".9"/><path d="M11 9c1 2 1 4 0 6"/>',
  shrimp: '<path d="M18 6a7 7 0 0 1-7 13c-2.5 0-4.5-1.5-5-3.5"/><path d="M18 6c-3 0-6 2-6.5 5.5S13 16 15.5 15"/><path d="M6 15.5L3.5 17l1 2.5 2-1.5"/><path d="M18 6l3-2M17 9.5l3 .5M14 12l2.5 1.5"/>',
  rice: '<path d="M7 8h10l-1 12H8z"/><path d="M9 4.5h6L17 8H7z"/><path d="M10 12.5l.6.6M13 14l.6.6M11 16.5l.6.6M14 11l.6.6"/>',
  pasta: '<path d="M6 4c0 4 3 5 3 8s-3 4-3 8M10 4c0 4 3 5 3 8s-3 4-3 8M14 4c0 4 3 5 3 8s-3 4-3 8M18 4c0 4 2 5 2 8s-2 4-2 8"/>',
  noodles: '<path d="M4 12h16l-2 7H6z"/><path d="M7 12c0-3 2-4 2-7M11 12c0-3 2-4 2-7M15 12c0-3 2-4 2-7"/><path d="M15 3l6 3M14 6l7 1"/>',
  onion: '<path d="M12 4c-1 2-6 4-6 9a6 6 0 0 0 12 0c0-5-5-7-6-9z"/><path d="M12 4c-1.5 3-3 5.5-3 9s1.3 6 3 6 3-2.5 3-6-1.5-6-3-9z"/><path d="M10 20.5l-1 1.5M12 20.5v1.5M14 20.5l1 1.5"/>',
  garlic: '<path d="M12 3v3.5c-1 1.5-6 3.5-6 8a6 6 0 0 0 12 0c0-4.5-5-6.5-6-8"/><path d="M12 9c-2 2-2.5 4-2.5 6.5S10.6 20 12 20s2.5-2 2.5-4.5S14 11 12 9z"/>',
  clove: '<path d="M12 4c2 2 6 6 6 10a6 6 0 0 1-12 0c0-2 1-3 2-3.5"/><path d="M12 4c-1 3-1.5 6-.5 10"/>',
  potato: '<path d="M5 13.5C5 8.5 9 5 13.5 5 17.5 5 20 8 20 11.5S17 19 11.5 19C7.5 19 5 16.8 5 13.5z"/><circle cx="10" cy="11" r=".7"/><circle cx="14.5" cy="9.5" r=".7"/><circle cx="15" cy="14.5" r=".7"/><circle cx="10.5" cy="15.5" r=".7"/>',
  broccoli: '<path d="M10.5 13l-1 7h5l-1-7"/><path d="M7 13.5a3 3 0 0 1-1.5-5.6A3.5 3.5 0 0 1 12 5a3.5 3.5 0 0 1 6.5 2.9A3 3 0 0 1 17 13.5z"/><path d="M12 13v3"/>',
  carrot: '<path d="M14.5 9.5L4 20l2.5-9.5a4 4 0 0 1 8-1z"/><path d="M14.5 9.5c1-1 3-1 5 .5M14.5 9.5c1-1 1-3-.5-5M14.5 9.5l4-4"/><path d="M8 13l1.5 1.5M6.5 16.5L8 18"/>',
  corn: '<path d="M12 3c2.5 2 3.5 6 3.5 9s-1 6-3.5 9c-2.5-3-3.5-6-3.5-9s1-7 3.5-9z"/><path d="M8.5 13C6 12 4.5 9.5 4.5 7c3 0 5 2.5 5.5 5M15.5 13c2.5-1 4-3.5 4-6-3 0-5 2.5-5.5 5"/><path d="M10 9h4M9.5 12h5M10 15h4"/>',
  pepper: '<path d="M12 7c-4 0-6 2.5-6 6 0 4 2.5 7 6 7s6-3 6-7c0-3.5-2-6-6-6z"/><path d="M12 7V4.5c0-1 1-1.5 2-1.5"/><path d="M9.5 9.5c-1 2-1 5 .5 7"/>',
  leaf: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z"/><path d="M5 19l8-8M10 14H7M13 11V8"/>',
  tomato: '<circle cx="12" cy="13.5" r="6.5"/><path d="M9 7l3 1.5L15 7M12 8.5V5"/>',
  lettuce: '<path d="M4 13c0-4 3-7 8-7s8 3 8 7-3 7-8 7-8-3-8-7z"/><path d="M12 6v14M12 11l-4-3M12 11l4-3M12 15l-5-3M12 15l5-3"/>',
  cucumber: '<path d="M6 18C3.5 15.5 6 10 10 6s8.5-5 10-3.5S18.5 10 14 14s-5.5 6.5-8 4z"/><path d="M9 12l.5.5M12 9l.5.5M11.5 13l.5.5M15 9.5l.5.5"/>',
  apple: '<path d="M12 7.5c-2-1.5-7-1.5-7 4.5 0 4 3 8 5 8 1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-6-5-6-7-4.5z"/><path d="M12 7.5c0-2 1-3.5 2.5-4"/>',
  lemon: '<path d="M5 12c0-4 3.5-7 7.5-7 3 0 4.5 1 5.5 2s2 2.5 2 5.5c0 4-3 7.5-7 7.5S5 16 5 12z"/><path d="M4 12h2M18 6l2-2"/><path d="M12 9.5a2.5 2.5 0 0 1 2.5 2.5"/>',
  berry: '<circle cx="8.5" cy="14" r="3.5"/><circle cx="15.5" cy="14" r="3.5"/><circle cx="12" cy="9" r="3.5"/><path d="M12 5.5V3"/>',
  banana: '<path d="M5 15c4 3 11 2 14-5l1-4"/><path d="M5 15c2 4 10 5 14-2"/><path d="M20 6l-1-1.5"/>',
  avocado: '<path d="M12 3c3 0 5 5 6 9a6 6 0 0 1-12 0c1-4 3-9 6-9z"/><circle cx="12" cy="14" r="2.6"/>',
  peas: '<path d="M3 15c5 4 13 4 18-6"/><path d="M3 15c3-6 12-10 18-6"/><circle cx="8" cy="13" r="1.5"/><circle cx="12" cy="11.6" r="1.5"/><circle cx="16" cy="10.6" r="1.5"/>',
  greenbean: '<path d="M4 18c6 0 9-3 10.5-7S18 5 20 5"/><path d="M5 20c6 0 10-3 11.5-7S19 7 20.5 7"/><path d="M20 5l1-1.5"/>',
  cabbage: '<circle cx="12" cy="12.5" r="7.5"/><path d="M12 5c-2.5 3-2.5 12 0 15M12 5c2.5 3 2.5 12 0 15M5 11c3 1 11 1 14 0"/>',
  celery: '<path d="M8 21V9M12 21V7M16 21V9"/><path d="M8 9C6 7 6 4 8 3c1 2 2 3 4 4 2-1 3-2 4-4 2 1 2 4 0 6"/>',
  squash: '<path d="M12 6c-4 0-7 3-7 7 0 4 3 7 7 7s7-3 7-7c0-4-3-7-7-7z"/><path d="M9 6.8c-1 2-1 10.5 0 12.4M15 6.8c1 2 1 10.5 0 12.4M12 6V3.5l2-.5"/>',
  sauce: '<path d="M10 3h4v3l2 3v12H8V9l2-3z"/><path d="M8 13h8M10 6h4"/>',
  soy: '<path d="M9 21h6V10l-1.5-2.5V4h-3v3.5L9 10z"/><path d="M9 14h6"/><path d="M10.5 4h3"/>',
  ketchup: '<path d="M8 21h8l-.5-11L14 6h-4L8.5 10z"/><path d="M10 6V3.5h4V6"/><path d="M9.5 14h5"/>',
  honey: '<path d="M7 9h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M6 6h12v3H6z"/><path d="M12 6V3M10.5 13.5l1.5 1 1.5-1v2l-1.5 1-1.5-1z"/>',
  jar: '<path d="M7 8h10v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7.5 4h9v4h-9z"/><path d="M9.5 12h5v5h-5z"/>',
  herbs: '<path d="M7 9h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7.5 5h9v4h-9z"/><path d="M12 19c0-3 0-5-2-6.5M12 16.5c0-2 1-3.5 2.5-4"/>',
  salt: '<path d="M8 10c0-3 1.8-6 4-6s4 3 4 6v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M11 6.5h.01M13 6.5h.01M12 8h.01"/>',
  grinder: '<path d="M9 9h6l1 12H8z"/><path d="M10 9V6h4v3M12 6V3M10 3h4"/><path d="M8.5 14h7"/>',
  can: '<path d="M6 6c0-1.1 2.7-2 6-2s6 .9 6 2v12c0 1.1-2.7 2-6 2s-6-.9-6-2z"/><path d="M6 6c0 1.1 2.7 2 6 2s6-.9 6-2"/><path d="M6 10.5c0 1 2.7 1.8 6 1.8s6-.8 6-1.8M6 15c0 1 2.7 1.8 6 1.8s6-.8 6-1.8"/>',
  flour: '<path d="M6 8l1-4h10l1 4v12H6z"/><path d="M6 8h12"/><path d="M12 11.5c-1.5 1.5-1.5 3.5 0 5 1.5-1.5 1.5-3.5 0-5zM9.5 14.5l2.5 2M14.5 14.5L12 16.5"/>',
  sugar: '<path d="M6 9l6-4 6 4v10l-6 3-6-3z"/><path d="M6 9l6 3 6-3M12 12v10"/>',
  oil: '<path d="M10 3h4v3.5l2.5 4V21h-9V10.5l2.5-4z"/><path d="M12 13c-1.3 1.5-1.8 2.5-1.8 3.3a1.8 1.8 0 0 0 3.6 0c0-.8-.5-1.8-1.8-3.3z"/>',
  vinegar: '<path d="M10.5 3h3v4l2.5 3v11H8V10l2.5-3z"/><path d="M8 13h8M10.5 5h3"/><path d="M10.5 16.5h3"/>',
  broth: '<path d="M7 8l2.5-4h5L17 8v13H7z"/><path d="M7 8h10M14.5 4l-1 4"/><path d="M10 13c1 1 3 1 4 0M10 16c1 1 3 1 4 0"/>',
  cream: '<path d="M8 8l1.5-4h5L16 8v13H8z"/><path d="M8 8h8"/><path d="M10 14c.8-1 3.2-1 4 0"/>',
  tub: '<path d="M5 9h14l-1.5 11h-11z"/><path d="M4 6h16v3H4z"/><path d="M9 14h6"/>',
  yeast: '<path d="M5 7h14v12H5z"/><path d="M5 11h14"/><circle cx="9" cy="15" r="1"/><circle cx="12.5" cy="14" r=".8"/><circle cx="15" cy="16" r="1"/>',
  tortilla: '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r=".8"/><circle cx="14" cy="9" r=".8"/><circle cx="15" cy="14" r=".8"/><circle cx="10" cy="15" r=".8"/>',
  taco: '<path d="M3 17a9 9 0 0 1 18 0z"/><path d="M6.5 12c1 1 2 1 3 0s2-1 3 0 2 1 3 0 2-1 2.5 0"/>',
  bun: '<path d="M4 12a8 6 0 0 1 16 0z"/><path d="M4 15h16M5 15v2.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V15"/><path d="M9 8.5h.01M12 7.5h.01M15 8.5h.01"/>',
  beans: '<path d="M7 5c3 0 4 3 3 6s-4 3-5 1 0-7 2-7zM15.5 9c2.5 0 3.5 2.5 2.5 5s-3.5 2.5-4.5.8.2-5.8 2-5.8zM9 14c2.5 0 3.5 2.5 2.5 5s-3.5 2.5-4.5.8S7.2 14 9 14z"/>',
  nut: '<path d="M12 4c4 0 7 3.5 7 8s-3 8-7 8-7-3.5-7-8 3-8 7-8z"/><path d="M12 4v16M8.5 7.5c1 3 1 6 0 9M15.5 7.5c-1 3-1 6 0 9"/>',
  choc: '<path d="M5 4h14v16H5z"/><path d="M5 9.3h14M5 14.6h14M9.7 4v16M14.3 4v16"/>',
  water: '<path d="M12 3C9 7.5 6.5 10.8 6.5 14a5.5 5.5 0 0 0 11 0c0-3.2-2.5-6.5-5.5-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  wine: '<path d="M8 3h8c0 5-1 9-4 9s-4-4-4-9zM12 12v8M8.5 21h7"/><path d="M8.3 7h7.4"/>',
  frozen: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M10 4.5l2 1.5 2-1.5M10 19.5l2-1.5 2 1.5"/>',
  pastry: '<path d="M4 8h16v10H4z"/><path d="M4 11.3h16M4 14.6h16"/><path d="M7 8V6h10v2"/>',
  pie: '<path d="M3 13h18l-2 5H5z"/><path d="M4 13c1-4 4.5-6 8-6s7 2 8 6"/><path d="M8 10l2 1.5M12 9v2M16 10l-2 1.5"/>',
  oats: '<path d="M12 21V8M12 8c-2-1-3-3-2.5-5 2 .5 3 2.5 2.5 5zM12 12c-2-1-4-1-5 .5 1.5 1.5 3.5 1 5-.5zM12 12c2-1 4-1 5 .5-1.5 1.5-3.5 1-5-.5zM12 16c-2-1-4-1-5 .5 1.5 1.5 3.5 1 5-.5zM12 16c2-1 4-1 5 .5-1.5 1.5-3.5 1-5-.5z"/>',
  ham: '<path d="M14 4c3.5 0 6 2.5 6 6 0 4.5-4.5 9.5-9 9.5-3 0-5.5-2-5.5-5 0-5 4-10.5 8.5-10.5z"/><circle cx="13.5" cy="10.5" r="2.2"/><path d="M6 17l-2.5 2.5"/>',
  ribs: '<path d="M4 8c5 2 11 2 16 0v8c-5 2-11 2-16 0z"/><path d="M8 9v8.5M12 9.5v9M16 9v8.5"/>',
  wing: '<path d="M4 15c3-6 8-9 15-9-1 6-5 11-11 12-2 .3-3.5-1-4-3z"/><path d="M9 12c2-1 4-1 6-3"/>',
  turkey: '<path d="M6 14c0-4 3-7 6-7s6 3 6 7-3 5-6 5-6-1-6-5z"/><path d="M8 18l-2 3M16 18l2 3"/><path d="M9 7.5C8 5 9 3 10.5 3M15 7.5c1-2.5 0-4.5-1.5-4.5"/>',
  lamb: '<path d="M8 8a4 4 0 0 1 8 0 4 4 0 0 1 2 7.5A4 4 0 0 1 12 18a4 4 0 0 1-6-2.5A4 4 0 0 1 8 8z"/><path d="M10 18v3M14 18v3"/>',
  lobster: '<path d="M12 8v10M9.5 9.5h5v6l-2.5 3-2.5-3z"/><path d="M9.5 10L6 6.5 4 8l2 2M14.5 10L18 6.5 20 8l-2 2M10 4l2 4 2-4"/>',
  pickle: '<path d="M9 21h6a2 2 0 0 0 2-2V8H7v11a2 2 0 0 0 2 2z"/><path d="M6.5 4h11v4h-11z"/><path d="M11 11c-1 2-1 5 .5 7.5M13.5 11.5c1 2 .8 4.5-.3 6.5"/>',
  colour: '<path d="M9 21h6v-9l-1.5-2V6h-3v4L9 12z"/><path d="M10.5 3.5h3V6h-3z"/><path d="M12 14.5c-1 1-1.3 1.8-1.3 2.4a1.3 1.3 0 0 0 2.6 0c0-.6-.3-1.4-1.3-2.4z"/>',
  // measures
  tbsp: '<ellipse cx="7.5" cy="9" rx="4.5" ry="3.3"/><path d="M11.8 10l9 4.5"/><path d="M5 9.2c.8-.9 3-1.1 4.5-.3"/>',
  tsp: '<ellipse cx="8" cy="10" rx="3.2" ry="2.4"/><path d="M11 10.8l9 3.6"/>',
  halftsp: '<path d="M4.8 10a3.2 2.4 0 0 1 6.4 0z"/><path d="M4.8 10a3.2 2.4 0 0 0 6.4 0"/><path d="M11 10.8l9 3.6"/><path d="M14 19.5l4-5"/>',
  qtrtsp: '<path d="M8 7.6a3.2 2.4 0 0 1 3.2 2.4H8z"/><ellipse cx="8" cy="10" rx="3.2" ry="2.4"/><path d="M11 10.8l9 3.6"/><path d="M14 19.5l4-5"/>',
  cup1: '<path d="M5 7h11l-1 12H6z"/><path d="M16 9h2.5a1.5 1.5 0 0 1 0 3H15.6"/><path d="M5.4 9h10.2"/>',
  cuphalf: '<path d="M5 7h11l-1 12H6z"/><path d="M16 9h2.5a1.5 1.5 0 0 1 0 3H15.6"/><path d="M5.7 13h9.6"/>',
  cupthird: '<path d="M5 7h11l-1 12H6z"/><path d="M16 9h2.5a1.5 1.5 0 0 1 0 3H15.6"/><path d="M5.85 14.6h9.3"/>',
  cupqtr: '<path d="M5 7h11l-1 12H6z"/><path d="M16 9h2.5a1.5 1.5 0 0 1 0 3H15.6"/><path d="M6 16h9"/>',
  jug: '<path d="M7 5h9l-1 3v12H7z"/><path d="M15 9h2.5a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5H15"/><path d="M7 11h3M7 14h3M7 17h3"/>',
  scale: '<path d="M4 20h16l-1.5-9h-13z"/><path d="M12 11V7M6 7h12"/><circle cx="12" cy="15.5" r="2.3"/><path d="M12 15.5l1.2-1.2"/>',
  pinch: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 7l4.5-2.5a1.5 1.5 0 0 1 1.5 2.6L13 10"/><path d="M8 13c0 3 1.5 5 4.5 5"/><path d="M13 14h.01M15 16h.01M14.5 19h.01M17 18h.01"/>',
  pack: '<path d="M5 7h14v13H5z"/><path d="M5 7l2-3h10l2 3"/><path d="M9 11h6"/>',
  slice: '<path d="M4 16l14-9 2 3-14 9z"/><path d="M4 16l2 3"/>',
  // steps
  knife: '<path d="M3 20L16 7l2 2-8 8z"/><path d="M16 7l2.5-2.5a1.4 1.4 0 0 1 2 2L18 9"/>',
  stir: '<path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M14 12L19 3"/><path d="M8 15c1.5 1 4.5 1 6 0"/>',
  whisk: '<path d="M14.5 9.5L21 3"/><path d="M14.5 9.5c-3-3-8.5-4-10-2.5s-.5 7 2.5 10 8.5 4 10 2.5 .5-7-2.5-10z"/><path d="M14.5 9.5c-2.5-1.5-6.5-2-7.5-1s-.5 5 2 7.5 6.5 3 7.5 2 .5-5.5-2-8.5z"/>',
  pot: '<path d="M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M3 10h18M2.5 12.5H5M19 12.5h2.5"/><path d="M9 7c0-1 1-1.5 1-2.5M13 7c0-1 1-1.5 1-2.5"/>',
  pan: '<path d="M3 11h13v1.5a4.5 4.5 0 0 1-4.5 4.5H7.5A4.5 4.5 0 0 1 3 12.5z"/><path d="M16 12h5.5"/><path d="M7 8c0-1 1-1.5 1-2.5M11 8c0-1 1-1.5 1-2.5"/>',
  airfryer: '<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M4 12h16M10 16h4"/><circle cx="12" cy="7.5" r="2"/>',
  oven: '<path d="M4 3h16v18H4z"/><path d="M4 8h16"/><path d="M7 11h10v7H7z"/><circle cx="7.5" cy="5.5" r=".8"/><circle cx="10.5" cy="5.5" r=".8"/><path d="M14 5.5h3"/>',
  flip: '<path d="M3 15h10l-2 3H5z"/><path d="M13 15h3"/><path d="M8 11c0-4 3-7 7-7"/><path d="M13 2l2 2-2 2"/>',
  shaker: '<path d="M8 10c0-3 1.8-6 4-6s4 3 4 6v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M5 3l1 1M19 3l-1 1M3.5 7h1.5M19 7h1.5"/>',
  timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.5M10 3h4M12 3v3.5M18 7l1.5-1.5"/>',
  rest: '<path d="M4 17h16M6 17c0-4 2.7-7 6-7s6 3 6 7"/><path d="M10 7c0-1 1-1.5 1-2.5M14 7c0-1 1-1.5 1-2.5"/><path d="M3 20h18"/>',
  serve: '<path d="M3 17h18"/><path d="M5 17a7 7 0 0 1 14 0"/><path d="M12 10V8M10.5 8h3"/><path d="M5 20h14"/>',
  mixbowl: '<path d="M3 10h18a9 9 0 0 1-18 0z"/><path d="M13 10l5-7"/><path d="M8 13.5c1.5 1 3 1 4.5 0"/>',
  boil: '<path d="M5 11h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M3 11h18"/><circle cx="9" cy="7.5" r="1.3"/><circle cx="13.5" cy="6" r="1"/><circle cx="12" cy="9" r=".8"/>',
  bake: '<path d="M3 15h18l-1.5 4h-15z"/><path d="M6 15c0-3 2-5 4-5h4c2 0 4 2 4 5"/><path d="M9 7c0-1 1-1.5 1-2.5M13 7c0-1 1-1.5 1-2.5"/>',
  sheetpan: '<path d="M3 9h18l-2 8H5z"/><path d="M7 12.5h.01M10 12h.01M13 12.5h.01M16 12h.01"/>',
  grill: '<path d="M4 9h16a8 8 0 0 1-16 0z"/><path d="M4 9h16M8 6v3M12 5v4M16 6v3M8 17l-2 4M16 17l2 4"/>',
  marinate: '<path d="M5 6h14v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M5 9h14"/><path d="M8 14c2 2 6 2 8 0"/>',
  drain: '<path d="M3 9h18l-2 7H5z"/><path d="M7 12h.01M10 12.5h.01M13 12h.01M16 12.5h.01"/><path d="M9 19v2M12 18.5v2.5M15 19v2"/>',
  grate: '<path d="M7 3h10l2 18H5z"/><path d="M9 8h1M13 8h1M9 12h1M13 12h1M9 16h1M13 16h1M10 3V1.5h4V3"/>',
  roll: '<path d="M6 9h12v6H6z"/><path d="M6 12H2M18 12h4"/><path d="M4 20h16"/>',
  spread: '<path d="M3 21l9-9"/><path d="M12 12c3-3 6-6 8-8 1 1 1 3-1 5l-5 5"/><path d="M4 16h6"/>',
  thaw: '<path d="M12 3v10M7.7 5.5l8.6 5M7.7 10.5l8.6-5"/><path d="M12 15.5c-1.3 1.6-2 2.7-2 3.6a2 2 0 0 0 4 0c0-.9-.7-2-2-3.6z"/>',
  cool: '<path d="M10 4.5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 15v2"/><path d="M17 6h3M17 9h2"/>',
  steam: '<path d="M4 13h16v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10c0-2 2-2 2-4s-1-2-1-3M12.5 10c0-2 2-2 2-4s-1-2-1-3"/>',
  dough: '<path d="M4 15c0-4 3.5-7 8-7s8 3 8 7c0 2-1.5 3-3 3H7c-1.5 0-3-1-3-3z"/><path d="M9 12c1 .5 2 .5 3 0M13 14c1 .5 2 .5 3 0"/>',
  layer: '<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  mash: '<path d="M12 3v9M8 12h8l-1 3H9z"/><path d="M9.5 15v3M12 15v3M14.5 15v3"/><path d="M4 20h16"/>',
  microwave: '<path d="M3 5h18v14H3z"/><path d="M5.5 8h10v8h-10z"/><path d="M18.5 8v.01M18.5 11v.01M18.5 14h0"/>',
  blend: '<path d="M8 3h8l-1 11H9z"/><path d="M7 14h10v3a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><path d="M10 9l4-2"/>',
  wrap: '<path d="M5 6h14v12H5z"/><path d="M5 6l7 6 7-6"/>',
};
// first match wins: the more specific words come first. (Food rules: no mushrooms, mustard or olives in the book.)
const FOOD_MATCH = [
  [/peanut butter/, 'jar'], [/coconut milk/, 'can'], [/pineapple/, 'can'], [/pickle/, 'pickle'], [/fresh ginger|ginger root/, 'ginger'], [/egg noodle|lo mein|rice noodle|noodle/, 'noodles'], [/\beggs?\b|egg yolk|egg white/, 'egg'],
  [/buttermilk|evaporated milk|condensed milk|half-and-half|milk\b/, 'milk'], [/whipping cream|sour cream|cream cheese|ricotta|custard powder|yogurt|cottage/, 'tub'],
  [/butter\b|margarine/, 'butter'], [/cheddar|mozzarella|parmesan|provolone|swiss|gruyere|cheese|tortellini/, 'cheese'],
  [/breadcrumb|panko|graham|crumbs/, 'flour'], [/tortilla chip/, 'taco'], [/tortilla|pita|wrap\b/, 'tortilla'], [/taco shell/, 'taco'],
  [/bun\b|buns|roll\b|rolls|kaiser|hoagie|english muffin|bagel/, 'bun'], [/bread|baguette|toast/, 'bread'],
  [/puff pastry|pie shell|tart shell|pastry|pound cake/, 'pie'],
  [/chicken wing|wings/, 'wing'], [/chicken broth|beef broth|broth|stock\b/, 'broth'], [/chicken|drumstick/, 'chicken'], [/turkey/, 'turkey'],
  [/bacon|pancetta/, 'bacon'], [/sausage|pepperoni|hot dog/, 'sausage'], [/ham\b|ham steak|deli ham/, 'ham'], [/ribs\b/, 'ribs'],
  [/pork/, 'pork'], [/lamb/, 'lamb'], [/beef|steak|sirloin|striploin|tenderloin|roast\b|burger/, 'beef'],
  [/shrimp|prawn/, 'shrimp'], [/lobster|crab/, 'lobster'], [/salmon|tuna|cod\b|haddock|tilapia|fish fillet|fillets?\b/, 'fish'], [/fish sauce/, 'sauce'],
  [/rice vinegar|vinegar/, 'vinegar'], [/rice\b|risotto|quinoa|couscous/, 'rice'],
  [/spaghetti|linguine|fettuccine|penne|rigatoni|rotini|macaroni|lasagna|pasta|shells|gnocchi|orzo/, 'pasta'],
  [/green onion|scallion|spring onion/, 'leaf'], [/onion powder/, 'herbs'], [/crispy fried onion/, 'can'], [/onion|shallot|leek/, 'onion'],
  [/garlic powder/, 'herbs'], [/garlic/, 'garlic'],
  [/sweet potato|potato|fries|hash brown/, 'potato'], [/broccoli|cauliflower/, 'broccoli'], [/peas & carrots|peas and carrots/, 'peas'], [/carrot|parsnip/, 'carrot'],
  [/corn syrup/, 'honey'], [/cornstarch|corn starch/, 'flour'], [/corn\b|corn on the cob/, 'corn'], [/bell pepper|red pepper|green pepper|sweet pepper|yellow pepper|orange pepper/, 'pepper'],
  [/spinach|kale|chard|arugula/, 'leaf'], [/lettuce|romaine|iceberg|coleslaw|salad mix/, 'lettuce'], [/cabbage|brussels/, 'cabbage'],
  [/tomato paste|tomato sauce|crushed tomato|diced tomato|marinara|salsa|pizza sauce/, 'can'], [/ketchup/, 'ketchup'], [/tomato/, 'tomato'],
  [/cucumber|zucchini/, 'cucumber'], [/pickle/, 'pickle'], [/celery/, 'celery'], [/squash|pumpkin/, 'squash'], [/green bean|snap pea/, 'greenbean'], [/\bpeas?\b|split peas|bean sprout/, 'peas'],
  [/black beans|kidney beans|refried|chickpea|lentil|beans\b/, 'beans'], [/avocado/, 'avocado'], [/apple(?! cider)/, 'apple'],
  [/lemon|lime|orange(?! juice)|marmalade/, 'lemon'], [/berr|cranberr|raisin|dates\b|cherr/, 'berry'], [/banana/, 'banana'], [/pineapple|coconut milk|canned|\bcan\b/, 'can'],
  [/jam\b|jelly|honey|maple syrup|molasses|syrup/, 'honey'], [/soy sauce|oyster sauce|worcestershire|teriyaki|hoisin|bbq sauce|hot sauce|sauce|dressing|mayonnaise|mayo/, 'sauce'],
  [/olive oil|canola|vegetable oil|sesame oil|oil\b|cooking spray/, 'oil'], [/orange juice|apple juice|juice/, 'jug'], [/red wine|white wine|wine/, 'wine'],
  [/boiling water|water|\bice\b/, 'water'], [/salt\b/, 'salt'], [/black pepper|peppercorn|white pepper/, 'grinder'],
  [/thyme|oregano|basil|rosemary|sage|parsley|dill|bay lea|italian seasoning|herb/, 'herbs'],
  [/flour/, 'flour'], [/icing sugar|brown sugar|sugar/, 'sugar'], [/yeast/, 'yeast'], [/baking powder|baking soda/, 'can'], [/vanilla|extract|food colou?r/, 'colour'],
  [/chocolate|cocoa/, 'choc'], [/oats|granola|cereal/, 'oats'], [/almond|pecan|walnut|cashew|peanut|nuts?\b|sesame seed|seeds/, 'nut'], [/coconut/, 'nut'],
    [/paprika|cumin|cinnamon|nutmeg|allspice|clove|turmeric|coriander|chili powder|garam|seasoning|spice|ground ginger|curry|cayenne/, 'jar'],
];
const FOOD_CAT = { meat: 'beef', produce: 'leaf', dairy: 'milk', grains: 'rice', sauces: 'sauce', spices: 'jar', baking: 'flour', frozen: 'frozen', canned: 'can', other: 'pack' };
const foodKeyMemo = new Map();
function foodKey(name, cat) {
  const n = String(name || '').toLowerCase(); const mk = n + '|' + (cat || ''); if (foodKeyMemo.has(mk)) return foodKeyMemo.get(mk);
  let k = (FOOD_MATCH.find(([re]) => re.test(n)) || [])[1];
  if (!k) k = FOOD_CAT[cat] || (/frozen/.test(n) ? 'frozen' : 'pack');
  foodKeyMemo.set(mk, k); return k;
}
function unitKey(qty, unit) {
  const u = String(unit || '').toLowerCase().replace(/s$/, '');
  if (u === 'tbsp' || u === 'tablespoon') return 'tbsp';
  if (u === 'tsp' || u === 'teaspoon') return qty != null && qty <= 0.3 ? 'qtrtsp' : qty != null && qty <= 0.6 ? 'halftsp' : 'tsp';
  if (u === 'cup') return qty == null || qty >= 0.75 ? 'cup1' : qty >= 0.45 ? 'cuphalf' : qty >= 0.3 ? 'cupthird' : 'cupqtr';
  if (/^(ml|l|litre|liter|fl oz)$/.test(u)) return 'jug';
  if (/^(g|kg|lb|oz|gram|pound)$/.test(u)) return 'scale';
  if (/^(pinch|dash)$/.test(u)) return 'pinch';
  if (u === 'clove') return 'clove';
  if (u === 'can' || u === 'tin') return 'can';
  if (/^(jar)$/.test(u)) return 'jar';
  if (/^(bag|pack|package|box|crown)$/.test(u)) return 'pack';
  if (/^(slice|strip)$/.test(u)) return 'slice';
  return null;
}
const STEP_MATCH = [
  [/air[- ]?fr/, 'airfryer'], [/microwave/, 'microwave'], [/preheat|bake|roast|broil|oven/, 'oven'], [/flip|turn (them|it|the)|turning/, 'flip'],
  [/whisk|beat\b|beat the|whip/, 'whisk'], [/chop|slice|dice|mince|cut\b|cut the|carve|trim|halve|cube/, 'knife'], [/grate|shred/, 'grate'],
  [/marinat|brine/, 'marinate'], [/drain|rinse/, 'drain'], [/boil|blanch|poach|par-boil|par-cook/, 'boil'], [/simmer|soup|stew|gravy|thicken|reduce|\brice\b/, 'pot'],
  [/sear|brown|fry|saut|crisp|toast|skillet|pan\b|melt|soften|cook the|cook\b/, 'pan'], [/steam/, 'steam'], [/grill|bbq|barbecue/, 'grill'],
  [/mash/, 'mash'], [/knead|dough|rise|shape|roll/, 'dough'], [/layer|assemble|build|fill|stuff/, 'layer'], [/blend|puree/, 'blend'], [/wrap|cover with foil/, 'wrap'],
  [/season|sprinkle|salt|rub|spice/, 'shaker'], [/glaze|baste|brush|spread|frost|butter the/, 'spread'], [/thaw|defrost/, 'thaw'],
  [/stir|sauce|mix|combine|toss|coat|fold|wet|dry\b|dressing|measure|soak/, 'mixbowl'], [/line|sheet pan|tray/, 'sheetpan'],
  [/rest|let (it )?sit|stand/, 'rest'], [/chill|cool|fridge|freeze|\bice\b/, 'cool'], [/serve|plate|garnish|top|finish|enjoy|slice and serve/, 'serve'],
  [/wait|minutes|timer/, 'timer'],
];
function stepKey(title, text) {
  const t = String(title || '').toLowerCase(); const x = String(text || '').toLowerCase();
  return (STEP_MATCH.find(([re]) => re.test(t)) || STEP_MATCH.find(([re]) => re.test(x.slice(0, 90))) || [])[1] || 'timer';
}
const fic = (k, cls = 'fic') => (FI[k] ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${FI[k]}</svg>` : '');
const foodIc = (name, cat, cls) => fic(foodKey(name, cat), cls);
const itemIc = (it, cls) => foodIc(it.pantry ? it.pantry.name : it.name, it.pantry && it.pantry.cat, cls);
const AISLE_IC = { produce: 'carrot', bakery: 'bread', meat: 'beef', dairy: 'milk', frozen: 'frozen', pantry: 'flour', canned: 'can', spices: 'jar', sauces: 'sauce', grains: 'rice', baking: 'flour', other: 'pack' };
const aisleIc = (k) => fic(AISLE_IC[k] || 'pack', 'fic gh-ic');

// ---------------------------------------------------------------- theme
// round 2 #9: type systems (display · accent · body). The CSS maps every font in the app to these roles, so one switch
// changes all text; index.html sets the same data-font before first paint, so there's no flash on launch.
const roleFont = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || 'serif'; // a role's font stack, for canvas text
const FONTS = [['classic', 'Classic', 'Cinzel · Instrument Serif · Outfit'], ['supper', 'Supper Club', 'Playfair · Cormorant · Jost'],
  ['diner', 'Diner', 'Bebas Neue · Pacifico · Work Sans'], ['farm', 'Farmhouse', 'Fraunces · Kaushan · Nunito'],
  ['gallery', 'Gallery', 'Syne · DM Serif · Manrope'], ['recipebox', 'Recipe Box', 'Abril · Special Elite · Karla'], ['deco', 'Deco', 'Big Shoulders · Baskerville · Josefin']];
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = state.settings.theme;
  const dark = t === 'dark' || (t === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.classList.toggle('big', !!state.settings.bigText);
  document.documentElement.dataset.font = FONTS.some((f) => f[0] === state.settings.font) ? state.settings.font : 'classic';
  applyPaper();
  // status bar colour follows the header (both scheme-specific tags, since the app theme can differ from the phone's)
  const xm = document.body && document.body.classList.contains('xmas');
  const bar = document.body && document.body.classList.contains('acura') ? (dark ? '#170D08' : '#4A2A1A') : xm ? (dark ? '#0C1A13' : '#1F3B2D') : dark ? '#161B44' : '#222A5C';
  $$('meta[name="theme-color"]').forEach((m) => (m.content = bar));
  // iOS 26 home-screen apps ignore live theme-color and tint the solid status bar from the <html> background, and
  // Acura's colours were only set on body.acura — so <html> stays brown on her tab too (update 9.2)
  document.documentElement.classList.toggle('acura', !!(document.body && document.body.classList.contains('acura')));
  document.documentElement.classList.toggle('xmas', !!xm);
}
// the 2.0 update: the page art. Paper is the season (with holiday weeks) unless a fixed paper is picked; textures are
// the flour dust, seasoning flecks and scorch marks; Calm mode stills every animation (like Reduce Motion).
function paperSeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate();
  if (m === 11 && day <= 26) return 'christmas';
  if (m === 9 && day >= 15) return 'halloween';
  if (m === 1 && day <= 14) return 'valentine';
  return m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall';
}
function applyPaper() {
  const st = state.settings, h = document.documentElement;
  const paper = ['classic', 'linen', 'parchment'].includes(st.paper) ? st.paper : 'seasonal';
  h.dataset.paper = paper;
  if (paper === 'seasonal') h.dataset.sea = paperSeason(); else delete h.dataset.sea;
  h.classList.toggle('notex', st.textures === false);
  h.classList.toggle('calm', !!st.calm);
}
mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme);

// ---------------------------------------------------------------- router
let lastRoute = null;
const ui = { q: '', filters: {}, budgetMonth: monthKey(), pantryFilter: 'all', homeScroll: 0 };
const routes = [
  [/^#?\/?$/, viewHome],
  [/^#\/c\/([\w-]+)$/, viewCategory],
  [/^#\/r\/([\w-]+)$/, viewRecipe],
  [/^#\/pantry$/, viewPantry],
  [/^#\/grocery$/, viewGrocery],
  [/^#\/budget$/, viewBudget],
  [/^#\/settings$/, viewSettings],
  [/^#\/add(?:\/([\w-]+))?$/, viewAdd],
  [/^#\/guide(?:\/(\w+))?$/, viewGuide],
  [/^#\/library$/, viewLibrary],
  [/^#\/set\/(\w+)$/, viewSet],
  [/^#\/found$/, viewFound],
  [/^#\/wheel$/, viewWheel],
  [/^#\/passport$/, viewPassport],
  [/^#\/box$/, viewBox],
  [/^#\/planner$/, viewPlanner],
  [/^#\/us$/, viewUs],
  [/^#\/story$/, viewStory],
  [/^#\/freezer$/, viewFreezer],
  [/^#\/wish$/, viewWish],
  [/^#\/year(?:\/(\d{4}))?$/, viewYear],
  [/^#\/calendar(?:\/(\d{4}-\d{2}))?$/, viewCalendar],
  [/^#\/christmas$/, viewChristmas],
  [/^#\/holiday$/, viewHoliday],
  [/^#\/holidays$/, viewHolidays],
  [/^#\/acura$/, viewAcura],
  [/^#\/acura\/t\/([\w-]+)$/, viewTreat],
  [/^#\/acura\/safety$/, viewAcuraSafety],
  [/^#\/acura\/birthday$/, viewAcuraBirthday],
  [/^#\/summer$/, viewSummer],
  [/^#\/places$/, viewPlaces],
  [/^#\/sauces$/, viewSauces],
  [/^#\/spices$/, viewSpices],
  [/^#\/pantry\/spices$/, viewPantrySpices],
  [/^#\/sauce\/([\w-]+)$/, viewSauce],
  [/^#\/menu$/, viewMenu],
  [/^#\/keepsake$/, viewKeepsake],
  [/^#\/book(?:\/(.+))?$/, viewBook],
  [/^#\/scan$/, () => { go('#/grocery'); setTimeout(openScan, 300); }],
  [/^#\/ideas$/, () => { go('#/'); setTimeout(() => openIdeas(), 300); }],
];
window.addEventListener('hashchange', router);

// ---------------------------------------------------------------- views: home
function matchesFilters(r) {
  for (const [k, set] of Object.entries(ui.filters)) {
    if (!set.length) continue;
    if (k === 'ready') { if (!canMakeNow(r)) return false; continue; }
    const vals = (r.tags && r.tags[k]) || [];
    if (!set.some((v) => vals.includes(v))) return false;
  }
  if (ui.q && /[+,]/.test(ui.q)) {
    const terms = ui.q.toLowerCase().split(/\s*[+,]\s*/).filter(Boolean);
    const ings = [...(r.ingredients || []), ...(r.pantry || []).map((p) => p.name)].join(' | ').toLowerCase();
    if (!terms.every((t) => t.split(/\s+/).every((w) => fuzzyHas(ings, w.replace(/s$/, ''))))) return false;
  } else if (ui.q && /^\s*(?:p\.?|page)\s*\d{3}\s*$/i.test(ui.q)) {
    if (pageNo(r.id) !== 'p. ' + ui.q.match(/\d{3}/)[0]) return false;
  } else if (ui.q) {
    const q = ui.q.toLowerCase();
    const hay = [r.title, r.subtitle, catOf(r.category).name, ...(r.ingredients || []),
      ...Object.entries(r.tags || {}).flatMap(([k, vs]) => vs.map((v) => TAGLABEL[k + ':' + v] || v))].join(' ').toLowerCase();
    if (!q.split(/\s+/).every((w) => fuzzyHas(hay, w))) return false;
  }
  return true;
}
const filterCount = () => Object.values(ui.filters).reduce((a, s) => a + s.length, 0);
// 2.0 #12: a recipe that arrives in a later update gets a little NEW postage stamp for two weeks. state.bookSeen[id] =
// when this phone first saw it (added key); the first run marks the whole book as seen (0), so only later arrivals stamp.
function markBookSeen() {
  if (!INDEX || !INDEX.recipes) return; let ch = false;
  if (!state.bookSeen) { state.bookSeen = {}; INDEX.recipes.forEach((r) => { state.bookSeen[r.id] = 0; }); ch = true; }
  else INDEX.recipes.forEach((r) => { if (!(r.id in state.bookSeen)) { state.bookSeen[r.id] = now(); ch = true; } });
  if (ch) save();
}
const isNewInBook = (r) => !r.custom && !!(state.bookSeen && state.bookSeen[r.id]) && now() - state.bookSeen[r.id] < 14 * 864e5;
const NEW_STAMP = '<span class="newstamp" aria-label="New in the book"><i>NEW</i></span>';
// 2.0 #20: search opens like a lined notepad page: our recent searches in the note hand, plus a few ideas.
// state.recentQ (added key) keeps the last 6 searches that found something.
const QPAD_IDEAS = [['chicken + rice', 'q'], ['Under 30 min', 'time:under-30'], ['potatoes', 'q'], ['One pan', 'method:one-pan'], ['pasta + cheese', 'q'], ['Date night', 'occasion:date-night']];
// 2.4: every page in one list, so search can jump to it ("freezer", "budget", "dark mode"…). No new buttons anywhere else.
const PLACES = [
  ['Pantry', '#/pantry', 'pantry stock cupboard fridge shelves ingredients have running low out'], ['Grocery list', '#/grocery', 'grocery shopping list store buy'],
  ['Scan a receipt', '#/scan', 'scan receipt'], ['Budget', '#/budget', 'budget spend spending money cost'], ['Meal planner', '#/planner', 'planner plan week meal plan'],
  ['All spices', '#/spices', 'spice spices rack herbs seasoning blend blends all'], ['Pantry spice rack', '#/pantry/spices', 'pantry spice rack jars stock cupboard low out'], ['All sauces', '#/sauces', 'sauce sauces shelf gravy dip dips dressing fridge door all'],
  ['Spice wheel', '#/wheel', 'wheel spin random decide pick for us'], ['Freezer', '#/freezer', 'freezer frozen portions thaw'],
  ['Our calendar', '#/calendar', 'calendar dinners month'], ['Our story', '#/story', 'story photos memories'], ['Us', '#/us', 'us together anniversary dessert jar taste test dishes coin'],
  ['Dinner passport', '#/passport', 'passport countries cuisines stamps'], ['Places we love', '#/places', 'places restaurants eat out'], ['Date-in menu', '#/menu', 'date night menu courses'],
  ['Wish list', '#/wish', 'wish list want to try'], ['Family recipe box', '#/box', 'family recipe box cards'], ['Kitchen library', '#/library', 'library books cookbooks'],
  ['Kitchen guide', '#/guide', 'guide how to tips techniques'], ['Lost & found', '#/found', 'lost found hidden restore'], ['Year in review', '#/year', 'year review recap'],
  ['Christmas', '#/christmas', 'christmas holiday cookies'], ['Holidays', '#/holidays', 'holidays easter thanksgiving'], ['Summer', '#/summer', 'summer bbq grill'],
  ['Acura', '#/acura', 'acura dog treats pup'], ['Our cookbook', '#/book/title', 'cookbook book print pages'], ['Add a recipe', '#/add', 'add new recipe'],
  ['Settings', '#/settings', 'settings theme dark light mode font text size bigger calm backup restore anniversary'],
];
// 2.4 part 2: search results get a head card (count, what we looked for, a chapter-by-chapter tally that jumps)
// and, in book order, a small heading per chapter so a long list reads like the book's contents
function searchGroups(res) {
  const g = new Map(); res.forEach((r) => { if (!g.has(r.category)) g.set(r.category, { slug: r.category, items: [] }); g.get(r.category).items.push(r); });
  return [...g.values()];
}
function searchHeadHTML(res) {
  const what = ui.q ? `for “${esc(ui.q)}”` : 'with these filters';
  const tally = {}; res.forEach((r) => (tally[r.category] = (tally[r.category] || 0) + 1));
  const grouped = (ui.sort || 'book') === 'book' && res.length > 4;
  const tl = Object.entries(tally);
  return `<div class="srh24"><div class="sr-n"><b>${res.length}</b><span>recipe${res.length === 1 ? '' : 's'}</span></div><div class="sr-t"><span class="sr-w">${what}</span>${grouped ? '<span class="sr-h">Tap a chapter to jump to it</span>' : ''}</div>
    <button class="act" id="clearAll">Clear</button>
    ${tl.length > 1 ? `<div class="sr-tally">${tl.map(([k, n]) => `${grouped ? `<button data-sjump="${esc(k)}"` : '<span'} class="sr-c" style="--cc:${catOf(k).colour}"><i></i>${esc(catOf(k).name)} <b>${n}</b>${grouped ? '</button>' : '</span>'}`).join('')}</div>` : ''}</div>`;
}
function searchResultsHTML(res) {
  if ((ui.sort || 'book') !== 'book' || res.length <= 4) return `<div class="rlist" style="margin-top:12px">${res.map(rcard).join('')}</div>`;
  return searchGroups(res).map((g) => `<div class="sgh24" id="sg-${esc(g.slug)}" style="--cc:${catOf(g.slug).colour}"><span>${esc(catOf(g.slug).name)}</span><em>${g.items.length}</em></div><div class="rlist">${g.items.map(rcard).join('')}</div>`).join('');
}
function placeHitsHTML(q) {
  q = (q || '').trim().toLowerCase(); if (q.length < 3 || /[+,]/.test(q)) return '';
  const hits = PLACES.filter(([n, , k]) => q.split(/\s+/).every((w) => (n.toLowerCase() + ' ' + k).split(/\s+/).some((t) => t.startsWith(w)))).slice(0, 4);
  return hits.length ? `<nav class="placehits" aria-label="Pages"><span class="ph-k">Go to</span>${hits.map(([n, h]) => `<a class="chip" href="${h}">${esc(n)}${svg('chevR')}</a>`).join('')}</nav>` : '';
}
function qpadHTML() {
  const rec = (state.recentQ || []).slice(0, 6);
  return `<div class="qp-k">${rec.length ? 'Lately we looked for' : 'Try'}${rec.length ? '<button class="linkbtn" data-qp-clear>Clear</button>' : ''}</div>
    ${rec.length ? `<ul class="qp-l">${rec.map((t) => `<li><button data-qp="${esc(t)}">${esc(t)}</button></li>`).join('')}</ul><div class="qp-k">Ideas</div>` : ''}
    <ul class="qp-l">${QPAD_IDEAS.map(([t, k]) => `<li><button ${k === 'q' ? `data-qp="${esc(t)}"` : `data-qf="${k}"`}>${esc(t)}</button></li>`).join('')}</ul>`;
}
function bindQPad(q) {
  const pad = $('#qPad'); if (!pad) return;
  const show = () => { if (q.value || filterCount()) { pad.hidden = true; return; } pad.innerHTML = qpadHTML(); pad.hidden = false; };
  const remember = () => { const v = q.value.trim(); if (v.length < 3) return; const o = ui.q; ui.q = v; const hit = visibleRecipes().some(matchesFilters); ui.q = o; if (!hit) return; state.recentQ = [v, ...(state.recentQ || []).filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6); save(); };
  q.addEventListener('focus', show); q.addEventListener('input', () => { if (q.value) pad.hidden = true; else show(); });
  q.addEventListener('change', remember); q.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== q) pad.hidden = true; }, 150));
  pad.onpointerdown = (e) => e.preventDefault(); // keep the keyboard and focus while tapping a line
  pad.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-qp-clear')) { delete state.recentQ; save(); pad.innerHTML = qpadHTML(); return; }
    pad.hidden = true;
    if (b.dataset.qp) { ui.q = b.dataset.qp; q.value = ui.q; remember(); viewHome(); return; }
    const [k, v] = b.dataset.qf.split(':'); ui.filters[k] = [...new Set([...(ui.filters[k] || []), v])]; q.blur(); viewHome();
  };
}
function rcard(r) {
  const fav = state.favourites[r.id];
  return `<a class="rcard" href="#/r/${r.id}">
    <div class="im">${r.image ? img(thumb(r.image), r.title) : placeholderArt(r)}${isNewInBook(r) ? NEW_STAMP : ''}</div>
    <div><div class="num">${esc(recipeTag(r))}${r.custom ? ' · ours' : ''}</div>
      <div class="t">${esc(r.title)}</div>
      <div class="meta"><b>${r.price}</b><span>${r.total} min</span><span>~${money(r.cost)}</span>${fav ? `<svg class="heart" viewBox="0 0 24 24">${ICON.heart}</svg>` : ''}${state.ourDish && state.ourDish.id === r.id ? '<em class="odmark">our dish</em>' : ''}</div></div></a>`;
}
function miniCard(r) {
  return `<a class="mini-card" href="#/r/${r.id}"><div class="im">${r.image ? img(thumb(r.image), r.title) : placeholderArt(r)}</div>
    <div class="t">${esc(r.title)}</div><div class="m">${r.price} · ${r.total} min</div></a>`;
}
function greeting() {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return part + ', Corey & Faith';
}
function daysSince(iso) { const [y, m, d] = iso.split('-').map(Number); return Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / 864e5); }
// 2.0 #96: "Not tonight" can say why; future picks remember (state.notTonight[id] = { why, at }, added key)
const NT_REASONS = [['long', 'Too long tonight', 0], ['recent', 'Had it lately', 21], ['missing', 'Missing stuff', 5]];
function ntBlocked(id) { const n = (state.notTonight || {})[id]; if (!n) return false; const r = NT_REASONS.find((x) => x[0] === n.why); return !!r && r[2] > 0 && now() - n.at < r[2] * 864e5; }
function ntWantsQuick() { return Object.values(state.notTonight || {}).filter((n) => n.why === 'long' && now() - n.at < 30 * 864e5).length >= 2; }
function ntFilter(list) { let l = list.filter((r) => !ntBlocked(r.id)); if (ntWantsQuick() && ![0, 6].includes(new Date().getDay())) { const q = l.filter((r) => (r.total || 99) <= 40); if (q.length) l = q; } return l.length ? l : list; }
function ntWhy(sec, id) {
  let w = $('.ntwhy', sec); if (!w) { sec.insertAdjacentHTML('beforeend', '<div class="ntwhy" role="group" aria-label="Why not tonight?"></div>'); w = $('.ntwhy', sec); }
  const t = summary(id); w.innerHTML = `<span>Why not ${t ? esc(t.title) : 'that one'}?</span>${NT_REASONS.map(([k, l]) => `<button class="chip" data-nt="${k}">${l}</button>`).join('')}`;
  $$('[data-nt]', w).forEach((b) => (b.onclick = () => { const m = state.notTonight || (state.notTonight = {}); m[id] = { why: b.dataset.nt, at: now() }; save(); w.innerHTML = `<span>Noted ♥ ${b.dataset.nt === 'long' ? 'We’ll lean quicker on weeknights.' : 'We’ll leave it a while.'}</span>`; }));
}
// 2.0 #98: the comfort scale — each of us says how adventurous we feel this week (1 old favourites · 2 a bit of both ·
// 3 something new); state.comfort[name] = { v, wk } (added key; wk = the Monday it was set, so it fades next week).
const COMFORT = [[1, 'Old favourites'], [2, 'A bit of both'], [3, 'Something new']];
const comfortWeek = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); };
function comfortMood() {
  const wk = comfortWeek(); const vs = Object.values(state.comfort || {}).filter((x) => x && x.wk === wk).map((x) => x.v); if (!vs.length) return null;
  const a = vs.reduce((x, y) => x + y, 0) / vs.length; return a <= 1.5 ? 'fav' : a >= 2.5 ? 'new' : null;
}
function comfortNudge(list) {
  const m = comfortMood(); if (!m) return list;
  const made = new Set(Object.values(state.cooked).map((c) => c.recipeId));
  const sub = list.filter((r) => (m === 'fav' ? made.has(r.id) || state.favourites[r.id] : !made.has(r.id)));
  return sub.length >= 3 ? sub : list;
}
function comfortHTML() {
  const wk = comfortWeek(); const c = state.comfort || {};
  return `<div class="sec"><div class="sec-title">This week we're feeling</div><div class="card comfort">${['Corey', 'Faith'].map((n) => { const v = c[n] && c[n].wk === wk ? c[n].v : 0;
    return `<div class="cf-row"><b>${n}</b><div class="seg cmf" role="group" aria-label="${n}: how adventurous this week">${COMFORT.map(([k, l]) => `<button data-cf="${n}" data-cv="${k}" class="${v === k ? 'on' : ''}" aria-pressed="${v === k}">${l}</button>`).join('')}</div></div>`; }).join('')}
    <p class="small muted">${{ fav: 'Tonight’s pick leans toward dinners we already love.', new: 'Tonight’s pick leans toward recipes we haven’t made yet.' }[comfortMood()] || 'Tonight’s pick follows the season. Pick a mood to nudge it.'}</p></div></div>`;
}
function bindComfort() {
  $$('[data-cf]').forEach((b) => (b.onclick = () => { const n = b.dataset.cf, v = +b.dataset.cv; state.comfort = state.comfort || {}; const cur = state.comfort[n];
    if (cur && cur.wk === comfortWeek() && cur.v === v) delete state.comfort[n]; else state.comfort[n] = { v, wk: comfortWeek() }; ui.pick = null; save();
    const card = b.closest('.sec'); if (card) { const t = document.createElement('div'); t.innerHTML = comfortHTML(); card.replaceWith(t.firstElementChild); bindComfort(); } }));
}
function seasonalPick(recipes) {
  if (!recipes.length) return null;
  recipes = comfortNudge(recipes);
  const mo = new Date().getMonth();
  const cold = mo >= 9 || mo <= 2;
  const pool = recipes.filter((r) => cold ? (r.category === 'comfort-soups' || (r.tags.occasion || []).includes('comfort-night')) : (r.tags.time || []).includes('under-30'));
  const list = pool.length ? pool : recipes;
  const day = Math.floor(Date.now() / 864e5);
  return list[day % list.length].id;
}
function pickKicker(r) {
  const mo = new Date().getMonth();
  if ((mo >= 9 || mo <= 2) && r.category === 'comfort-soups') return "Tonight's pick · soup season";
  const cm = comfortMood(); if (cm === 'new') return "Tonight's pick · something new"; // 2.0 #98
  if (state.favourites[r.id]) return "Tonight's pick · a favourite";
  return "Tonight's pick";
}
function logPick(id, ok) { const pid = uid(); state.picks[pid] = { id: pid, recipeId: id, ok, date: todayISO(), by: state.profile.me }; save(); }
function cookAgainNudge(recipes) {
  let best = null;
  recipes.forEach((r) => {
    const c = cookedEntries(r.id); if (!c.length) return;
    const d = daysSince(c[0].date);
    if (d >= 21 && (state.favourites[r.id] || (state.ratings[r.id] || 0) >= 4) && (!best || d > best.days)) best = { r, days: d };
  });
  return best;
}
function openCanMake() {
  const have = (k) => HAVE_LEVELS.includes(levelOf(k));
  const rows = visibleRecipes().map((r) => {
    const req = r.pantry.filter((p) => !ASSUMED.test(p.name));
    const got = req.filter((p) => have(pantryKey(p.name)));
    return { r, n: req.length, got: got.length, miss: req.filter((p) => !have(pantryKey(p.name))).map((p) => p.name) };
  }).sort((a, b) => b.got / b.n - a.got / a.n);
  const tracked = Object.values(state.pantry).some((p) => p.level);
  const ready = rows.filter((x) => x.n && x.got === x.n).length;
  openSheet(`<h2>What can we make?</h2><p class="sub">${tracked ? 'Based on what\'s marked in Our Pantry (salt & pepper assumed).' : 'Mark what you have in the Pantry tab and this gets smart. For now, here\'s what each recipe needs.'}</p>
    ${ready ? `<button class="nudge use cmready" id="cmReady"><span>${svg('check')}</span><span><b>${ready} ready right now</b> — everything's in the pantry. Show just those</span><span>${svg('chevR')}</span></button>` : ''}
    <div class="canmake">${rows.map((x) => `<a href="#/r/${x.r.id}" class="cm"><div class="cm-top"><b>${esc(x.r.title)}</b><span>${x.got}/${x.n}</span></div>
      <div class="cm-bar"><i style="width:${x.n ? (x.got / x.n) * 100 : 0}%"></i></div>
      <div class="small muted">${x.miss.length ? 'Need: ' + esc(x.miss.slice(0, 6).join(', ')) + (x.miss.length > 6 ? ` +${x.miss.length - 6} more` : '') : 'You have everything ♥'}</div></a>`).join('')}</div>
    <div class="foot"><button class="btn" data-close>Close</button><a class="btn primary" href="#/pantry">Open pantry</a></div>`, (b) => {
    $('#cmReady', b) && ($('#cmReady', b).onclick = () => { ui.filters = { ...ui.filters, ready: ['now'] }; closeSheet(); viewHome(); });
  });
}
function lastMonthKey() { return monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)); }
function openFilters() {
  const draft = JSON.parse(JSON.stringify(ui.filters));
  const draw = (b) => {
    const count = visibleRecipes().filter((r) => { const save = ui.filters; ui.filters = draft; const ok = matchesFilters(r); ui.filters = save; return ok; }).length;
    const readyN = visibleRecipes().filter(canMakeNow).length;
    b.innerHTML = `<h2>Filters</h2><p class="sub">Pick any — within a group it's "either", across groups it's "and". Only filters that match a recipe are shown; more appear as recipes are added.</p>
      <div class="fgroup"><h4>Our pantry</h4><div class="chips"><button class="chip ${(draft.ready || []).includes('now') ? 'on' : ''}" data-k="ready" data-v="now">Ready to make now · ${readyN}</button></div></div>
      ${FILTERS.map((g) => ({ ...g, opts: g.opts.filter((o) => (draft[g.key] || []).includes(o[0]) || visibleRecipes().some((r) => ((r.tags || {})[g.key] || []).includes(o[0]))) })).filter((g) => g.opts.length).map((g) => `<div class="fgroup"><h4>${g.label}</h4><div class="chips">${g.opts.map((o) => `<button class="chip ${(draft[g.key] || []).includes(o[0]) ? 'on' : ''}" data-k="${g.key}" data-v="${esc(o[0])}">${esc(o[1])}${o[2] ? ` <small>${esc(o[2])}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
      <div class="foot"><button class="btn" id="fClear">Clear</button><button class="btn primary" id="fApply">Show ${count} recipe${count === 1 ? '' : 's'}</button></div>`;
    $$('.chip', b).forEach((c) => (c.onclick = () => {
      const s = draft[c.dataset.k] || (draft[c.dataset.k] = []);
      const i = s.indexOf(c.dataset.v); i >= 0 ? s.splice(i, 1) : s.push(c.dataset.v);
      const top = $('.sheet').scrollTop; draw(b); $('.sheet').scrollTop = top;
    }));
    $('#fClear', b).onclick = () => { Object.keys(draft).forEach((k) => delete draft[k]); draw(b); };
    $('#fApply', b).onclick = () => { ui.filters = draft; closeSheet(); viewHome(); };
  };
  openSheet('', draw);
}

// ---------------------------------------------------------------- views: category

// ---------------------------------------------------------------- views: recipe
const OCC = { 'date-night': 'Date Night', 'takeout-night': 'Takeout Night', 'comfort-night': 'Comfort Night', weeknight: 'Weeknight Easy' };
function ingLine(it, f, withHave = true, withIcon = true) {
  const q = it.qty == null ? null : it.qty * f;
  const units = state.settings.units || 'both';
  const amt = q == null ? '' : amtText(it, f);
  const met = it.metric && units !== 'us' ? ` <span class="met">(${units === 'metric' ? fmtQty(q, it.unit) : fmtQty(it.metric.qty * f, it.metric.unit)})</span>` : '';
  let have = '';
  if (withHave && it.pantry) {
    const l = levelOf(pantryKey(it.pantry.name));
    if (l === 'out') have = '<span class="have out">Out</span>'; else if (l === 'low') have = '<span class="have low">Low</span>';
  }
  // 2.1 #7: the item's own icon, and a measuring icon on the amount (tbsp spoon, ¼ cup, scale, jug…) — from the one matcher
  const uk = withIcon && amt ? unitKey(q, it.unit) : null;
  return `${withIcon ? itemIc(it) : ''}${amt ? `<span class="amt">${uk ? fic(uk, 'fic u') : ''}${esc(amt)}</span>${met} ` : ''}${esc(nameFor(it.name, amt))}${it.note ? `<span class="note">, ${esc(it.note)}${it.asWritten && f !== 1 ? ' (as written)' : ''}</span>` : ''}${it.optional ? '<span class="opt">optional</span>' : ''}${have}`;
}
// the 2.0 update #36: a printed page number that never changes: chapter × 100 + recipe number (Seafood 12 → p. 712)
const recipeTag = (s) => recipeLabel(s) + (pageNo(s.id) ? ' · ' + pageNo(s.id) : '');
function pageNo(id) { const s = summary(id); if (!s || s.custom) return ''; const i = INDEX.categories.findIndex((c) => c.slug === s.category); return i < 0 ? '' : 'p. ' + ((i + 1) * 100 + s.num); }
// #27: what you're in for, in one row of drawn icons
function glanceStrip(r, tags, frz) {
  const m = tags.method || []; const b = (r.badges || []).map((x) => x.toLowerCase()); const out = [];
  if (m.includes('air-fryer') || r.airFryer) out.push(['airfryer', 'Air fryer']);
  if (m.includes('oven-bake')) out.push(['oven', 'Oven']);
  if (m.includes('stovetop')) out.push(['stove', 'Stovetop']);
  if (m.includes('one-pan') || b.includes('one pan') || b.includes('one pot')) out.push(['skillet', b.includes('one pot') ? 'One pot' : 'One pan']);
  if (frz) out.push(['flake', 'Freezes well']);
  if ((r.prepAhead || []).length || b.some((x) => /^make-ahead/.test(x))) out.push(['ahead', 'Make-ahead']);
  if (b.some((x) => /not spicy|^mild/.test(x))) out.push(['mild', 'Not spicy']);
  return out.length ? `<div class="glance">${out.slice(0, 5).map(([i, t]) => `<span>${svg(i)}<b>${t}</b></span>`).join('')}</div>` : '';
}
// #62: a little dial drawn at the heat a step asks for
const HEAT = { low: -60, 'medium-low': -30, medium: 0, 'medium-high': 30, high: 60 };
function heatDial(text) {
  const m = /\b(?:over|on|to|at|heat to|lower the heat to|turn the heat to)\s+(medium-low|medium-high|medium|low|high)\b|\b(medium-low|medium-high|medium|low|high)\s+heat\b/i.exec(text || '');
  if (!m) return ''; const k = (m[1] || m[2]).toLowerCase(); const a = HEAT[k];
  return `<span class="heat" title="${k} heat"><svg viewBox="0 0 24 24"><path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 12l${(Math.sin(a * Math.PI / 180) * 6).toFixed(2)} ${(-Math.cos(a * Math.PI / 180) * 6).toFixed(2)}"/><circle cx="12" cy="12" r="1.3"/></svg>${k}</span>`;
}
// #31: the "why" notes written in the margin beside the step that uses them
function marginNotes(r, st, used) {
  const notes = (st.uses || []).map((ref) => { const it = r.groups.flatMap((g) => g.items).find((x) => x.ref === ref && x.why); if (!it || used.has(ref)) return null; used.add(ref); return it.why; }).filter(Boolean);
  return notes.length ? notes.map((n) => `<span class="margin">${esc(n)}</span>`).join('') : '';
}
// #33: tomorrow's dinner from tonight's leftovers, from the recipe's own pairs
const leftoverPair = (r) => (r.pairs || []).find(([pid, why]) => /leftover|next day|tomorrow/i.test(why) && summary(pid) && !state.hidden[pid]);
function leftoverPlan(r, id) {
  const p = leftoverPair(r);
  if (!p) return '';
  const t = summary(p[0]); const tm = isoPlus(1); const planned = state.plan[tm] && state.plan[tm].recipeId === t.id;
  return `<div class="lplan"><div class="lk">Tomorrow, turn leftovers into…</div><a class="lt" href="#/r/${t.id}">${t.image ? img(thumb(t.image), '') : ''}<span><b>${esc(t.title)}</b><small>${esc(p[1])}</small></span></a>
    <button class="btn sm ${planned ? 'ghost' : 'gold'}" id="lpPlan" data-lp="${t.id}" ${planned ? 'disabled' : ''}>${planned ? 'Planned for tomorrow ♥' : 'Plan it for tomorrow'}</button></div>`;
}
function cookedEntries(id) { return Object.values(state.cooked).filter((c) => c.recipeId === id).sort((a, b) => (a.date < b.date ? 1 : -1)); }

// ---------------------------------------------------------------- the 2.0 update: the recipe page, part two (#29, #99, #38, #10)
// #29: the gear list as little sketches we tick off as we pull them out (ticks last for this visit)
const GEAR_ART = [
  [/thermometer/i, '<circle cx="20" cy="10" r="6"/><path d="M20 16v20M20 10l3-2"/>'],
  [/air fryer/i, '<rect x="8" y="6" width="24" height="28" rx="6"/><path d="M8 22h24M18 27h4"/><circle cx="20" cy="13" r="3"/>'],
  [/mixer/i, '<path d="M8 10h18c4 0 6 3 6 6H8z"/><path d="M14 16v10M22 16v10M12 26c0 4 4 6 4 6M20 26c0 4 4 6 4 6"/>'],
  [/whisk/i, '<path d="M20 36V24M20 24c-8-4-8-18 0-20 8 2 8 16 0 20M20 24c-3-6-3-16 0-20M20 24c3-6 3-16 0-20"/>'],
  [/colander|strainer|sieve/i, '<path d="M6 16h28c0 9-6 15-14 15S6 25 6 16z"/><path d="M14 22h.01M20 24h.01M26 22h.01M17 27h.01M23 27h.01"/>'],
  [/skillet|frying pan|wok/i, '<ellipse cx="16" cy="22" rx="12" ry="7"/><path d="M28 21h10"/>'],
  [/pot|saucepan|dutch oven/i, '<path d="M8 16h24v14a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><path d="M4 18h4M32 18h4M14 12h12"/>'],
  [/baking sheet|sheet pan/i, '<rect x="5" y="14" width="30" height="14" rx="2"/><path d="M8 17h24"/>'],
  [/dish|pan\b|tin\b|casserole/i, '<rect x="5" y="15" width="30" height="15" rx="3"/><path d="M2 17h3M35 17h3"/>'],
  [/rack/i, '<rect x="5" y="12" width="30" height="16"/><path d="M5 17h30M5 23h30M12 12v16M20 12v16M28 12v16"/>'],
  [/bowl|dishes/i, '<path d="M5 18h30c0 9-7 15-15 15S5 27 5 18z"/>'],
  [/foil|parchment|plastic wrap/i, '<rect x="6" y="12" width="28" height="10" rx="5"/><path d="M34 17v8c0 5-4 8-8 8H10"/>'],
  [/grater|zester/i, '<path d="M12 8h16l3 26H9z"/><path d="M15 15h2M21 15h2M15 21h2M21 21h2M15 27h2M21 27h2M17 4h6"/>'],
  [/rolling pin|mallet/i, '<rect x="8" y="16" width="24" height="8" rx="4"/><path d="M2 20h6M32 20h6"/>'],
  [/knife|board/i, '<path d="M6 30L28 8c3 3 3 7 0 10L14 32z"/><path d="M14 32l-4 4"/>'],
  [/jar|label/i, '<rect x="11" y="12" width="18" height="22" rx="3"/><path d="M10 7h20v5H10z"/>'],
  [/tongs/i, '<path d="M8 6l24 28M14 4l18 30M8 6c2-2 4-2 6-2"/>'],
  [/masher|fork/i, '<path d="M20 36V18M12 6v8a8 8 0 0 0 16 0V6M16 6v8M20 6v8M24 6v8"/>'],
  [/spoon|spatula|ladle|brush/i, '<ellipse cx="13" cy="13" rx="6" ry="8" transform="rotate(-45 13 13)"/><path d="M17 17l16 16"/>'],
];
const gearArt = (g) => `<svg viewBox="0 0 40 40" aria-hidden="true">${(GEAR_ART.find(([rx]) => rx.test(g)) || [, '<rect x="6" y="10" width="28" height="20" rx="3"/><circle cx="30" cy="14" r="1.5"/>'])[1]}</svg>`;
function gearHTML(r, id) {
  const tk = (ui.gear || {})[id] || {};
  return `<details class="gear"><summary>Gear you'll need (${r.gear.length})</summary><div class="gearsk">${r.gear.map((g, i) => `<button class="gk ${tk[i] ? 'on' : ''}" data-gk="${i}" aria-pressed="${!!tk[i]}">${gearArt(g)}<span>${esc(g)}</span></button>`).join('')}</div></details>`;
}
// #99: pin any tip, swap or our note to the top of a recipe for next time (state.pins[id] = [{ t, at }])
function pinsHTML(id) {
  const l = (state.pins || {})[id] || []; if (!l.length) return '';
  return `<div class="pinned">${l.map((p, i) => `<div class="pin1"><i class="tack" aria-hidden="true"></i><span>${tx(p.t)}</span><button class="x" data-unpin="${i}" aria-label="Unpin">×</button></div>`).join('')}</div>`;
}
function pinTip(id, text) {
  const m = state.pins || (state.pins = {}); const l = m[id] || (m[id] = []);
  if (l.some((p) => p.t === text)) { toast('Already pinned'); return; }
  l.push({ t: text, at: now(), by: state.profile.me || null }); if (l.length > 5) l.shift(); save(); viewRecipe(id); toast('Pinned to the top ♥');
}
// #38: a page we've cooked a lot gets a faint coffee ring and a dusting of flour (grows with use; off with Kitchen textures)
function lovedLevel(n) { return state.settings.textures === false ? 0 : n >= 10 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; }

// 2.4 part 2: the recipe page's times as one ribbon (prep and cook in proportion, total at the end), and live
// "ticked" counts on Ingredients and Method so you can see how far along you are without scrolling
function timeRibbon(r) {
  const p = Number(r.prep) || 0, k = Number(r.cook) || 0, t = p + k || 1;
  const seg = (v, cls, w) => (v ? `<span class="${cls}" style="flex:${Math.max(v, t * 0.34).toFixed(1)}"><b>${v}</b> min ${w}</span>` : '');
  return `<div class="stats tr24"><div class="trbar">${seg(p, 'p', 'prep')}${seg(k, 'c', 'cook')}</div><div class="trtot"><b>${p + k}</b><span>min in all</span></div></div>`;
}
function tickProgress() {
  const set = (lis, lab, bar) => { const n = lis.length, d = lis.filter((li) => li.classList.contains('done')).length; const e = $(lab); if (e) e.textContent = n ? `${d} of ${n}` : ''; const b = $(bar); if (b) b.style.width = n ? (d / n) * 100 + '%' : '0'; };
  set($$('#view .checklist:not(.steps) li[data-i]'), '#iProg'); set($$('#view .checklist.steps li[data-s]'), '#sProg', '#sBar');
}
async function viewRecipe(id) {
  const s = summary(id);
  if (s && !RECIPE_CACHE[id] && !state.custom[id]) render(skeletonRecipe(s));
  const r0 = s && (await getRecipe(id));
  if (location.hash !== '#/r/' + id) return;
  if (!r0 && state.deleted[id]) { setTop({ back: '#/' }); render('<div class="wrap"><div class="empty">This meal was deleted.<br><button class="btn sm" id="unDel" style="margin-top:12px">Bring it back</button></div></div>'); $('#unDel').onclick = () => { restoreRecipe(id); viewRecipe(id); toast('Back in the book ♥'); }; return; }
  if (!r0) { render('<div class="wrap"><div class="empty">That recipe could not be found.</div></div>'); setTop({ back: '#/' }); return; }
  // update 9: everything below reads the recipe at the chosen level (Classic = r0 as written, items keep their refs)
  const lv = levelFor(id, r0); const r = applySauceSwap(applyLevel(r0, lv)); const lc = levelCost(r0, lv); // 2.0 #54: a swapped sauce follows
  state.recent = [id, ...state.recent.filter((x) => x !== id)].slice(0, 12); save();
  const c = catOf(s.category);
  const base = r.servings || 4;
  const sv = state.servings[id] || base;
  const f = sv / base;
  const ck = state.checks[id] || { i: {}, s: {} };
  const fav = !!state.favourites[id];
  setTop({ title: esc(c.name.toUpperCase()) + ' <span class="h">·</span> ' + pad2(s.num), back: '#/',
    right: `<button class="iconbtn fav ${fav ? 'on' : ''}" id="favBtn" aria-label="Favourite">${svg('heart')}</button>` });
  const tags = r.tags || {};
  const isBlend = s.category === 'spice-blends'; // update 14.0: a blend isn't a dinner: no Mark as cooked, plan tonight or Acura's share
  const pills = [];
  if (r.family) pills.push(`<span class="pill fam">${svg('heart')}Family recipe</span>`);
  const frz = (tags.leftovers || []).includes('freezer');
  (r.badges || []).filter((b) => !/air fryer|^freezer[- ]friendly$|^make-ahead$|^one p(an|ot)$|not spicy|^mild$/i.test(b)).forEach((b) => pills.push(`<span class="pill">${esc(b)}</span>`));
  (tags.occasion || []).slice(0, 2).forEach((o) => pills.push(`<span class="pill">${esc(OCC[o] || o)}</span>`));
  if (state.signature === id) pills.unshift('<span class="pill sig">★ Signature</span>');
  if (isCoupleFav(id)) pills.unshift(`<span class="pill cfav">${svg('heart')}Our favourite</span>`);
  if (state.ourDish && state.ourDish.id === id) pills.unshift(`<span class="pill ourdish">${svg('heart')}Our dish</span>`);
  const cost = lc.total * f;
  const per = cost / sv;
  const cooked = cookedEntries(id);
  const guests = state.guests[id];
  const love = state.loveNotes[id];
  const story = state.stories[id] != null ? state.stories[id] : r.story;
  const subBtn = (it) => { const g = glossFor(it); return subFor(it) || g ? `<button class="subbtn${g ? ' gl' : ''}" data-sub="1" aria-label="${g ? 'About' : 'Swap ideas for'} ${esc(it.name)}">${g ? '<b class="gli">?</b>' : svg('swap')}</button>` : ''; }; // 2.0 #28: ? = what it is + where at No Frills
  const lastReact = cooked.find((c) => c.reactions && Object.keys(c.reactions).length);
  const units = state.settings.units || 'both';
  const planned = !!(tonightPlan() && tonightPlan().recipeId === id); const first = cooked[cooked.length - 1]; const hs = heartsScore(id); const lw = favWho(id); const pend = pendingTaste(id);
  const { budgetMin, budgetMax } = state.settings;
  const stepWhy = new Set(r.steps.flatMap((st) => st.uses || [])); const whyUsed = new Set(); // #31 margin notes

  render(`
  <div class="r-top">
  <div class="hero"><div class="tile">${r.image ? img(r.image, r.imageAlt || r.title) : placeholderArt(s)}${cmpHTML(r, id)}</div><i class="acc a1"></i><i class="acc a2"></i><i class="acc a3"></i>${cookedStamp(cooked.length)}</div>
  <div class="r-head rc23${lovedLevel(cooked.length) ? ' loved l' + lovedLevel(cooked.length) : ''}"><i class="clip" aria-hidden="true"></i>
    <div class="kicker"><span class="sw" style="background:${c.colour}"></span>${esc(c.name)} ${pad2(s.num)}${pageNo(id) ? `<span class="pg">${pageNo(id)}</span>` : ''}<span class="rule"></span>${turnIndicator()}</div>
    <h1 class="h1">${esc(r.title)}</h1>
    ${r.subtitle ? `<p class="lead hand">${esc(r.subtitle)}</p>` : ''}${nickLine(id)}
    <div class="rc-meta"><span>${isBlend ? 'Makes' : 'Serves'} ${esc(String(base))}${isBlend ? ' batch' + (base === 1 ? '' : 'es') : ''}</span><span>${r.prep + r.cook} min</span><span>${priceTier(lc.total)} · ~${money(lc.total)}</span></div>
    ${pills.length ? `<div class="pills">${pills.join('')}</div>` : ''}${pinsHTML(id)}
  </div></div>
  ${glanceStrip(r, tags, frz)}
  ${timeRibbon(r)}${ORN}
  <div class="tonight24"><div class="serves"><strong>${guests ? `Guest mode · ${guests} people` : esc(sv === base && r.servingsNote ? r.servingsNote : sv + (isBlend ? ' batches' : ' servings'))}</strong><span class="muted">Est. ~${money(per, true)} a ${isBlend ? 'batch' : 'portion'}</span></div>
  <div class="plan"${isBlend ? ' hidden' : ''}><button class="chip" id="startBy">${svg('clock')}Start cooking by…</button><button class="chip ${guests ? 'on' : ''}" id="guestBtn">${svg('users')}${guests ? guests + ' people' : 'Guests'}</button>${!cooked.length || pend ? `<button class="chip ${pend ? 'on' : ''}" id="tasteChip">${svg('thumbUp')}${pend ? 'Taste test on' : 'Taste test'}</button>` : ''}${hasLevels(r0) ? `<button class="chip ${isFancyNight(id) ? 'on' : ''}" id="fnChip">${svg('star')}Fancy night</button>` : ''}</div></div>

  <div class="wrap">
    ${cooked.length ? '' : scratchCard(id, r0.funFact)}
    ${levelBar(r0, id, lv)}
    ${haveCard(r)}
    ${love ? `<button class="lovenote" id="loveShow"><span class="lk">${svg('heart')}A NOTE${love.by ? ' FROM ' + esc(love.by.toUpperCase()) : ''}</span><span class="lt${handCls(love.by)}">${esc(love.text)}</span></button>` : ''}
    ${r.family ? `<div class="card famcard"><h3>THE STORY</h3><p>${esc(story || 'Tap to add the story behind this one.')}</p><button class="linkbtn" id="storyEdit">Edit the story</button></div>` : ''}
    ${(r.beforeYouStart || []).length || (r.gear || []).length ? `<div class="card before"><h3>BEFORE YOU START</h3><ul>${(r.beforeYouStart || []).map((b) => `<li><span class="ic">${svg(b.icon)}</span><span>${tx(b.text)}</span></li>`).join('')}</ul>
      ${(r.gear || []).length ? gearHTML(r, id) : ''}</div>` : ''}

    <div class="sec"><div class="sec-title">Ingredients<span class="tprog" id="iProg" aria-live="polite"></span><button class="act" id="resetBtn">Reset ticks</button><button class="act unitbtn" id="unitBtn" aria-label="Units">${units === 'metric' ? 'grams' : units === 'us' ? 'cups' : 'cups + g'}</button></div>
      <div class="portion"><div class="val" id="svVal">${sv}</div><input type="range" id="sv" min="1" max="10" step="1" value="${sv}" style="--p:${((sv - 1) / 9) * 100}%" aria-label="${isBlend ? 'Batches' : 'Servings'}"><div class="lbl">${isBlend ? 'batches' : 'servings'}<br>${sv === base ? 'as written' : '× ' + (Math.round(f * 100) / 100)}</div></div>
      ${blendLine(r, id)}${r.groups.map((g, gi) => { const sg = sauceGroupOf(id, g.swapFrom || g.name); const ssw = sg && sauceSwapsFor(sg).length ? `<button class="linkbtn swapsauce" data-ssw="${esc(g.swapFrom || g.name)}">${svg('swap')}${g.swapFrom ? 'Change' : 'Swap'}</button>` : ''; return `<div class="ing-group">${g.name || quickFor(r, id, g.name, g.items) ? `<div class="group-name">${esc(g.name || '')}${quickFor(r, id, g.name, g.items)}${ssw}</div>` : ''}<ul class="checklist">
        ${g.items.map((it) => `<li data-i="${it.ref}" class="${ck.i[it.ref] ? 'done' : ''} ${subBtn(it) || outBtn(it) ? 'hasbtn' : ''}${it.added ? ' lvadd' : ''}"><span class="box">${CHECK}</span><span class="txt">${ingLine(it, f)}${stepWhy.has(it.ref) ? '' : whyHTML(it)}${backupHTML(it)}</span>${subBtn(it) || outBtn(it) ? `<span class="ibtns">${subBtn(it)}${outBtn(it)}</span>` : ''}</li>`).join('')}</ul></div>`; }).join('')}
      <button class="btn ghost block" id="missingBtn" style="margin-top:12px">${svg('cart')}Add to grocery list</button>
    </div>

    <div class="sec"><div class="sec-title">Method<span class="tprog" id="sProg" aria-live="polite"></span></div>
      <div class="pbar24" aria-hidden="true"><i id="sBar"></i></div>
      <button class="btn primary block" id="cookBtn">${svg('play')}${cookResumeAt(id, r) ? `Pick up at step ${cookResumeAt(id, r) + 1}` : 'Step-by-step cook mode'}</button>
      <ul class="checklist steps" style="margin-top:8px">${r.steps.map((st, si) => `<li data-s="${si}" class="${ck.s[si] ? 'done' : ''}"><span class="stepnum"><span>${si + 1}</span>${CHECK}</span><span class="txt"><strong>${fic(stepKey(st.title, st.text), 'fic st')}${esc(st.title)}.</strong>${heatDial(st.text)} ${tx(st.text)}${st.lvNote ? `<em class="lvstep">${esc(st.lvNote)}</em>` : ''}${marginNotes(r, st, whyUsed)}${stepArt(st)}${useChips(r, st, id, f)}${st.timer ? `<span class="tm">${svg('timer', 'style="width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2"')}${st.timer} min</span>` : ''}</span></li>`).join('')}</ul>
      ${sv !== base ? `<p class="small muted" style="margin-top:6px">Amounts in the list and in each step are scaled for ${sv} servings; pan sizes and times in the steps are written for ${base}.</p>` : ''}
    </div>
    ${platingCard(r0, lv, isFancyNight(id))}

    ${r.doneness ? `<div class="sec card"><h3>${isBlend ? 'FOOD SAFETY' : 'DONENESS'}</h3><p style="font-size:.95rem">${tx(r.doneness)}${isBlend ? '' : ' Check with an instant-read thermometer in the thickest part.'}</p>${isBlend ? '' : donenessArt(r)}</div>` : ''}

    ${(r.fixIt || []).length ? `<div class="sec"><div class="sec-title">Fix it</div><div class="card fix" style="padding-top:2px;padding-bottom:2px">${r.fixIt.map((x, i) => `<details><summary>${esc(x.problem)}</summary><p>${tx(x.fix)}</p><button class="linkbtn pinbtn" data-pinfix="${i}"><i class="tack" aria-hidden="true"></i>Pin to the top</button></details>`).join('')}</div></div>` : ''}

    ${(r.prepAhead || []).length || r.reheat || r.keeps || r.airFryer || r.oven ? `<div class="sec"><div class="sec-title">Good to know</div><div class="card fix" style="padding-top:2px;padding-bottom:2px">
      ${(r.prepAhead || []).length ? `<details><summary>Make ahead</summary><ul class="tips">${r.prepAhead.map((t) => `<li>${tx(t)}</li>`).join('')}</ul></details>` : ''}
      ${r.airFryer ? `<details><summary>Air fryer version</summary><p>${tx(r.airFryer)}</p></details>` : ''}
      ${r.oven ? `<details><summary>Oven version</summary><p>${tx(r.oven)}</p></details>` : ''}
      ${r.reheat ? `<details><summary>Reheating leftovers</summary><p>${tx(r.reheat)}</p></details>` : ''}
      ${r.keeps ? keepsHTML(r.keeps) : ''}</div></div>` : ''}
    ${isBlend ? '' : leftoverPlan(r, id)}
    ${pairsHTML(r, isBlend ? null : (leftoverPair(r) || [])[0])}
    ${familyTreeHTML(id)}

    ${isBlend || (s.tags.course || []).includes('dessert') ? '' : `<button class="btn ghost block remixbtn" id="remixBtn">${svg('dice')}Remix it — three twists</button>`}
    <div class="sec row2">
      ${r.swap ? `<div class="mini"><h3>SWAP</h3><p>${tx(r.swap)}</p></div>` : ''}
      ${r.leftovers ? `<div class="mini navy"><h3>LEFTOVERS</h3><p>${tx(r.leftovers)}</p></div>` : ''}
      ${r.drink ? `<div class="mini wide drink"><h3>DRINK PAIRING</h3><p>${tx(r.drink)}</p></div>` : ''}
      ${r.saleTip ? `<div class="mini wide" style="background:var(--tile3)"><h3>SALE TIP · NO FRILLS</h3><p>${esc(r.saleTip)}</p></div>` : ''}
    </div>
    ${r.source ? `<p class="small muted" style="margin-top:10px;font-style:italic">${esc(r.source)}</p>` : ''}
    <details class="card fix pupcard"${isBlend ? ' hidden' : ''}><summary>${PAW('sm')}Acura's share</summary><div id="pupBox">${ACURA ? pupShareHTML(r, ACURA) : ''}</div></details>

    <div class="sec money">
      <div class="top"><span>About ${money(cost)} total</span><span>~${money(per, true)} a ${isBlend ? 'batch' : 'portion'}</span></div>
      ${s.category === 'spice-blends' ? `<p>A jar of this blend costs about ${money(cost)} from what's already in the spice drawer, and seasons ${sv} batches.</p>` : `<p>A <strong>${priceTier(cost)}</strong> ${s.category === 'breakfast' ? 'breakfast' : 'dinner'}. Your month is <strong>${money(budgetMin)}–${money(budgetMax)}</strong> — about 13 dinners at ~$27–30 average${s.price === '$' ? ', so this one leaves room for a $$$ night.' : s.price === '$$$' ? '; pair it with a $ meal like Mom\'s potato soup.' : '.'}</p>`}
      ${lc.lines.length ? `<details><summary>Where the money goes (${sv} servings${hasLevels(r0) ? ' · ' + LEVEL_NAME[lv] : ''})</summary><table>${lc.lines.map(([n, v, k, mine, added]) => `<tr><td>${esc(n)}${mine ? ' <span class="mine">your price</span>' : ''}${added ? ` <span class="mine">${LEVEL_NAME[lv]}</span>` : ''}</td><td>${money(v * f, true)}</td></tr>`).join('')}</table></details>` : ''}
      ${lc.mine && !r.edited && !r.custom ? `<div class="legend">Updated with ${lc.mine} price${lc.mine === 1 ? '' : 's'} from your receipts.</div>` : ''}
      <div class="legend">$ under $20 · $$ $20–30 · $$$ over $30 · CAD, No Frills London ON estimates, Nov 2026</div>
    </div>

    <div class="sec"><div class="sec-title">Our notes</div>
      <div class="card ours">
        <div class="rate-row"><span class="small muted">Our rating</span><div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button data-r="${n}" class="${(state.ratings[id] || 0) >= n ? 'on' : ''}" aria-label="${n} of 5">${svg('heart')}</button>`).join('')}</div></div>
        <div class="rate-row"><span class="small muted">Who loves it</span><div class="loves">${['Corey', 'Faith'].map((n) => `<button data-love="${n}" class="${lw[n] ? 'on' : ''}" aria-label="${n} loves it" aria-pressed="${!!lw[n]}">${hat(n, 20)}<span>${n}</span></button>`).join('')}</div></div>
        ${cooked.length ? `<div class="rate-row"><span class="small muted">Rate together</span><button class="linkbtn" id="srBtn">${svg('eyeoff')}In secret, then reveal</button></div>` : ''}
        ${hs ? `<div class="rate-row together"><span class="small muted">Rated together</span><span class="tscore"><b>${r1(hs.score)}</b>${svg('heart')}<small>${hs.corey != null ? 'Corey ' + r1(hs.corey) : ''}${hs.corey != null && hs.faith != null ? ' · ' : ''}${hs.faith != null ? 'Faith ' + r1(hs.faith) : ''}</small></span></div>` : ''}
        <textarea id="noteTx" class="notes" placeholder="Our tweaks — e.g. extra cheddar next time, Faith likes it thicker, 2 min less in the air fryer.">${esc(state.notes[id] || '')}</textarea>
        <div class="notemeta small muted" id="noteMeta">${noteMetaLine(id)}</div>${state.notes[id] ? `<button class="linkbtn pinbtn" id="notePin"><i class="tack" aria-hidden="true"></i>Pin our note to the top</button>` : ''}
        <button class="linkbtn lovebtn" id="loveBtn">${svg('heart')}${love ? 'Edit the love note' : 'Leave a love note'}</button>${r.family ? `<a class="linkbtn boxbtn" href="#/box">${svg('book')}In our family recipe box ›</a>` : `<button class="linkbtn boxbtn" id="boxBtn" aria-pressed="${!!(state.familyBox || {})[id]}">${svg('book')}${(state.familyBox || {})[id] ? 'In the family box · take it out' : 'Keep in the family box'}</button>`}
        <div class="small muted" style="margin:12px 0 6px">Photo memories</div>
        <div class="photos">${(state.photos[id] || []).map((ph) => `<button class="ph" data-ph="${ph.id}"><img src="${ph.data}" alt="Our photo from ${esc(ph.date)}">${stampHTML(ph, true)}<span>${esc(shortDate(ph.date))}</span></button>`).join('')}
          <label class="ph add">${svg('plus')}<span>Add photo</span><input type="file" id="phIn" accept="image/*" hidden></label></div>
      </div></div>

    <div class="sec r-actions">
      ${isBlend && r.keeps ? `<button class="btn gold block" id="jarBtn">${svg('jar')}We made a batch · jar label</button>` : ''}
      <button class="btn gold block" id="cookedBtn"${isBlend ? ' hidden' : ''}>${svg('check')}Mark as cooked</button>
      <div class="btnrow"${isBlend ? ' hidden' : ''}><button class="btn ghost" id="cravBtn">${svg('heart')}Cook for me?</button><button class="btn ghost ${planned ? 'on' : ''}" id="tonightBtn">${svg('clock')}${planned ? 'Tonight ✓' : 'Plan tonight'}</button></div>
      <div class="btnrow"><button class="btn ghost" id="shareBtn">${svg('share')}Share</button><button class="btn ghost" id="moreBtn">${svg('more')}More…</button></div>
      ${state.versions[id] ? `<p class="small muted" style="text-align:center">${r.edited || r.custom ? 'Edited recipe' : 'Original recipe'} · <button class="linkbtn" id="verBtn">Switch to the ${state.versions[id].prev.base ? 'original' : 'other'} version</button></p>` : ''}
      <p class="small muted cookline"${isBlend ? ' hidden' : ''}>${cooked.length ? `${hat(cooked[0].by, 15)}Cooked ${cooked.length} time${cooked.length === 1 ? '' : 's'} · last ${esc(shortDate(cooked[0].date))}${cooked[0].by ? ' by ' + esc(cooked[0].by === 'Both' ? 'both of you' : cooked[0].by) : ''}` : 'Not cooked yet — first time!'}</p>
      ${first ? `<p class="memory">${svg('heart')}First made ${first.by === 'Corey' || first.by === 'Faith' ? 'by ' + esc(first.by) : 'together'} · ${esc(longDate(first.date))}</p>` : ''}
      ${lastReact ? `<p class="small muted" style="text-align:center;margin-top:-4px">Last time: ${esc(reactLine(lastReact))}</p>` : ''}
    </div>
  </div>`, 'r/' + id);
  setInk(s.category); runningHead(c.name, r.title); // 2.0 #42, #37

  $$('[data-ssw]').forEach((b) => (b.onclick = () => openSauceSwap(id, b.dataset.ssw)));
  recipeJump();
  $('#remixBtn') && ($('#remixBtn').onclick = () => openRemix(r));
  if ($('#jarBtn')) $('#jarBtn').onclick = () => openJarLabel(r.title, r.keeps, 'spices');
  $('#favBtn').onclick = (e) => { toggleFav(id, e.currentTarget); e.currentTarget.classList.toggle('on', !!state.favourites[id]); };
  $$('.checklist li[data-i]').forEach((li) => (li.onclick = (e) => {
    if (e.target.closest('.outbtn')) { weAreOut(itemAt(r, li.dataset.i), r, f, e.target.closest('.outbtn')); return; }
    if (e.target.closest('.subbtn')) { openSub(itemAt(r, li.dataset.i)); return; }
    if (e.target.closest('.whybtn')) { toggleWhy(li); return; }
    toggleCheck(id, 'i', li.dataset.i, li);
  }));
  $$('.checklist li[data-s]').forEach((li) => (li.onclick = (e) => { if (e.target.closest('.use')) return; toggleCheck(id, 's', li.dataset.s, li); }));
  tickProgress(); $$('#view .checklist').forEach((ul) => ul.addEventListener('click', () => setTimeout(tickProgress, 0)));
  $('#resetBtn').onclick = () => withUndo('Ticks reset', () => { delete state.checks[id]; }, () => $$('.checklist li.done').forEach((li) => li.classList.remove('done')));
  $('#unitBtn').onclick = () => { const order = ['both', 'us', 'metric']; state.settings.units = order[(order.indexOf(state.settings.units || 'both') + 1) % 3]; save(); viewRecipe(id); toast(state.settings.units === 'metric' ? 'Showing grams first' : state.settings.units === 'us' ? 'Showing cups & spoons only' : 'Showing cups with grams'); };
  $('#startBy').onclick = () => openStartBy(r);
  $('#guestBtn').onclick = () => openGuests(r, id);
  $('#loveBtn').onclick = () => openLoveNote(id, r);
  $('#loveShow') && ($('#loveShow').onclick = () => openLoveNote(id, r));
  $('#storyEdit') && ($('#storyEdit').onclick = () => openStory(id, r));
  $('#verBtn') && ($('#verBtn').onclick = () => swapVersion(id));
  const range = $('#sv');
  range.oninput = () => { $('#svVal').textContent = range.value; range.style.setProperty('--p', ((range.value - 1) / 9) * 100 + '%'); };
  range.onchange = () => { const n = +range.value; delete state.guests[id]; if (n === base) delete state.servings[id]; else state.servings[id] = n; save(); viewRecipe(id); };
  $('#missingBtn').onclick = () => openMissing(r, s, f);
  $('#cookBtn').onclick = () => openCook(r, s, f);
  thumbCook();
  $('#cookedBtn').onclick = () => openCooked(r, s, cost);
  $('#shareBtn').onclick = () => openShare(r, s, f, sv);
  $$('#rate button').forEach((b) => (b.onclick = () => { const n = +b.dataset.r; state.ratings[id] = state.ratings[id] === n ? 0 : n; save(); $$('#rate button').forEach((x) => x.classList.toggle('on', +x.dataset.r <= state.ratings[id])); if (state.ratings[id]) heartBurst(b); }));
  let nt; $('#noteTx').oninput = (e) => { clearTimeout(nt); nt = setTimeout(() => {
    const v = e.target.value.trim(); if (v) { state.notes[id] = v; state.noteMeta[id] = { by: state.profile.me || null, at: now() }; } else { delete state.notes[id]; delete state.noteMeta[id]; }
    save(); $('#noteMeta').innerHTML = noteMetaLine(id);
  }, 400); };
  $('#phIn').onchange = (e) => addPhoto(id, e.target.files[0]);
  cmpWire(id); heroParallax();
  $$('[data-gk]').forEach((b) => (b.onclick = () => { const m = ui.gear || (ui.gear = {}); const t = m[id] || (m[id] = {}); const i = b.dataset.gk; t[i] = !t[i]; b.classList.toggle('on', t[i]); b.setAttribute('aria-pressed', String(t[i])); if (t[i]) kSound('spoon'); }));
  $$('[data-pinfix]').forEach((b) => (b.onclick = () => { const x = r.fixIt[+b.dataset.pinfix]; pinTip(id, x.problem + ' — ' + x.fix); }));
  $('#boxBtn') && ($('#boxBtn').onclick = () => { const m = state.familyBox || (state.familyBox = {}); if (m[id]) delete m[id]; else m[id] = now(); save(); viewRecipe(id); toast(m[id] ? 'In the family recipe box ♥' : 'Taken out of the family box'); });
  $('#notePin') && ($('#notePin').onclick = () => state.notes[id] && pinTip(id, state.notes[id]));
  $$('[data-unpin]').forEach((b) => (b.onclick = () => { const l = state.pins[id]; l.splice(+b.dataset.unpin, 1); if (!l.length) delete state.pins[id]; save(); viewRecipe(id); }));
  $('#srBtn') && ($('#srBtn').onclick = () => openSecretRate(id));
  loadAcura().then((D) => { const box = $('#pupBox'); if (D && box && location.hash === '#/r/' + id) box.innerHTML = pupShareHTML(r, D); });
  $$('[data-ph]').forEach((b) => (b.onclick = () => viewPhoto(id, b.dataset.ph)));
  bindRecipeExtras(r, s, id, f, cost); bindQuick($('#view'));
  $('#lpPlan') && ($('#lpPlan').onclick = (e) => { const t = e.currentTarget.dataset.lp; state.plan[isoPlus(1)] = { recipeId: t, by: state.profile.me || null, at: now() }; save(); toast(`${summary(t).title} is planned for tomorrow ♥`); e.currentTarget.textContent = 'Planned for tomorrow ♥'; e.currentTarget.disabled = true; e.currentTarget.classList.replace('gold', 'ghost'); });
  bindLevels(r0, r, s, id, lv, f); bindScratch();
}
function toggleCheck(id, kind, key, li) {
  const ck = state.checks[id] || (state.checks[id] = { i: {}, s: {} });
  if (ck[kind][key]) delete ck[kind][key]; else ck[kind][key] = 1;
  ck.at = now(); save();
  li.classList.toggle('done', !!ck[kind][key]);
}
// 2.0 #102: our latest photo against the book's — book, then a split we can drag, then ours
const CMP_X = ['100%', '50%', '0%'];
function cmpHTML(r, id) {
  const l = state.photos[id] || []; if (!r.image || !l.length) return '';
  const m = (ui.cmp || {})[id] || 0; const last = l[l.length - 1];
  return `<img class="ourph ld" src="${last.data}" alt="Ours, ${esc(shortDate(last.date))}" style="--x:${CMP_X[m]}"><i class="cmpline${m === 1 ? ' on' : ''}" style="--x:${CMP_X[m]}" aria-hidden="true"></i><button class="cmpbtn" id="cmpBtn" aria-label="Compare our photo with the book's">${['Book', 'Book | Ours', 'Ours'][m]}</button>`;
}
function cmpWire(id) {
  const b = $('#cmpBtn'); if (!b) return; const tile = b.parentElement; const op = $('.ourph', tile); const ln = $('.cmpline', tile);
  const set = (x) => { op.style.setProperty('--x', x); ln.style.setProperty('--x', x); };
  b.onclick = () => { const m = ui.cmp || (ui.cmp = {}); m[id] = ((m[id] || 0) + 1) % 3; set(CMP_X[m[id]]); ln.classList.toggle('on', m[id] === 1); b.textContent = ['Book', 'Book | Ours', 'Ours'][m[id]]; };
  tile.onpointerdown = (e) => { if (!ln.classList.contains('on') || e.target === b) return; const r = tile.getBoundingClientRect();
    const mv = (ev) => set(Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100)).toFixed(1) + '%'); mv(e);
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); };
}
// 2.0 #47: the hero photo drifts a touch slower than the page (transform only; off in Calm mode)
function heroParallax() {
  const v = $('#view'); if (v._px) { v.removeEventListener('scroll', v._px); v._px = null; } if (reducedMotion()) return;
  const im = $('.hero .tile img:not(.ourph)', v); if (!im) return; im.classList.add('px'); let raf = 0;
  v._px = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!im.isConnected) { v.removeEventListener('scroll', v._px); v._px = null; return; } const y = Math.min(260, v.scrollTop); im.style.transform = `translate3d(0,${(y * 0.08).toFixed(1)}px,0) scale(1.18)`; }); };
  v.addEventListener('scroll', v._px, { passive: true }); v._px();
}
// 2.0 #104: snap a step in cook mode; next time it shows what it should look like (state.stepPhotos[id][step]; one per step, a retake replaces it)
function stepPhotoHTML(id, i) {
  const ph = ((state.stepPhotos || {})[id] || {})[i];
  const pick = (t) => `<label class="linkbtn stphbtn" id="cStPh">${svg('camera')}<span>${t}</span><input type="file" accept="image/*" capture="environment" hidden></label>`;
  return ph ? `<figure class="stph"><img src="${ph.data}" alt="How this step looked last time"><figcaption><span>How ours looked · ${esc(shortDate(ph.date))}</span>${pick('Retake')}</figcaption></figure>` : pick('Snap this step for next time');
}
// 2.0: shrink (and optionally centre-crop to an aspect) a picked photo; resolves a JPEG data URL
function shrinkPhoto(file, max, aspect, q = 0.72) {
  return new Promise((res, rej) => {
    if (!file) { rej(); return; }
    const rd = new FileReader(); rd.onerror = rej;
    rd.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      let sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (aspect) { if (sw / sh > aspect) { sw = sh * aspect; sx = (im.width - sw) / 2; } else { sh = sw / aspect; sy = (im.height - sh) / 2; } }
      const k = Math.min(1, max / Math.max(sw, sh)); const c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
      c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.src = rd.result; };
    rd.readAsDataURL(file);
  });
}
function addPhoto(id, file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const max = 900; const k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const list = state.photos[id] || (state.photos[id] = []);
      if (list.length >= 12) { toast('12 photos max per recipe — remove one first'); return; }
      list.push({ id: uid(), data: c.toDataURL('image/jpeg', 0.72), date: todayISO() });
      save(); viewRecipe(id); toast('Photo saved ♥'); checkMilestones();
    };
    im.onerror = () => toast("Couldn't read that photo");
    im.src = rd.result;
  };
  rd.readAsDataURL(file);
}
function openShare(r, s, f, sv) {
  openSheet(`<h2>Share recipe</h2><p class="sub">Send ${esc(r.title)} to someone.</p>
    <div class="btnrow" style="margin-top:16px"><button class="btn ghost" id="shTxt">Share as text</button><button class="btn primary" id="shImg">Share as image</button></div>`, (b) => {
    $('#shTxt', b).onclick = () => { closeSheet(); shareRecipe(r, f, sv); };
    $('#shImg', b).onclick = () => { closeSheet(); shareImage(r, s, f, sv); };
  });
}
function loadImg(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
async function shareImage(r, s, f, sv) {
  toast('Making the card…');
  try { await Promise.all([document.fonts.load('700 40px Cinzel'), document.fonts.load('italic 40px "Instrument Serif"'), document.fonts.load('400 30px Outfit')]); } catch (e) {}
  const W = 1080, H = 1920; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const navy = '#222A5C', cream = '#F6F0E4', gold = '#C9A24A', plum = '#4A3A8C', ink = '#2B2433';
  g.fillStyle = cream; g.fillRect(0, 0, W, H);
  g.fillStyle = navy; g.fillRect(0, 0, W, 150);
  g.fillStyle = cream; g.font = '700 54px Cinzel'; g.textAlign = 'center'; g.fillText('OUR KITCHEN', W / 2, 92);
  g.fillStyle = gold; g.font = 'italic 34px "Instrument Serif"'; g.fillText('Corey ♥ Faith', W / 2, 134);
  const photo = r.image ? await loadImg(r.image) : null;
  let y = 190;
  if (photo) { const ph = 560, pw = W - 160; const sc = Math.max(pw / photo.width, ph / photo.height); const sw = pw / sc, sh = ph / sc;
    g.fillStyle = '#3E5A9E'; g.save(); g.translate(W - 110, y + ph - 30); g.rotate(0.15); g.fillRect(0, 0, 50, 50); g.restore();
    g.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 80, y, pw, ph); y += ph + 70; }
  g.textAlign = 'left'; g.fillStyle = ink; g.font = '700 58px Cinzel';
  const wrap = (txt, x, yy, maxW, lh, max = 99) => { const words = txt.split(' '); let line = ''; let n = 0; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); yy += lh; line = w; if (++n >= max) return yy; } else line = t; } if (line) { g.fillText(line, x, yy); yy += lh; } return yy; };
  y = wrap(r.title.toUpperCase(), 80, y, W - 160, 68);
  g.fillStyle = plum; g.font = 'italic 40px "Instrument Serif"'; y = wrap(r.subtitle || '', 80, y + 6, W - 160, 46, 2);
  g.fillStyle = gold; g.font = '600 32px Outfit'; g.fillText(`${s.price}  ·  ${r.prep + r.cook} MIN  ·  ${sv} SERVINGS`, 80, y + 20); y += 80;
  g.fillStyle = navy; g.fillRect(80, y, W - 160, 3); y += 54;
  g.fillStyle = ink; g.font = '400 30px Outfit';
  const items = r.groups.flatMap((gr) => gr.items).map((it) => ingLine({ ...it, note: null, optional: false }, f, false).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') + (it.optional ? ' (optional)' : ''));
  // the run-through: every ingredient wraps (never cut with an ellipsis); the type steps down until the list fits the card
  let fz = 30, wrapped, lh;
  for (; fz >= 18; fz -= 2) { g.font = `400 ${fz}px Outfit`; lh = Math.round(fz * 1.45); wrapped = items.map((t) => pcLines(g, t, W - 200)); if (wrapped.reduce((a, l) => a + l.length, 0) * lh <= H - 220 - y) break; }
  let yy = y; wrapped.forEach((ls) => { g.fillStyle = gold; g.fillRect(80, yy - Math.round(fz * 0.45), 11, 11); g.fillStyle = ink; ls.forEach((l) => { g.fillText(l, 106, yy); yy += lh; }); });
  const listEnd = yy;
  g.fillStyle = plum; g.font = 'italic 34px "Instrument Serif"'; g.fillText(`${r.steps.length} easy steps — full method in Our Kitchen`, 80, Math.min(H - 130, listEnd + 10));
  g.fillStyle = navy; g.fillRect(0, H - 90, W, 90); g.fillStyle = cream; g.font = 'italic 34px "Instrument Serif"'; g.textAlign = 'center'; g.fillText('from Our Kitchen ♥  recipes we love', W / 2, H - 34);
  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  const file = new File([blob], slug(r.title) + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: r.title }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function shareRecipe(r, f, sv) {
  const text = `${r.title}${r.subtitle ? ' — ' + r.subtitle : ''}\n${sv} servings · ${r.prep + r.cook} min\n\nINGREDIENTS\n` +
    r.groups.map((g) => (g.name ? g.name.toUpperCase() + '\n' : '') + g.items.map((it) => '• ' + ingLine(it, f, false).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')).join('\n')).join('\n\n') +
    '\n\nMETHOD\n' + r.steps.map((s, i) => `${i + 1}. ${s.title}. ${s.text}`).join('\n') + '\n\n— from Our Kitchen ♥';
  if (navigator.share) navigator.share({ title: r.title, text }).catch(() => {});
  else navigator.clipboard && navigator.clipboard.writeText(text).then(() => toast('Recipe copied to clipboard'));
}

function openMissing(r, s, f) {
  const seen = {}; const rows = [];
  r.groups.forEach((g) => g.items.forEach((it) => {
    if (!it.pantry) return;
    const k = pantryKey(it.pantry.name);
    const amt = it.qty != null ? { q: Math.round(it.qty * f * 1000) / 1000, u: it.unit || null, from: r.title } : null;
    if (seen[k]) { if (amt) seen[k].amts.push(amt); return; }
    const l = levelOf(k);
    const row = { k, name: it.pantry.name, cat: it.pantry.cat, l, sel: !it.optional && (!l || l === 'low' || l === 'out') && !onList(k), on: onList(k), opt: it.optional, amts: amt ? [amt] : [] };
    seen[k] = row; rows.push(row);
  }));
  const lab = { lots: 'Have lots', have: 'Have it', low: 'Running low', out: 'Out' };
  openSheet(`<h2>Add to grocery list</h2><p class="sub">Only what's missing is ticked — anything marked "Have it" or "Have lots" in the pantry starts unticked. Amounts merge with what's already on the list${state.guests[s.id] ? ` · scaled for ${state.guests[s.id]} people` : ''}.</p>
    <ul class="checklist" style="margin-top:10px">${rows.map((x, i) => `<li data-x="${i}" class="${x.sel ? 'done' : ''}"><span class="box">${CHECK}</span><span>${foodIc(x.name, x.cat)}${esc(x.name)}${x.amts.length ? ` <span class="amt small">${esc(sumAmounts(x.amts))}</span>` : ''} <span class="note small">${x.on ? '· already on list' : x.l ? '· ' + lab[x.l] : '· not tracked'}${x.opt ? ' · optional' : ''}</span></span></li>`).join('')}</ul>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="addSel">Add to grocery list</button></div>`, (b) => {
    $$('li', b).forEach((li) => (li.onclick = () => { const x = rows[li.dataset.x]; x.sel = !x.sel; li.classList.toggle('done', x.sel); }));
    $('#addSel', b).onclick = () => {
      let n = 0; rows.filter((x) => x.sel).forEach((x) => { if (addGrocery(x.name, x.cat, x.k, r.title, x.amts)) n++; });
      save(); closeSheet(); toast(n ? `Added ${n} item${n === 1 ? '' : 's'} to the list` : 'Nothing new to add', n ? 'View' : null, () => go('#/grocery'));
    };
  });
}

function openCooked(r, s, est) {
  const e = Math.round(est);
  openSheet(`<h2>Mark as cooked</h2><p class="sub" id="cSub">${esc(r.title)} goes into this month's dinner total.</p>
    <div class="rcnote" id="rcNote" hidden><b>Counted in your receipts</b><span>You've scanned a grocery receipt this month, so this dinner is logged without adding its cost again.</span>
      <label class="setrow" style="border:0;padding:8px 0 0"><span class="l"><b>Add the cost anyway</b><span>Only if these groceries weren't on a scanned receipt</span></span><span class="switch"><input type="checkbox" id="cAdd"><i></i></span></label></div>
    <div id="costBox"><div class="chips" style="margin-top:14px"><button class="chip on" data-m="est">Use estimate · ${money(e)}</button><button class="chip" data-m="real">Enter receipt amount</button></div>
    <div class="field" id="realF" hidden><label for="realAmt">Actual amount (CAD)</label><input id="realAmt" type="number" inputmode="decimal" step="0.01" min="0" placeholder="${e}"></div></div>
    <div class="field"><label for="cDate">Date</label><input id="cDate" type="date" value="${todayISO()}"></div>
    <label class="plateph" id="plateL"><span class="pf" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="pt"><b>Snap the finished plate</b><small>Centre it in the frame — it goes in Photo memories</small></span><input type="file" id="cPlate" accept="image/*" capture="environment" hidden></label>
    <div class="field"><label>Who cooked?</label><div class="segtext" id="cWho" style="grid-template-columns:repeat(3,1fr)">${['Corey', 'Faith', 'Both'].map((n) => `<button type="button" data-who="${n}" class="${(state.profile.me || 'Both') === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <div class="field"><label>Rate it together <span class="muted small">(optional)</span></label>${heartsPicker({})}</div>
    ${pendingTaste(s.id) ? `<div class="field"><label>Taste test — was it a hit?</label><div class="segtext" id="cTT" style="grid-template-columns:1fr 1fr"><button type="button" data-tt="hit">Hit</button><button type="button" data-tt="miss">Miss</button></div></div>` : ''}
    <details class="reactbox"><summary>Quick reactions <span class="muted small">(optional)</span></summary>${reactPicker({})}</details>
    <label class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Leftovers in the fridge</b><span>Track lunch portions (eat within 4 days)</span></span><input class="numin" id="cLeft" type="number" inputmode="numeric" min="0" max="10" value="${Math.max(0, (state.servings[s.id] || r.servings || 4) - 2)}"></label>
    <label class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Reset the ticks</b><span>Clear ingredient & step checkboxes for next time</span></span><span class="switch"><input type="checkbox" id="cReset" checked><i></i></span></label>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="cSave">Add to ${esc(new Date().toLocaleDateString('en-CA', { month: 'long' }))}</button></div>`, (b) => {
    let mode = 'est'; let who = state.profile.me || 'Both'; const reacts = {};
    bindReact(b, reacts);
    const hearts = {}; bindHearts(b, hearts); let ttRes = null;
    $$('#cTT button', b).forEach((x) => (x.onclick = () => { ttRes = x.dataset.tt; $$('#cTT button', b).forEach((y) => y.classList.toggle('on', y === x)); }));
    let inRc = false;
    const syncRc = () => { inRc = monthHasReceipt(($('#cDate', b).value || todayISO()).slice(0, 7)); $('#rcNote', b).hidden = !inRc; $('#costBox', b).hidden = inRc && !$('#cAdd', b).checked; $('#cSub', b).textContent = inRc && !$('#cAdd', b).checked ? `${r.title} goes into your story and stats.` : `${r.title} goes into this month's dinner total.`; };
    $('#cDate', b).onchange = syncRc; $('#cAdd', b).onchange = syncRc; syncRc();
    $$('#cWho button', b).forEach((x) => (x.onclick = () => { who = x.dataset.who; $$('#cWho button', b).forEach((y) => y.classList.toggle('on', y === x)); }));
    $$('.chip', b).forEach((c) => (c.onclick = () => { mode = c.dataset.m; $$('.chip', b).forEach((x) => x.classList.toggle('on', x === c)); $('#realF', b).hidden = mode !== 'real'; if (mode === 'real') $('#realAmt', b).focus(); }));
    let plate = null; // 2.0 #64: the finished-plate photo, cropped to the frame
    $('#cPlate', b).onchange = (ev) => shrinkPhoto(ev.target.files[0], 900, 4 / 3).then((d) => { plate = d; const pf = $('#plateL .pf', b); pf.style.backgroundImage = `url(${d})`; pf.classList.add('has'); $('#plateL b', b).textContent = 'Plate photo ready ♥'; }).catch(() => toast("Couldn't read that photo"));
    $('#cSave', b).onclick = () => {
      let amount = e; const real = parseFloat($('#realAmt', b).value);
      if (mode === 'real') { if (!(real >= 0)) { toast('Enter the receipt amount'); return; } amount = Math.round(real * 100) / 100; }
      const id = uid(); const date = $('#cDate', b).value || todayISO();
      const firstTime = !cookedEntries(s.id).length;
      const skip = monthHasReceipt(date.slice(0, 7)) && !$('#cAdd', b).checked;
      state.cooked[id] = skip ? { id, recipeId: s.id, title: r.title, date, amount: 0, estimate: false, inReceipts: true, est: e, by: who, at: now() }
        : { id, recipeId: s.id, title: r.title, date, amount, estimate: mode === 'est', by: who, at: now() };
      if (r.lvl) state.cooked[id].level = r.lvl; // update 9: which level was cooked (added field; older entries have none)
      const rx = Object.fromEntries(Object.entries(reacts).filter(([, v]) => v)); if (Object.keys(rx).length) state.cooked[id].reactions = rx;
      const hz = Object.fromEntries(Object.entries(hearts).filter(([, v]) => v)); if (Object.keys(hz).length) state.cooked[id].hearts = hz;
      const pt = pendingTaste(s.id); let note = null;
      if (pt && ttRes) { pt.result = ttRes; pt.resolvedAt = now(); const right = ['Corey', 'Faith'].filter((n) => pt.guesses[n] === ttRes); note = right.length === 2 ? 'Taste test: you both called it ♥' : right.length ? `Taste test: ${right[0]} called it! +1` : 'Taste test: nobody saw that coming 😄'; }
      if ($('#cReset', b).checked) delete state.checks[s.id];
      const lp = parseInt($('#cLeft', b).value, 10); if (lp > 0) { const lid = uid(); state.leftovers[lid] = { id: lid, recipeId: s.id, title: r.title, date, portions: lp }; }
      if (plate) { const list = state.photos[s.id] || (state.photos[s.id] = []); if (list.length < 12) list.push({ id: uid(), data: plate, date, plate: true }); }
      save(); closeSheet();
      if (location.hash === '#/r/' + s.id) viewRecipe(s.id).then(() => { const btn = $('#cookedBtn'); if (btn) heartBurst(btn); });
      const total = monthTotal(date.slice(0, 7));
      toast(skip ? '♥ Logged · counted in your receipts' : `♥ Logged ${money(amount)} · ${monthName(date.slice(0, 7)).split(' ')[0]} is at ${money(total)}`, 'Budget', () => go('#/budget'));
      checkMilestones();
      afterCooked(s.id, firstTime, note);
    };
  });
}
function monthHasReceipt(key) { return Object.values(state.cooked).some((c) => c.receipt && String(c.date || '').startsWith(key)); }
const mealCost = (c) => (c.inReceipts ? Number(c.est || 0) : Number(c.amount || 0)); // stats only; spending uses amount
function monthTotal(key) { return Object.values(state.cooked).filter((c) => c.date.startsWith(key)).reduce((a, c) => a + Number(c.amount || 0), 0); }

// ---------------------------------------------------------------- cook mode
let wakeLock = null; let cookTimer = null;
async function lockScreen() {
  try { if ('wakeLock' in navigator) { wakeLock = await navigator.wakeLock.request('screen'); return true; } } catch (e) {}
  return false;
}
document.addEventListener('visibilitychange', () => { if (!$('#cook').hidden && document.visibilityState === 'visible' && state.settings.awake !== false) lockScreen(); });
// ---------------------------------------------------------------- views: pantry
// 2.4: one empty-state shape everywhere: a drawing, a short title, one helpful line, and (when there is one) the next step
const emptyCard = (art, title, text, cta = '', style = '') => `<div class="empty" data-art="${art}"${style ? ` style="${style}"` : ''}><b class="em-t">${title}</b><span class="em-s">${text}</span>${cta}</div>`;
function viewPantry() {
  setTop({ title: 'PANTRY' });
  const cat = pantryCatalog();
  const items = Object.values(cat);
  const counts = { lots: 0, have: 0, low: 0, out: 0, none: 0 };
  items.forEach((x) => { counts[levelOf(x.key) || 'none']++; });
  const pf = ui.pantryFilter; const pview = state.settings.pantryView === 'list' ? 'list' : 'shelves';
  const shown = items.filter((x) => pf === 'all' || (pf === 'need' ? ['low', 'out'].includes(levelOf(x.key)) : pf === 'unset' ? !levelOf(x.key) : true));
  const needs = items.filter((x) => ['low', 'out'].includes(levelOf(x.key)) && !onList(x.key));
  render(`<div class="wrap">
    <div class="kicker">What we have<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">Pantry</h1>
    <p class="lead hand">Every ingredient in our recipes — no cupboard digging.</p>${shelfNavHTML(true)}
    <div class="pantrylinks"><a class="chip" href="#/freezer">${svg('snow')}Freezer${Object.keys(state.freezer).length ? ' · ' + Object.values(state.freezer).reduce((a, x) => a + x.portions, 0) : ''}</a><button class="chip" id="scanP">${svg('camera')}Scan receipt</button>${(() => { const n = Object.values(state.pantry).filter((p) => { const d = useByDays(p); return d != null && d <= 2; }).length; return n ? `<span class="ub warn">${n} to use soon</span>` : ''; })()}</div>
    ${eatFirstHTML(cat)}
    <div class="seg pvseg" role="group" aria-label="Pantry view"><button data-pv="shelves" aria-pressed="${pview === 'shelves'}" class="${pview === 'shelves' ? 'on' : ''}">${svg('pantry')}Shelves</button><button data-pv="list" aria-pressed="${pview === 'list'}" class="${pview === 'list' ? 'on' : ''}">${svg('checks')}List</button></div>
    <div class="pstock24"><div class="ps-k">Our stock<span>${counts.lots + counts.have} stocked${counts.none ? ` · ${counts.none} not set yet` : ''}</span></div>${stockBar(counts)}<div class="legend4"><div><b>${counts.lots}</b>Have lots</div><div><b>${counts.have}</b>Have it</div><div><b>${counts.low}</b>Running low</div><div><b>${counts.out}</b>Out</div></div></div>
    <div class="chips" style="margin-top:12px">
      <button class="chip ${pf === 'all' ? 'on' : ''}" data-pf="all">All ${items.length}</button>
      <button class="chip ${pf === 'need' ? 'on' : ''}" data-pf="need">Low & out ${counts.low + counts.out}</button>
      <button class="chip ${pf === 'unset' ? 'on' : ''}" data-pf="unset">Not set ${counts.none}</button></div>
    ${needs.length ? `<button class="btn plum block" id="addNeeds" style="margin-top:12px">${svg('cart')}Add ${needs.length} low & out to grocery list</button>` : ''}
    ${pview === 'shelves' ? pantryShelvesHTML(shown) : paGroups(shown).map(([ck, cn, rows]) => {
      return `<div class="pgroup"><div class="gh">${aisleIc({ canned: 'baking', oils: 'sauces', 'hm-fridge': 'sauces', 'hm-cupboard': 'sauces', 'hm-freezer': 'frozen' }[ck] || ck)}${esc(cn)}<span>${rows.length}</span></div>${rows.map((x) => {
        const l = levelOf(x.key);
        const used = x.recipes.length ? x.recipes.length + ' recipe' + (x.recipes.length === 1 ? '' : 's') : 'added by you';
        return `<div class="prow" data-k="${x.key}"><div class="nm"><button class="nmbtn" data-pk="${x.key}">${foodIc(x.name, x.cat)}${esc(x.name)}</button><small>${used}</small>${useByTag(state.pantry[x.key])}${['low', 'out'].includes(l) ? (onList(x.key) ? '<span class="addl onlist">✓ On list</span>' : `<button class="addl" data-add="${x.key}">+ Grocery list</button>`) : ''}</div>
          <div class="seg">${LEVELS.map(([lk, short, long]) => `<button data-l="${lk}" class="${l === lk ? 'on' : ''}" aria-label="${long}">${short}</button>`).join('')}</div></div>`;
      }).join('')}</div>`;
    }).join('') || emptyCard('shelf', pf === 'need' ? 'All stocked up' : pf === 'unset' ? 'Everything is set' : 'Nothing here yet', pf === 'need' ? 'Nothing is low or out. The pantry is stocked ♥' : pf === 'unset' ? 'Every item has a stock level.' : 'Add an item below, or scan a receipt.', pf === 'all' ? '' : '<button class="chip" data-pf="all">Show everything</button>', 'margin-top:14px')}
    <div class="sec"><div class="sec-title">Add a pantry item</div>
      <div class="addrow"><input id="pNew" placeholder="e.g. Paper towel, ketchup…" enterkeyhint="done"><button class="btn primary" id="pAdd" aria-label="Add">${svg('plus')}</button></div></div>
  </div>`);
  $$('.chip[data-pf]').forEach((b) => (b.onclick = () => { ui.pantryFilter = b.dataset.pf; viewPantry(); }));
  $$('[data-pv]').forEach((b) => (b.onclick = () => { state.settings.pantryView = b.dataset.pv; save(); viewPantry(); }));
  $$('.pa-tile[data-pk], .eatfirst [data-pk]').forEach((b) => (b.onclick = () => openPantryItem(cat[b.dataset.pk])));
  bindViewBits(viewPantry);
  $$('.prow').forEach((row) => {
    const x = cat[row.dataset.k];
    $$('.seg button', row).forEach((b) => (b.onclick = () => pantrySetLevel(x, b.dataset.l)));
    $('.nmbtn', row).onclick = () => openPantryItem(x);
  });
  $$('[data-add]').forEach((b) => (b.onclick = () => { const x = cat[b.dataset.add]; addGrocery(x.name, x.cat, x.key, 'Pantry'); save(); viewPantry(); toast(`${x.name} added to the list`); }));
  $('#addNeeds') && ($('#addNeeds').onclick = () => { needs.forEach((x) => addGrocery(x.name, x.cat, x.key, 'Pantry')); save(); viewPantry(); toast(`Added ${needs.length} to the grocery list`, 'View', () => go('#/grocery')); });
  const addP = () => { const v = $('#pNew').value.trim(); if (!v) return; const k = pantryKey(v); state.pantry[k] = { name: v, cat: guessCat(v), level: 'have', at: now() }; save(); viewPantry(); toast(`${v} added to pantry`); };
  $('#pAdd').onclick = addP; $('#pNew').onkeydown = (e) => { if (e.key === 'Enter') addP(); };
  $('#scanP').onclick = openScan;
}

// ---------------------------------------------------------------- views: grocery

// ---------------------------------------------------------------- views: budget
// ---------------------------------------------------------------- update 12.7: date-night fund jar
// Whatever we don't spend of the monthly dinner budget (the top of the range) goes in the jar when each month ends,
// from the month we start the jar. A month only counts with at least 8 dinners logged (the same bar as the budget
// badge), so a month we forgot to log can't fake savings.
const FUND_MIN = 8;
function fundMonths() {
  const f = state.dateFund; if (!f || !f.start) return [];
  const hi = state.settings.budgetMax; const out = []; const cur = monthKey();
  for (let mk = f.start; mk < cur; mk = monthKey(new Date(+mk.slice(0, 4), +mk.slice(5, 7), 1))) {
    const es = Object.values(state.cooked).filter((c) => c.date && c.date.startsWith(mk));
    const spent = es.reduce((a, c) => a + Number(c.amount || 0), 0);
    out.push({ mk, spent, n: es.length, add: es.length >= FUND_MIN ? Math.max(0, Math.round(hi - spent)) : 0 });
    if (out.length > 240) break;
  }
  return out;
}
function fundTotal() { const f = state.dateFund; if (!f) return 0; return Math.max(0, fundMonths().reduce((a, m) => a + m.add, 0) - (f.cashed || []).reduce((a, c) => a + Number(c.amount || 0), 0)); }
function jarSVG(pct) {
  const h = Math.round(56 * Math.max(0, Math.min(1, pct)));
  return `<svg class="fjar" viewBox="0 0 60 80" aria-hidden="true"><defs><clipPath id="fjc"><path d="M12 22h36v46a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z"/></clipPath></defs>
    <rect class="fj-fill" x="10" y="${74 - h}" width="40" height="${h + 2}" clip-path="url(#fjc)"/>${h > 10 ? '<circle class="fj-coin" cx="24" cy="66" r="3.4"/><circle class="fj-coin" cx="35" cy="69" r="3.4"/>' : ''}${h > 26 ? '<circle class="fj-coin" cx="30" cy="57" r="3.4"/>' : ''}
    <path class="fj-glass" d="M12 22h36v46a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z"/><rect class="fj-lid" x="10" y="12" width="40" height="9" rx="2"/><path class="fj-tag" d="M40 30h10v12H40z"/></svg>`;
}
function fundCard(spentNow) {
  const f = state.dateFund; const hi = state.settings.budgetMax;
  if (!f) return `<div class="card fund"><div class="fund-row">${jarSVG(0)}<div><div class="fk">${svg('heart')}DATE-NIGHT JAR</div><p class="hand">What we don't spend of our ${money(hi)} each month goes in the jar for a night out.</p><button class="btn gold sm" id="fundStart">Start our jar</button></div></div></div>`;
  const tot = fundTotal(); const goal = f.goal || 150; const under = Math.max(0, Math.round(hi - spentNow));
  return `<div class="card fund"><div class="fund-row">${jarSVG(tot / goal)}<div><div class="fk">${svg('heart')}DATE-NIGHT JAR</div>
    <div class="famt"><b>${money(tot)}</b> of ${money(goal)}</div>
    <p class="hand">${tot >= goal ? 'Enough for a night out ♥ Pick somewhere lovely.' : `This month we're ${money(under)} under so far — it goes in when the month ends.`}</p>
    ${(() => { const skip = fundMonths().filter((m) => m.n < FUND_MIN); return skip.length ? `<p class="small muted">${esc(skip.map((m) => monthShort(m.mk)).join(', '))} didn't count — under ${FUND_MIN} dinners logged.</p>` : ''; })()}
    <div class="btnrow" style="margin-top:8px">${tot > 0 ? '<button class="btn gold sm" id="fundOut">We went out ♥</button>' : ''}<button class="btn ghost sm" id="fundGoal">Goal</button></div></div></div>
    ${(f.cashed || []).length ? `<p class="small muted" style="margin-top:8px">Nights out from the jar: ${f.cashed.slice(-3).reverse().map((c) => `${esc(shortDate(c.date))} (${money(c.amount)})`).join(' · ')}</p>` : ''}</div>`;
}
function bindFund(redraw) {
  $('#fundStart') && ($('#fundStart').onclick = () => { state.dateFund = { start: monthKey(), goal: 150, at: now(), cashed: [] }; save(); redraw(); toast('Jar started ♥'); });
  $('#fundGoal') && ($('#fundGoal').onclick = () => {
    openSheet(`<h2>Jar goal</h2><p class="sub">How much for a night out?</p><div class="field"><label for="fGoal">Goal ($)</label><input id="fGoal" type="number" inputmode="numeric" min="20" step="10" value="${state.dateFund.goal || 150}"></div>
      <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="fGoalOk">Save</button></div>`, (b) => {
      $('#fGoalOk', b).onclick = () => { const v = Math.round(Number($('#fGoal', b).value)); if (!(v >= 20 && v <= 5000)) { toast('Pick a goal between $20 and $5000'); return; } state.dateFund.goal = v; save(); closeSheet(); redraw(); };
    });
  });
  $('#fundOut') && ($('#fundOut').onclick = () => {
    const tot = fundTotal();
    openSheet(`<h2>A night out ♥</h2><p class="sub">How much came out of the jar? It's ${money(tot)} now.</p><div class="field"><label for="fOut">Amount ($)</label><input id="fOut" type="number" inputmode="decimal" min="1" step="1" value="${tot}"></div>
      <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="fOutOk">Take it out</button></div>`, (b) => {
      $('#fOutOk', b).onclick = () => { const v = Math.round(Number($('#fOut', b).value) * 100) / 100; if (!(v > 0 && v <= tot)) { toast(`Between $1 and ${money(tot)}`); return; } state.dateFund.cashed = (state.dateFund.cashed || []).concat([{ date: todayISO(), amount: v, at: now() }]); save(); closeSheet(); redraw(); toast('Enjoy your night out ♥'); };
    });
  });
}
// ---------------------------------------------------------------- update 12.7: the Christmas tab (framework)
// A seasonal tab, November 1 to December 31 only (update 14.0; it was Nov–Feb), and only once Christmas recipes exist (category slug 'christmas';
// a recipe whose tags.course includes 'dessert' goes under Desserts, everything else under Foods). Until the first
// Christmas batch lands, the tab stays hidden — nothing shows. The chapter joins the book automatically (bookCats).
const XMAS = 'christmas';
const xmasSeason = (d = new Date()) => [10, 11].includes(d.getMonth());
const xmasRecipes = () => (typeof INDEX !== 'undefined' && INDEX && INDEX.recipes ? visibleRecipes().filter((r) => r.category === XMAS) : []);
const xmasOn = () => xmasSeason() && xmasRecipes().length > 0;
// update 13.1: Christmas recipes stay in the book and in search all year, but only Christmas mains join the dinner
// pickers (Tonight's pick, Spin the wheel, Surprise me, More ideas, Mystery meal and Home's nudges), and only Nov–Dec.
// Sides and desserts never pose as tonight's dinner.
const courseOf = (r) => ((r && r.tags) || {}).course || [];
// update 14.0: breakfast and spice blends never pose as tonight's dinner; holiday mains only join in their own season
// (HOLIDAY_WINDOWS) and holiday sides and desserts never do.
const NOT_DINNER = new Set(['breakfast', 'spice-blends']);
// update 14.0: each holiday has its own season (Corey): Valentine's Feb 1–14, Canadian Thanksgiving Sept 25–Oct 14,
// Easter two weeks before Easter Sunday through Easter Monday. In season it takes the Christmas tab's spot in the tab
// bar (the seasons never overlap); out of season its dishes leave the pickers. The holidays aren't a book chapter and
// have no Home tile: a quiet row at the foot of Home opens all of them, and they're in search all year.
const HOLIDAYS = [['thanksgiving', 'Thanksgiving', 'Canadian Thanksgiving, the second Monday of October.'], ['valentines', 'Valentine’s Day', 'A special dinner for two, and something sweet.'], ['easter', 'Easter', 'Spring dinner, brunch bakes and dessert.']];
const easterSunday = (y) => { // anonymous Gregorian computus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
};
const HOLIDAY_WINDOWS = {
  valentines: (y) => [new Date(y, 1, 1), new Date(y, 1, 14)],
  thanksgiving: (y) => [new Date(y, 8, 25), new Date(y, 9, 14)],
  easter: (y) => { const e = easterSunday(y); return [new Date(y, e.getMonth(), e.getDate() - 14), new Date(y, e.getMonth(), e.getDate() + 1)]; },
};
const dayOnly = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const holidayKeyOn = (k, d = new Date()) => { const w = HOLIDAY_WINDOWS[k]; if (!w) return false; const t = dayOnly(d); const [a, b] = w(d.getFullYear()); return t >= a && t <= b; };
const holidaysOn = (d = new Date()) => HOLIDAYS.map(([k]) => k).filter((k) => holidayKeyOn(k, d));
const holidayStart = (k, d = new Date()) => { const t = dayOnly(d); for (const y of [d.getFullYear(), d.getFullYear() + 1]) { const [a, b] = HOLIDAY_WINDOWS[k](y); if (b >= t) return a; } return null; };
const holidayOf = (r) => (((r && r.tags) || {}).holiday || [])[0] || '';
const holidayNow = (r, d = new Date()) => holidayKeyOn(holidayOf(r), d);
const HOLIDAY_CAT = 'holidays';
const holidayRecipes = (k) => (typeof INDEX !== 'undefined' && INDEX && INDEX.recipes ? visibleRecipes().filter((r) => r.category === HOLIDAY_CAT && (!k || holidayOf(r) === k)) : []);
const holidayTabKey = (d = new Date()) => holidaysOn(d).find((k) => holidayRecipes(k).length) || '';
// tab labels stay as short as CHRISTMAS so the seven-tab bar keeps its size
const HOLIDAY_TAB = {
  thanksgiving: { label: 'Harvest', icon: '<path d="M12 6.5c-1.6-1.8-6.5-1.2-7.3 3.7-.7 4.6 2.7 9.3 7.3 9.3s8-4.7 7.3-9.3C18.5 5.3 13.6 4.7 12 6.5z"/><path d="M12 6.5V9.5M12 6.5c0-1.6.8-2.8 2.3-3.3"/><path d="M9 7.2c-1 2.6-1 8.6 1.2 12M15 7.2c1 2.6 1 8.6-1.2 12"/>' },
  valentines: { label: 'Valentine', icon: '<rect x="3.5" y="6" width="17" height="12.5" rx="1.6"/><path d="M3.8 6.6l8.2 6.4 8.2-6.4"/><path d="M12 17s-2.6-1.6-2.6-3.3a1.3 1.3 0 0 1 2.6-.5 1.3 1.3 0 0 1 2.6.5C14.6 15.4 12 17 12 17z"/>' },
  easter: { label: 'Easter', icon: '<path d="M12 3.5c-3.6 0-6.5 5.7-6.5 9.8A6.5 6.5 0 0 0 12 20.5a6.5 6.5 0 0 0 6.5-7.2C18.5 9.2 15.6 3.5 12 3.5z"/><path d="M5.9 11.2l2.4 1.6 2.4-1.6 2.6 1.6 2.4-1.6 2.4 1.4M5.6 15.2l2.7-1.5 2.4 1.5 2.6-1.5 2.4 1.5 2.7-1.5"/>' },
};
const dinnerPool = (list) => list.filter((r) => !NOT_DINNER.has(r.category) && (r.category !== 'holidays' || (holidayNow(r) && courseOf(r).includes('main'))) && (r.category !== XMAS || (xmasSeason() && courseOf(r).includes('main'))));
const catNoun = (c, n) => { const w = (c && c.noun) || 'recipe'; return `${n} ${w}${n === 1 ? '' : 's'}`; };
// update 14.0: one seasonal slot before Acura's tab: Christmas (Nov 1–Dec 31) or the holiday in season. When the
// season ends the slot is removed and the six tabs share the bar evenly (grid columns follow the tab count, so there
// is never a gap). It's set at boot under the splash; a day change while the app is open swaps it, cross-faded.
// 2.0 #94: in July and August the seasonal slot is the Summer kitchen (no-oven dinners) — the home for a barbecue chapter later
const summerOn = (d = new Date()) => [6, 7].includes(d.getMonth()) && summerRecipes().length > 0;
function summerRecipes() { return dinnerPool(visibleRecipes()).filter((r) => { const m = (r.tags || {}).method || []; return (m.includes('stovetop') || m.includes('air-fryer')) && !m.includes('oven-bake') && r.category !== 'comfort-soups' && (r.total || 99) <= 45; }); }
function viewSummer() {
  if (!summerOn()) { go('#/'); return; }
  setTop({ title: 'SUMMER' });
  const rs = summerRecipes().sort((a, b) => a.total - b.total); const quick = rs.filter((r) => r.total <= 30), rest = rs.filter((r) => r.total > 30);
  const sec = (t, list, note) => (list.length ? `<div class="sec"><div class="sec-title">${t}<span class="act">${list.length}</span></div><p class="small muted">${note}</p><div class="hgrid">${list.map(holTile).join('')}</div></div>` : '');
  render(`<div class="wrap summer"><div class="kicker">The summer kitchen<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Summer</h1>
    <p class="lead hand">Dinners that keep the house cool — stovetop or air fryer, no oven.</p>
    ${sec('Quick', quick, 'Thirty minutes or less.')}${sec('A little longer', rest, 'Still no oven.')}
    <p class="small muted" style="margin-top:14px">A barbecue chapter will live here one day. For now, these are our coolest dinners.</p></div>`, 'summer');
}
function seasonTab(d = new Date()) {
  if (summerOn(d) && !holidayTabKey(d)) return { tab: 'summer', href: '#/summer', label: 'Summer', icon: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>' };
  if (xmasSeason(d) && xmasRecipes().length) return { tab: 'christmas', href: '#/christmas', label: 'Christmas', icon: '<path d="M12 3l4 5h-2.5l3.5 4.5h-2.5l4 5H5.5l4-5H7l3.5-4.5H8z"/><path d="M12 17.5V21"/>' };
  const k = holidayTabKey(d); if (!k) return null;
  return { tab: 'holiday', href: '#/holiday', label: HOLIDAY_TAB[k].label, icon: HOLIDAY_TAB[k].icon, key: k };
}
function syncXmasTab(fade) {
  const bar = $('#tabbar'); if (!bar) return;
  const want = seasonTab(); const cur = $('a[data-season]', bar);
  if ((cur && cur.dataset.season) === (want ? want.tab + ':' + (want.key || '') : undefined)) return;
  const apply = () => {
    if (cur) cur.remove();
    if (want) {
      const a = document.createElement('a'); a.href = want.href; a.dataset.tab = want.tab; a.dataset.season = want.tab + ':' + (want.key || ''); a.setAttribute('aria-label', want.label);
      a.innerHTML = `<svg viewBox="0 0 24 24">${want.icon}</svg><span>${want.label}</span>`;
      bar.insertBefore(a, $('a[data-tab="acura"]', bar));
    }
    bar.classList.toggle('n7', !!want);
    const t = tabOf(location.hash || '#/'); $$('#tabbar a').forEach((x) => x.classList.toggle('on', x.dataset.tab === t));
  };
  if (fade && !document.hidden && !reducedMotion()) {
    bar.classList.add('swap'); setTimeout(() => { apply(); requestAnimationFrame(() => bar.classList.remove('swap')); }, 160);
  } else apply();
  if (!want && /^#\/(christmas|holiday|summer)$/.test(location.hash)) go('#/');
}
let seasonDay = new Date().toDateString();
const seasonCheck = () => { const d = new Date().toDateString(); if (d === seasonDay) return; seasonDay = d; syncXmasTab(true); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { const d = new Date().toDateString(); if (d !== seasonDay) { seasonDay = d; syncXmasTab(false); } } });
setInterval(seasonCheck, 60e3);
function daysToChristmas() { const d = new Date(); const y = d.getMonth() === 11 && d.getDate() > 25 ? d.getFullYear() + 1 : d.getFullYear(); return Math.round((new Date(y, 11, 25) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
// 2.4 part 2: the seasonal pages: recipes as a two-across photo grid, an advent row of doors in December on the
// Christmas tab, a countdown on a holiday's own tab, and a row of the year's holidays on the Holidays page
const holTile = (r) => `<a class="htile" href="#/r/${r.id}"><span class="im">${r.image ? img(thumb(r.image), r.title) : placeholderArt(r)}${isNewInBook(r) ? NEW_STAMP : ''}</span><b>${esc(r.title)}</b><small>${esc(r.price || '')} · ${r.total} min</small></a>`;
function adventHTML() {
  const t = new Date().getDate();
  return `<div class="advent" role="img" aria-label="Advent: day ${Math.min(t, 25)} of 25">${Array.from({ length: 25 }, (_, i) => `<i class="${i + 1 < t ? 'past' : i + 1 === t ? 'now' : ''}${i === 24 ? ' xd' : ''}">${i === 24 ? '★' : i + 1}</i>`).join('')}</div>`;
}
function holYearHTML() {
  const L = HOLIDAYS.map(([k, name]) => { const y = new Date().getFullYear(); let d = HOLIDAY_DAY[k](y); if (daysTo(d) < 0) d = HOLIDAY_DAY[k](y + 1); return [k, name, d]; })
    .concat([['christmas', 'Christmas', (() => { const y = new Date().getFullYear(); const d = new Date(y, 11, 25); return daysTo(d) < 0 ? new Date(y + 1, 11, 25) : d; })()]]).sort((a, b) => a[2] - b[2]);
  return `<div class="holyear">${L.map(([k, name, d]) => { const n = daysTo(d); const has = k === 'christmas' ? xmasOn() : holidayRecipes(k).length;
    const inner = `<b>${esc(name)}</b><small>${esc(d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }))}</small><em>${n === 0 ? 'today' : `in ${n} day${n === 1 ? '' : 's'}`}</em>`;
    return k === 'christmas' ? (has ? `<a class="hy" href="#/christmas">${inner}</a>` : `<span class="hy">${inner}</span>`) : `<button class="hy" data-hgo="${esc(name)}">${inner}</button>`; }).join('')}</div>`;
}
function viewChristmas() {
  if (!xmasOn()) { go('#/'); return; }
  setTop({ title: 'CHRISTMAS' });
  const rs = xmasRecipes().sort((a, b) => a.num - b.num);
  const isDessert = (r) => ((r.tags || {}).course || []).includes('dessert');
  const foods = rs.filter((r) => !isDessert(r)), sweets = rs.filter(isDessert);
  const dd = daysToChristmas(); const mo = new Date().getMonth();
  const count = mo === 11 && dd > 0 ? `${dd} sleep${dd === 1 ? '' : 's'} until Christmas` : dd === 0 ? 'Merry Christmas ♥' : mo === 10 ? 'The cozy season starts here' : 'Still cozy season — Christmas favourites, all winter';
  const sec = (t, list, note) => (list.length ? `<div class="sec"><div class="sec-title">${t}<span class="act">${list.length}</span></div><p class="small muted xm-note">${note}</p><div class="hgrid">${list.map(holTile).join('')}</div></div>` : '');
  render(`<div class="wrap xm">
    <div class="xm-band" aria-hidden="true"></div>
    <div class="kicker">${svg('star')}Our Christmas kitchen<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">Christmas</h1>
    <p class="lead hand">${esc(count)}</p>
    ${mo === 11 ? adventHTML() : ''}
    <button class="btn ghost block hm-btn" id="xmMenu">${svg('calendar')}Build our Christmas menu</button>
    ${sec('Foods', foods, 'Mains and sides for the holidays.')}
    ${sec('Desserts', sweets, 'Cookies, treats and something for Santa.')}
  </div>`);
  $('#xmMenu').onclick = () => openHolidayMenu(rs, 'Christmas'); // 2.0 #93
}
// update 14.0: the holiday tab (only in its season), laid out like the Christmas tab: mains, then sides and sweets
function daysTo(d) { const t = new Date(); return Math.round((d - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); }
const HOLIDAY_DAY = { valentines: (y) => new Date(y, 1, 14), easter: (y) => easterSunday(y), thanksgiving: (y) => { const d = new Date(y, 9, 1); d.setDate(1 + ((8 - d.getDay()) % 7) + 7); return d; } };
function viewHoliday() {
  const k = holidayTabKey(); if (!k) { go('#/holidays'); return; }
  const [, name, note] = HOLIDAYS.find((h) => h[0] === k);
  setTop({ title: name.toUpperCase() });
  const rs = holidayRecipes(k).sort((a, b) => a.num - b.num);
  const mains = rs.filter((r) => courseOf(r).includes('main')), rest = rs.filter((r) => !courseOf(r).includes('main'));
  const dd = daysTo(HOLIDAY_DAY[k](new Date().getFullYear()));
  const count = dd > 0 ? `${dd} sleep${dd === 1 ? '' : 's'} until ${name}` : dd === 0 ? `Happy ${name} ♥` : `Still ${name} weekend`;
  const sec = (t, list, n) => (list.length ? `<div class="sec"><div class="sec-title">${t}<span class="act">${list.length}</span></div><p class="small muted xm-note">${n}</p><div class="hgrid">${list.map(holTile).join('')}</div></div>` : '');
  render(`<div class="wrap hol hol-${k}">
    <div class="hol-band" aria-hidden="true"></div>
    <div class="kicker">${svg('star')}Our ${esc(name)} kitchen<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">${esc(name)}</h1>
    <p class="lead hand">${esc(count)}</p>
    ${dd > 0 ? `<div class="holcount"><b>${dd}</b><span>sleep${dd === 1 ? '' : 's'} to go</span></div>` : ''}
    ${sec('The main event', mains, note)}
    ${sec(k === 'valentines' ? 'Something sweet' : 'Sides and sweets', rest, 'Make-ahead friendly, so the day stays easy.')}
  </div>`);
}
// all the holidays, all year: the quiet row at the foot of Home opens this (not a book chapter, no Home tile)
function viewHolidays() {
  setTop({ title: 'HOLIDAYS', back: '#/' });
  const items = holidayRecipes();
  render(`<div class="wrap hols"><div class="kicker">${svg('star')}Holiday recipes<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">Holidays</h1>
    <p class="lead">Each holiday gets its own tab in its season. They're here, and in search, all year.</p>
    ${holYearHTML()}
    ${holidaySections(items)}</div>`);
  $$('[data-hgo]').forEach((b) => (b.onclick = () => { const t = $$('#view .sec').find((g) => (($('.sec-title', g) || {}).firstChild || {}).textContent === b.dataset.hgo); if (t) t.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }));
  $$('[data-hmenu]').forEach((b) => (b.onclick = () => { const k = b.dataset.hmenu; openHolidayMenu(holidayRecipes(k), HOLIDAYS.find((h) => h[0] === k)[1]); })); // 2.0 #93
}
function viewBudget() {
  setTop({ title: 'BUDGET' });
  const key = ui.budgetMonth;
  const { budgetMin: lo, budgetMax: hi, takeoutCost } = state.settings;
  const entries = Object.values(state.cooked).filter((c) => c.date.startsWith(key)).sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = entries.reduce((a, c) => a + Number(c.amount || 0), 0);
  const scale = Math.max(hi * 1.15, total * 1.05);
  const pct = (v) => Math.min(100, (v / scale) * 100);
  const all = Object.values(state.cooked);
  const byRecipe = {}; all.forEach((c) => { byRecipe[c.recipeId] = (byRecipe[c.recipeId] || 0) + 1; });
  const most = Object.entries(byRecipe).sort((a, b) => b[1] - a[1])[0];
  const mostName = most ? (summary(most[0]) || {}).title || all.find((c) => c.recipeId === most[0]).title : '—';
  const avg = all.length ? all.reduce((a, c) => a + mealCost(c), 0) / all.length : 0;
  const saved = all.reduce((a, c) => a + Math.max(0, takeoutCost - mealCost(c)), 0);
  const isNow = key === monthKey();
  const d = new Date(); const daysLeft = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate();
  let msg;
  if (!entries.length) msg = isNow ? `Nothing logged yet this month. Tap “Mark as cooked” on a recipe and it lands here.` : 'No dinners logged this month.';
  else if (total < lo) msg = `${money(lo - total)} left before ${money(lo)}${isNow ? ` with ${daysLeft} day${daysLeft === 1 ? '' : 's'} to go` : ''}. Average so far ${money(total / entries.length)} a dinner.`;
  else if (total <= hi) msg = `Inside your ${money(lo)}–${money(hi)} range. ${money(hi - total)} of wiggle room left.`;
  else msg = `${money(total - hi)} over ${money(hi)}. A couple of $ nights (like Mom's potato soup) will balance it out.`;
  let pace = ''; let wxProj = null; const runs = runningTotals(entries);
  if (isNow && entries.length && d.getDate() >= 3) {
    const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const proj = (total / d.getDate()) * dim; wxProj = proj;
    pace = proj < lo * 0.9 ? `On pace for about ${money(proj)} this month — comfortably under. Room for a $$$ date night.`
      : proj <= hi ? `On pace for about ${money(proj)} this month — right on track.`
      : `On pace for about ${money(proj)} — roughly ${money(proj - hi)} over. A few $ dinners this week will pull it back.`;
  }
  render(`<div class="wrap">
    <div class="kicker">Dinner money<span class="rule"></span></div>
    <p class="lead hand">Good dinners that are kind to our wallet.</p>
    <div class="monthnav"><button id="mPrev" aria-label="Previous month">${svg('chevL')}</button><div class="m">${esc(monthName(key).toUpperCase())}</div><button id="mNext" aria-label="Next month" ${isNow ? 'disabled style="opacity:.3"' : ''}>${svg('chevR')}</button></div>
    <div class="bigtotal bt24">${entries.length ? wxHTML(budgetWeather(total, wxProj, lo, hi)) : ''}<div class="lbl">SPENT ON DINNERS</div>
      <div class="btrow">${budgetRing(total, lo, hi)}<div class="bttxt"><div class="amt">${money(total, total % 1 !== 0)}</div><div class="btof">of ${money(lo)}–${money(hi)}</div>
        <div class="btleft ${total > hi ? 'over' : ''}">${total > hi ? `${money(total - hi)} over` : `${money(hi - total)} to the top`}</div></div></div>
      <p>${esc(msg)}</p>${pace ? `<p class="pace">${esc(pace)}</p>` : ''}</div>
    ${sixMonthsHTML(key)}
    ${whereWentHTML(entries)}
    ${platesHTML(entries, takeoutCost)}
    ${isNow ? fundCard(total) : ''}
    <div class="sec"><div class="sec-title">Cooked this month<button class="act" id="addOther">+ Add</button><button class="act" id="scanB">Scan receipt</button></div>
      ${entries.length ? `${inkGraph(entries, key, lo, hi)}<ul class="cooked ledger">${entries.map((c, i) => `${weekHead(entries, i)}<li><div><div class="t">${esc(c.title)}</div><div class="d">${esc(shortDate(c.date))}${c.receipt ? '<span class="est">grocery receipt</span>' : c.inReceipts ? '<span class="est">counted in receipts</span>' : c.estimate ? '<span class="est">estimate</span>' : '<span class="est">receipt</span>'}${c.by ? ' · ' + esc(c.by === 'Both' ? 'both' : c.by) : ''}</div></div><div class="lr"><button class="a" data-e="${c.id}">${c.inReceipts ? '—' : money(c.amount, true)}</button><span class="run">${money(runs[c.id], runs[c.id] % 1 !== 0)}</span></div></li>`).join('')}</ul>` : emptyCard('plate', 'No dinners logged yet', 'Cook something and it shows up here with what it cost.', '<a class="btn ghost sm" href="#/">Pick a dinner</a>')}
    </div>
    <div class="sec"><div class="sec-title">Us, so far</div>
      <div class="statgrid"><div class="s"><b>${all.length}</b><span>Meals cooked</span></div><div class="s"><b>${entries.length}</b><span>This month</span></div>
        <div class="s"><b>${all.length ? money(avg, true) : '—'}</b><span>Avg per dinner</span></div><div class="s"><b>${money(saved)}</b><span>Saved vs takeout</span></div>
        <div class="s"><b>${all.filter((c) => c.by === 'Corey' || c.by === 'Both').length} · ${all.filter((c) => c.by === 'Faith' || c.by === 'Both').length}</b><span>Corey · Faith cooked</span></div><div class="s"><b>${Object.values(state.picks).filter((p) => p.ok).length}<span style="color:var(--gold-soft)">/${Object.values(state.picks).length}</span></b><span>Tonight's picks 👍</span></div>
        <div class="s wide" style="grid-column:1/-1;background:var(--tile2)"><b>${esc(mostName)}${most ? ` <span style="color:var(--gold-soft)">×${most[1]}</span>` : ''}</b><span>Most made</span></div></div>
      <p class="small muted" style="margin-top:8px">“Saved vs takeout” compares each dinner with a ${money(takeoutCost)} takeout order for two (change it in Settings).</p>
    </div></div>`);
  $('#mPrev').onclick = () => { const [y, m] = key.split('-').map(Number); ui.budgetMonth = monthKey(new Date(y, m - 2, 1)); viewBudget(); };
  $('#mNext').onclick = () => { if (isNow) return; const [y, m] = key.split('-').map(Number); ui.budgetMonth = monthKey(new Date(y, m, 1)); viewBudget(); };
  $$('[data-e]').forEach((b) => (b.onclick = () => editEntry(state.cooked[b.dataset.e])));
  $('#addOther').onclick = () => editEntry(null);
  $('#scanB').onclick = openScan;
  $$('[data-bm]').forEach((b) => (b.onclick = () => { ui.budgetMonth = b.dataset.bm; viewBudget(); }));
  bindFund(viewBudget);
}
// ---------------------------------------------------------------- the 2.0 update: the budget as a ledger (#73, #74, #75, #77)
// #77: the month's spending as weather — sun when we're under, cloud on the line, rain when it's running over
const BWX = {
  sun: ['Sunny', '<circle cx="20" cy="20" r="7"/><path d="M20 5v4M20 31v4M5 20h4M31 20h4M9.4 9.4l2.8 2.8M27.8 27.8l2.8 2.8M9.4 30.6l2.8-2.8M27.8 12.2l2.8-2.8"/>'],
  part: ['Mostly sunny', '<circle cx="15" cy="15" r="6"/><path d="M15 4v3M4 15h3M7.2 7.2l2 2M22.8 7.2l-2 2"/><path d="M14 32h17a6 6 0 0 0 0-12 8 8 0 0 0-15 2 5 5 0 0 0-2 10z"/>'],
  cloud: ['Cloudy', '<path d="M11 30h19a7 7 0 0 0 0-14 9 9 0 0 0-17 2 6 6 0 0 0-2 12z"/>'],
  rain: ['Rainy', '<path d="M11 24h19a7 7 0 0 0 0-14 9 9 0 0 0-17 2 6 6 0 0 0-2 12z"/><path d="M14 29l-2 5M21 29l-2 5M28 29l-2 5"/>'],
};
function budgetWeather(total, proj, lo, hi) { const v = proj != null ? proj : total; return v < lo * 0.9 ? 'sun' : v <= hi ? 'part' : v <= hi * 1.1 ? 'cloud' : 'rain'; }
const wxHTML = (k) => `<span class="bwx wx-${k}" title="${BWX[k][0]}"><svg viewBox="0 0 40 40" aria-hidden="true">${BWX[k][1]}</svg><small>${BWX[k][0]}</small></span>`;
// #74: what the month's dinners cost us against the same nights as takeout, as two plates of coins
function platesHTML(entries, takeout) {
  const n = entries.filter((c) => !c.receipt).length; if (!n) return '';
  const ours = entries.reduce((a, c) => a + mealCost(c), 0); const out = n * takeout; if (out <= 0) return '';
  const coins = (v) => Math.max(1, Math.round((v / Math.max(out, ours)) * 9));
  const plate = (v, cls, lbl) => `<div class="plate2 ${cls}"><div class="coins">${Array.from({ length: coins(v) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><svg class="pl" viewBox="0 0 120 30" aria-hidden="true"><ellipse cx="60" cy="15" rx="56" ry="12"/><ellipse cx="60" cy="15" rx="38" ry="7"/></svg><b>${money(v)}</b><span>${lbl}</span></div>`;
  return `<div class="card plates"><h3>Cooking vs takeout</h3><div class="plrow">${plate(ours, 'ours', `${n} dinner${n === 1 ? '' : 's'} we cooked`)}${plate(out, 'take', 'the same as takeout')}</div><p class="small">${ours < out ? `We kept <b>${money(out - ours)}</b> this month by cooking ♥` : 'About the same as takeout this month.'}</p></div>`;
}
// #73: the month in ink — running total by day against the target band
function inkGraph(entries, key, lo, hi) {
  const [y, m] = key.split('-').map(Number); const dim = new Date(y, m, 0).getDate(); const asc = entries.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!asc.length) return '';
  let run = 0; const pts = [[0, 0]]; asc.forEach((c) => { run += Number(c.amount || 0); pts.push([+c.date.slice(8, 10), run]); });
  const top = Math.max(hi * 1.1, run * 1.05); const X = (d) => (8 + (d / dim) * 284).toFixed(1); const Y = (v) => (70 - (v / top) * 62).toFixed(1);
  return `<svg class="inkg" viewBox="0 0 300 78" role="img" aria-label="Running total this month, ${money(run)}"><rect x="8" y="${Y(hi)}" width="284" height="${(Y(lo) - Y(hi)).toFixed(1)}" class="band"/><text x="290" y="${(+Y(hi) + 7).toFixed(1)}" text-anchor="end">target</text><path class="base" d="M8 70h284"/>
    <polyline points="${pts.map(([d, v]) => X(d) + ',' + Y(v)).join(' ')}"/><circle cx="${X(pts[pts.length - 1][0])}" cy="${Y(run)}" r="3"/></svg>`;
}
// 2.4 part 2: the Budget page redrawn: a ring for the month, six months side by side, where the money went,
// and the ledger split into weeks. All read-only views of state.cooked; nothing saved changes shape.
function budgetRing(total, lo, hi) {
  const scale = Math.max(hi * 1.15, total * 1.02) || 1; const C = 2 * Math.PI * 40; const f = (v) => Math.min(1, Math.max(0, v / scale));
  const pct = hi ? Math.round((total / hi) * 100) : 0;
  return `<svg class="bring" viewBox="0 0 100 100" role="img" aria-label="${pct}% of ${money(hi)}"><circle class="tr" cx="50" cy="50" r="40"/>
    <circle class="bd" cx="50" cy="50" r="40" stroke-dasharray="${(C * (f(hi) - f(lo))).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-C * f(lo)).toFixed(1)}"/>
    <circle class="fl ${total > hi ? 'over' : ''}" cx="50" cy="50" r="40" stroke-dasharray="${(C * f(total)).toFixed(1)} ${C.toFixed(1)}"/>
    <text x="50" y="49" text-anchor="middle">${pct}%</text><text class="s" x="50" y="63" text-anchor="middle">of ${money(hi)}</text></svg>`;
}
function sixMonthsHTML(cur) {
  const d = new Date(); const keys = []; for (let i = 5; i >= 0; i--) keys.push(monthKey(new Date(d.getFullYear(), d.getMonth() - i, 1)));
  const tot = {}; Object.values(state.cooked).forEach((c) => { const k = (c.date || '').slice(0, 7); if (keys.includes(k)) tot[k] = (tot[k] || 0) + Number(c.amount || 0); });
  if (!Object.keys(tot).length) return '';
  const { budgetMax: hi } = state.settings; const top = Math.max(hi, ...Object.values(tot)) || 1;
  const short = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-CA', { month: 'short' }).replace('.', ''); };
  return `<div class="card sixm"><h3>Six months</h3><div class="sxrow">${keys.map((k) => { const v = tot[k] || 0;
    return `<button class="sxm ${k === cur ? 'on' : ''} ${v > hi ? 'over' : ''}" data-bm="${k}" aria-label="${esc(monthName(k))}, ${money(v)}"><span class="sxv">${v ? money(v) : '–'}</span><span class="sxb"><i style="height:${Math.max(v ? 6 : 0, Math.round((v / top) * 100))}%"></i><em style="bottom:${Math.round((hi / top) * 100)}%"></em></span><span class="sxl">${esc(short(k))}</span></button>`; }).join('')}</div><p class="small muted">The line is our ${money(hi)} top. Tap a month to open it.</p></div>`;
}
function whereWentHTML(entries) {
  const g = {}; let t = 0;
  entries.forEach((c) => { const a = Number(c.amount || 0); if (!(a > 0)) return; const r = summary(c.recipeId); const cat = r ? catOf(r.category) : c.receipt ? { name: 'Grocery receipts', colour: '#8A7A5A' } : { name: 'Other dinners', colour: '#6B6F8A' };
    (g[cat.name] = g[cat.name] || { n: cat.name, c: cat.colour, v: 0 }).v += a; t += a; });
  const L = Object.values(g).sort((a, b) => b.v - a.v); if (L.length < 2 || !t) return '';
  return `<div class="card where"><h3>Where it went</h3><div class="wbar">${L.map((x) => `<i style="flex:${x.v.toFixed(2)};background:${esc(x.c)}"></i>`).join('')}</div>
    <ul class="wleg">${L.slice(0, 6).map((x) => `<li><i style="background:${esc(x.c)}"></i><span>${esc(x.n)}</span><b>${money(x.v)}</b></li>`).join('')}</ul></div>`;
}
function weekHead(entries, i) {
  const wk = (iso) => { const [y, m, dd] = iso.split('-').map(Number); const dt = new Date(y, m - 1, dd); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); return dt; };
  const w = wk(entries[i].date); if (i && +wk(entries[i - 1].date) === +w) return '';
  const sum = entries.filter((c) => +wk(c.date) === +w).reduce((a, c) => a + Number(c.amount || 0), 0);
  return `<li class="wkh"><span>Week of ${esc(w.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }))}</span><b>${money(sum, sum % 1 !== 0)}</b></li>`;
}
function runningTotals(entries) { const asc = entries.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0))); const m = {}; let t = 0; asc.forEach((c) => { t += Number(c.amount || 0); m[c.id] = t; }); return m; }
// #75: a tiny line of what we've paid for an item (receipts), newest on the right
function priceSpark(key) {
  const l = (state.priceLog || {})[key] || []; if (l.length < 2) return '';
  const v = l.map((x) => x.price); const lo = Math.min(...v), hi = Math.max(...v); const rg = hi - lo || 1;
  const pts = v.map((p, i) => `${(2 + (i / (v.length - 1)) * 40).toFixed(1)},${(12 - ((p - lo) / rg) * 10).toFixed(1)}`);
  const last = v[v.length - 1]; const word = last <= lo ? 'lowest we\'ve paid' : last >= hi ? 'highest we\'ve paid' : 'in the usual range';
  return `<span class="spark" role="img" aria-label="Price trend, ${money(last, true)}, ${word}"><svg viewBox="0 0 44 14"><polyline points="${pts.join(' ')}"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="1.8"/></svg>${last <= lo ? '<small>low</small>' : ''}</span>`;
}
function editEntry(c) {
  const isNew = !c;
  c = c || { id: uid(), recipeId: 'other', title: '', date: todayISO(), amount: '', estimate: false };
  openSheet(`<h2>${isNew ? 'Add a dinner' : 'Edit amount'}</h2><p class="sub">${isNew ? 'Something not in the book? Log it here.' : esc(c.title)}</p>
    ${isNew ? `<div class="field"><label for="eT">What was it?</label><input id="eT" placeholder="e.g. Pizza night"></div>` : ''}
    <div class="field"><label for="eA">Amount (CAD)</label><input id="eA" type="number" inputmode="decimal" step="0.01" min="0" value="${esc(c.amount)}"></div>
    <div class="field"><label for="eD">Date</label><input id="eD" type="date" value="${esc(c.date)}"></div>
    <div class="foot" style="grid-template-columns:${isNew ? 'auto 1fr' : 'auto auto 1fr'}"><button class="btn" data-close>Cancel</button>${isNew ? '' : '<button class="btn danger" id="eDel">Delete</button>'}<button class="btn primary" id="eSave">Save</button></div>`, (b) => {
    $('#eSave', b).onclick = () => {
      const a = parseFloat($('#eA', b).value); if (!(a >= 0)) { toast('Enter an amount'); return; }
      const t = isNew ? $('#eT', b).value.trim() || 'Other dinner' : c.title;
      state.cooked[c.id] = { ...c, title: t, amount: Math.round(a * 100) / 100, estimate: false, date: $('#eD', b).value || c.date, at: now() };
      if (c.inReceipts && a > 0) delete state.cooked[c.id].inReceipts;
      save(); closeSheet(); viewBudget();
    };
    $('#eDel', b) && ($('#eDel', b).onclick = () => { const bak = state.cooked[c.id]; delete state.cooked[c.id]; save(); closeSheet(); viewBudget(); toast('Entry deleted', 'Undo', () => { state.cooked[bak.id] = bak; save(); viewBudget(); }); });
  });
}

// ---------------------------------------------------------------- views: settings
// 2.4: one jump row for long pages (Settings groups, recipe sections): chips built from the sections on the page,
// so they never drift from it; tapping one glides there (instant in Calm mode)
function pageJump(after, secs, pre, label) {
  if (!after || secs.length < 3) return;
  const title = (g) => (($('.sec-title', g) || {}).firstChild || {}).textContent || '';
  secs.forEach((g, i) => { g.id = 'pz-' + pre + i; g.classList.add('pjt'); });
  after.insertAdjacentHTML('afterend', `<nav class="pjump ${pre}jump" aria-label="${label}">${secs.map((g, i) => `<button class="chip" data-pj="${pre}${i}">${esc(title(g).trim())}</button>`).join('')}</nav>`);
  $$(`[data-pj^="${pre}"]`).forEach((b) => (b.onclick = () => { const z = $('#pz-' + b.dataset.pj); if (z) z.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }));
}
const settingsJump = () => pageJump($('#view .h1'), $$('#view .setgroup').filter((g) => $('.sec-title', g)), 'set', 'Jump to a setting');
const RJ = ['Ingredients', 'Method', 'Fix it', 'Good to know', 'Our notes'];
const recipeJump = () => pageJump($('#view .stats'), $$('#view .sec').filter((g) => { const t = $('.sec-title', g); return t && t.parentNode === g && RJ.includes(((t.firstChild || {}).textContent || '').trim()); }), 'rj', 'Jump to a section');
function viewSettings() {
  setTop({ title: 'SETTINGS', back: '#/' });
  const st = state.settings;
  const hidden = Object.keys(state.hidden).map(summary).filter(Boolean);
  const custom = Object.values(state.custom);
  render(`<div class="wrap">
    <div class="kicker">Make it ours<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">Settings</h1>
    <div class="setgroup"><div class="sec-title">Look &amp; feel</div>
      <div class="segtext" id="themeSeg">${[['light', 'Light', 'cream paper'], ['dark', 'Dark', 'midnight ink'], ['auto', 'Auto', 'match iPhone']].map(([k, l, s]) => `<button data-t="${k}" class="${st.theme === k ? 'on' : ''}">${l}<small>${s}</small></button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Paper</b><span>Seasonal changes with the time of year and the holidays</span></span></div>
      <div class="segtext seg4" id="paperSeg">${[['seasonal', 'Seasonal'], ['classic', 'Classic'], ['linen', 'Linen'], ['parchment', 'Parchment']].map(([k, l]) => `<button data-pp="${k}" class="${(st.paper || 'seasonal') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Font style</b><span>Changes every word in the app: a bold title, a standout accent and an easy body</span></span></div>
      <div class="fontpick" id="fontSeg" role="radiogroup" aria-label="Font style">${FONTS.map(([k, n, f]) => `<button role="radio" aria-checked="${(st.font || 'classic') === k}" data-fnt="${k}" data-font="${k}" class="${(st.font || 'classic') === k ? 'on' : ''}"><b>${n}</b><i>Corey &amp; Faith</i><span>Simmer for 20 minutes, then serve.</span><small>${f}</small></button>`).join('')}</div>
      <label class="setrow"><span class="l"><b>Kitchen textures</b><span>Flour dust, seasoning flecks and a few scorch marks</span></span><span class="switch"><input type="checkbox" id="texT" ${st.textures !== false ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Bigger text</b><span>Easier to read from across the counter</span></span><span class="switch"><input type="checkbox" id="bigT" ${st.bigText ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Calm mode</b><span>No page turns, pops or falling snow</span></span><span class="switch"><input type="checkbox" id="calmT" ${st.calm ? 'checked' : ''}><i></i></span></label>
    </div>
    <div class="setgroup"><div class="sec-title">Seasonal touches</div>
      <label class="setrow"><span class="l"><b>Winter snowflakes</b><span>Gentle snow from November to February</span></span><span class="switch"><input type="checkbox" id="snowT" ${st.snow !== false ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Anniversary hearts</b><span>A few hearts around your anniversary</span></span><span class="switch"><input type="checkbox" id="heartT" ${st.hearts !== false ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Holiday touches</b><span>A pumpkin in October, hearts for Valentine’s week</span></span><span class="switch"><input type="checkbox" id="seaT" ${st.seasonal !== false ? 'checked' : ''}><i></i></span></label>
    </div>
    ${settingsExtrasHTML()}
    <div class="setgroup"><div class="sec-title">Measurements</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Ingredient amounts</b></span></div>
      <div class="segtext" id="unitSeg">${[['both', 'Both', 'cups + grams'], ['us', 'Cups', 'spoons & cups'], ['metric', 'Grams', 'metric first']].map(([k, l, t]) => `<button data-u="${k}" class="${(st.units || 'both') === k ? 'on' : ''}">${l}<small>${t}</small></button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Temperatures</b></span></div>
      <div class="segtext" id="tempSeg">${[['both', 'Both', '°C (°F)'], ['C', '°C', 'Celsius'], ['F', '°F', 'Fahrenheit']].map(([k, l, t]) => `<button data-tp="${k}" class="${(st.temp || 'both') === k ? 'on' : ''}">${l}<small>${t}</small></button>`).join('')}</div>
    </div>
    <div class="setgroup"><div class="sec-title">Shelves &amp; lists</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Grocery list order</b><span>How the list is laid out while we shop</span></span></div>
      <div class="segtext" id="gsortSeg">${[['aisle', 'By aisle'], ['az', 'A to Z'], ['recent', 'Newest']].map(([k, l]) => `<button data-gs="${k}" class="${(st.grocerySort || 'aisle') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Pantry opens as</b></span></div>
      <div class="segtext" data-view="pantry">${[['shelves', 'Shelves'], ['list', 'List']].map(([k, l]) => `<button data-sv="pantry:${k}" class="${(st.pantryView === 'list' ? 'list' : 'shelves') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Spice Rack opens as</b><span>The Home rack of blends and spices</span></span></div>
      <div class="segtext" data-view="spice">${[['rack', 'Rack'], ['list', 'List']].map(([k, l]) => `<button data-sv="spice:${k}" class="${(viewPref('spice', st.spiceView || 'rack')) === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Pantry spice rack opens as</b><span>The one that tracks what is in the cupboard</span></span></div>
      <div class="segtext" data-view="pspice">${[['rack', 'Rack'], ['list', 'List']].map(([k, l]) => `<button data-sv="pspice:${k}" class="${(viewPref('pspice', st.pantrySpiceView || 'rack')) === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Sauce Shelf opens as</b></span></div>
      <div class="segtext" data-view="sauce">${[['door', 'Fridge door'], ['list', 'List']].map(([k, l]) => `<button data-sv="sauce:${k}" class="${(viewPref('sauce', st.sauceView || 'door')) === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <label class="setrow"><span class="l"><b>Low-stock count on Pantry</b><span>A small number on the Pantry tab for what is running low or out</span></span><span class="switch"><input type="checkbox" id="lowT" ${st.lowBadge ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Restock staples</b><span>Marking something “Out” in the Pantry adds it to the grocery list</span></span><span class="switch"><input type="checkbox" id="rsT" ${st.autoRestock !== false ? 'checked' : ''}><i></i></span></label>
    </div>
    <div class="setgroup"><div class="sec-title">Us &amp; this phone</div>
      <div class="setrow"><span class="l"><b>Whose phone is this?</b><span>Used to note who cooked (and for sharing later)</span></span></div>
      <div class="segtext" style="grid-template-columns:1fr 1fr" id="meSeg">${['Corey', 'Faith'].map((n) => `<button data-me="${n}" class="${state.profile.me === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Our handwriting</b><span>For pinned notes and love notes, so we know who wrote what</span></span></div>
      ${['Corey', 'Faith'].map((n) => `<div class="handrow"><span>${n}</span><div class="segtext" style="grid-template-columns:repeat(3,1fr)">${HANDS.map(([k, l]) => `<button data-hand="${n}:${k}" class="hw-${k} ${handOf(n) === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('')}
      <div class="setrow"><span class="l"><b>Our anniversary</b><span>For the ♥ Us page</span></span><input class="numin" id="anniv" aria-label="Our anniversary" type="date" style="width:auto" value="${esc(st.anniversary || '')}"></div>
    </div>
    <div class="setgroup"><div class="sec-title">Budget</div>
      <div class="setrow"><span class="l"><b>Monthly target</b><span>Dinner spending range</span></span><span style="display:flex;gap:6px;align-items:center"><input class="numin" id="bLo" aria-label="Monthly target, low" type="number" inputmode="numeric" value="${st.budgetMin}"> – <input class="numin" id="bHi" aria-label="Monthly target, high" type="number" inputmode="numeric" value="${st.budgetMax}"></span></div>
      <div class="setrow"><span class="l"><b>Takeout for two</b><span>For the “saved vs takeout” stat</span></span><input class="numin" id="tko" aria-label="Takeout for two" type="number" inputmode="numeric" value="${st.takeoutCost}"></div>
      ${Object.keys(state.prices).length ? `<div class="setrow"><span class="l"><b>Prices from receipts</b><span>${Object.keys(state.prices).length} remembered — used for cost estimates</span></span><span class="btnpair"><button class="btn sm ghost" id="seePrices">See</button><button class="btn sm ghost" id="clrPrices">Forget</button></span></div>` : ''}
    </div>
    <div class="setgroup"><div class="sec-title">Recipes</div><div class="setsub">Our own</div>
      ${custom.length ? custom.map((r) => `<div class="setrow"><span class="l"><b>${esc(r.title)}</b><span>${esc(catOf(r.category).name)} ${pad2(r.num)}</span></span><a class="btn sm ghost" href="#/r/${r.id}">Open</a></div>`).join('') : '<p class="small muted">Recipes you add yourself show up here and in the book.</p>'}
      <a class="btn ghost block" href="#/add" style="margin-top:10px">${svg('plus')}Add a recipe</a>
      <div class="setsub">Hidden meals</div>
      ${hidden.length ? hidden.map((r) => `<div class="setrow"><span class="l"><b>${esc(r.title)}</b><span>${esc(recipeLabel(r))}</span></span><button class="btn sm ghost" data-unhide="${r.id}">Unhide</button></div>`).join('') : '<p class="small muted">Nothing hidden. Use “Hide meal” on a recipe to tuck it away.</p>'}
    ${deletedRecipes().length ? `<div class="setsub">Deleted recipes</div>
      ${deletedRecipes().map((r) => `<div class="setrow"><span class="l"><b>${esc(r.title)}</b><span>${esc(recipeLabel(r))}</span></span><button class="btn sm ghost" data-undel="${r.id}">Restore</button></div>`).join('')}
    ` : ''}
    </div>
    <div class="setgroup"><div class="sec-title">Backup &amp; more</div>
      <p class="small muted">Everything is saved on this phone. Export a backup now and then (or to move to a new phone).${st.lastBackup ? ` Last backup: ${esc(new Date(st.lastBackup).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }))}.` : ''} A reminder shows on the home screen once a month.</p>
      <div class="btnrow" style="margin-top:10px"><button class="btn ghost" id="exp">${svg('share')}Export</button><label class="btn ghost" style="cursor:pointer">${svg('reset')}Restore${RESTORE_INPUT}</label></div>
      <div class="setrow" style="margin-top:6px"><span class="l"><b>Safety snapshots</b><span>Automatic copies of the last few days on this phone</span></span><button class="btn sm ghost" id="snapsBtn">View</button></div>
      ${stripInstall() ? '<div class="setrow"><span class="l"><b>Move to the new install</b><span>Fixes the gap at the bottom of this phone</span></span><button class="btn sm ghost" id="stripSet">How</button></div>' : ''}
      <div class="setsub">More</div>
      <div class="setrow"><span class="l"><b>What's new</b><span>The latest update, in one place</span></span><button class="btn sm ghost" id="showWN">Show</button></div>
      <div class="setrow"><span class="l"><b>Show the welcome screen</b></span><button class="btn sm ghost" id="showW">Show</button></div>
      <div class="setrow"><span class="l"><b>Reset everything</b><span>Favourites, pantry, list, budget, ticks — all of it</span></span><button class="btn sm danger" id="resetAll">Reset</button></div>
      <p class="small muted" style="margin-top:14px">Our Kitchen · version ${APP_UPDATE} · Corey ♥ Faith · ${INDEX.recipes.length} recipes · works offline. Shared sync between our phones is planned for later.</p>
      <p class="small muted fitinfo">Screen ${FIT.w || ''}×${FIT.screen || ''} · view ${FIT.view || ''} · safe areas ${Math.round(FIT.sat || 0)}/${Math.round(FIT.sab || 0)} · ${FIT.sa ? 'home-screen app' : 'browser'}${FIT.strip ? ` · bottom strip ${FIT.strip}` : ''}</p>
    </div></div>`);
  $$('#themeSeg button').forEach((b) => (b.onclick = () => { st.theme = b.dataset.t; save(); applyTheme(); viewSettings(); }));
  $('#bigT').onchange = (e) => { st.bigText = e.target.checked; save(); applyTheme(); };
  $$('#fontSeg button').forEach((b) => (b.onclick = () => { st.font = b.dataset.fnt; save(); applyTheme(); $$('#fontSeg button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); }));
  $$('#paperSeg button').forEach((b) => (b.onclick = () => { st.paper = b.dataset.pp; save(); applyPaper(); $$('#paperSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#texT').onchange = (e) => { st.textures = e.target.checked; save(); applyPaper(); };
  $('#calmT').onchange = (e) => { st.calm = e.target.checked; save(); applyPaper(); applySeason(); };
  $('#snowT').onchange = (e) => { st.snow = e.target.checked; save(); applySeason(); };
  $('#heartT').onchange = (e) => { st.hearts = e.target.checked; save(); applySeason(); };
  $('#rsT').onchange = (e) => { st.autoRestock = e.target.checked; save(); };
  $$('#unitSeg button').forEach((b) => (b.onclick = () => { st.units = b.dataset.u; save(); viewSettings(); }));
  $$('#tempSeg button').forEach((b) => (b.onclick = () => { st.temp = b.dataset.tp; save(); viewSettings(); }));
  $('#seePrices') && ($('#seePrices').onclick = openPriceList);
  $('#clrPrices') && ($('#clrPrices').onclick = () => withUndo('Receipt prices forgotten', () => { state.prices = {}; }, viewSettings));
  settingsJump();
  $('#showWN').onclick = openWhatsNew;
  bindSettingsExtras(); bindShelfSettings();
  $$('#meSeg button').forEach((b) => (b.onclick = () => { state.profile.me = b.dataset.me; save(); viewSettings(); }));
  const num = (id, k) => ($(id).onchange = (e) => { const v = parseFloat(e.target.value); if (v > 0) { st[k] = v; save(); toast('Saved'); } });
  $('#anniv').onchange = (e) => { st.anniversary = e.target.value; save(); applySeason(); toast('Saved ♥'); };
  num('#bLo', 'budgetMin'); num('#bHi', 'budgetMax'); num('#tko', 'takeoutCost');
  $$('[data-undel]').forEach((b) => (b.onclick = () => { restoreRecipe(b.dataset.undel); viewSettings(); toast('Back in the book ♥'); }));
  $$('[data-unhide]').forEach((b) => (b.onclick = () => { delete state.hidden[b.dataset.unhide]; save(); viewSettings(); toast('Back in the book'); }));
  $('#exp').onclick = exportBackup;
  $('#snapsBtn') && ($('#snapsBtn').onclick = openSnapshots); $('#stripSet') && ($('#stripSet').onclick = openStripMove);
  bindRestore($('#view'));
  $('#showW').onclick = showWelcome;
  $('#resetAll').onclick = () => confirmSheet('Reset everything?', 'This wipes favourites, pantry levels, the grocery list, the budget log and your own recipes on this phone. Export a backup first if you might want it back.', 'Reset everything', () => {
    const snap = JSON.stringify(state);
    const keepTheme = state.settings.theme; state = DEFAULT_STATE(); state.settings.theme = keepTheme; state.settings.welcomed = true; state.seenWhatsNew = WHATSNEW_ID; save(); applyTheme(); go('#/');
    setTimeout(() => toast('Fresh start', 'Undo', () => { state = JSON.parse(snap); save(); applyTheme(); router(); toast('Everything is back ♥'); }), 300);
  }, true);
}
// Save a file: the iPhone share sheet ("Save to Files") when it can take files, else a normal download. Shares the
// file only (no title/text, which iOS would save as a second file). Resolves false if the share was cancelled.
function downloadFile(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).then(() => true, () => false);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  return Promise.resolve(true);
}
// Backup = the whole saved state (every collection, settings, who-is-this-phone, and all photos, which are stored
// inside it as JPEG data) plus any other "ourkitchen.*" key on this phone, so a fresh install gets back everything.
const BACKUP_KEY_PREFIX = 'ourkitchen.';
function exportBackup() {
  const st = state.settings; const before = { lastBackup: st.lastBackup, backupSnooze: st.backupSnooze };
  st.lastBackup = now(); st.backupSnooze = null; save(); // the file records the backup date it was made on
  const extra = {}; Object.keys(localStorage).forEach((k) => { if (k.startsWith(BACKUP_KEY_PREFIX) && k !== STORE_KEY) extra[k] = localStorage.getItem(k); });
  downloadFile(`our-kitchen-backup-${todayISO()}.json`, JSON.stringify({ app: 'our-kitchen', exportedAt: new Date().toISOString(), state, extra }, null, 1))
    .then((ok) => { if (ok) return; Object.assign(st, before); save(); }); // cancelled: no backup was saved
}
// file input for Restore (Settings and the welcome screen). iOS greys out files whose type it can't map, so the
// accept list is broad; the content is checked when it is read.
const RESTORE_INPUT = '<input type="file" class="restoreIn" accept="application/json,.json,text/plain,application/octet-stream" hidden>';
function bindRestore(root) { $$('.restoreIn', root).forEach((i) => (i.onchange = () => { importBackup(i.files[0]); i.value = ''; })); }
function importBackup(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    let data, st;
    try { data = JSON.parse(rd.result); st = migrate(data.state || data); } catch (e) { st = null; }
    if (!st || typeof st.settings !== 'object') { toast("That file doesn't look like an Our Kitchen backup"); return; }
    confirmSheet('Restore this backup?', `From ${data.exportedAt ? new Date(data.exportedAt).toLocaleString('en-CA') : 'a backup file'}. It replaces what's on this phone now.`, 'Restore', () => restoreState(st, data.extra));
  };
  rd.onerror = () => toast("Couldn't read that file");
  rd.readAsText(file);
}
// update 12.6: rolling safety snapshots. A copy of the saved state goes into this phone's IndexedDB (its own database,
// never localStorage, so it can't fill the space the app needs and isn't part of a backup file) when the app opens and
// then at most every 6 hours while we use it, skipping copies identical to the newest. The last 5 are kept. Restoring
// one asks first and takes a fresh snapshot of what's there now, so nothing is ever lost.
const SNAP_DB = 'ourkitchen-snapshots', SNAP_KEEP = 5, SNAP_EVERY = 6 * 3600e3;
let snapLast = 0;
function snapDb() {
  return new Promise((ok, no) => {
    if (!window.indexedDB) { no(new Error('no idb')); return; }
    const rq = indexedDB.open(SNAP_DB, 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('snaps', { keyPath: 'at' });
    rq.onsuccess = () => ok(rq.result); rq.onerror = () => no(rq.error);
  });
}
async function snapList() {
  try { const db = await snapDb(); return await new Promise((ok) => { const rq = db.transaction('snaps').objectStore('snaps').getAll(); rq.onsuccess = () => ok((rq.result || []).sort((a, b) => b.at - a.at)); rq.onerror = () => ok([]); }); } catch (e) { return []; }
}
function snapHash(t) { let h = 0; for (let i = 0; i < t.length; i += 7) h = (h * 31 + t.charCodeAt(i)) | 0; return t.length + ':' + h; }
async function takeSnapshot(why = 'auto', force = false) {
  try {
    const list = await snapList(); const json = JSON.stringify(state); const hash = snapHash(json);
    snapLast = now();
    if (!force && list[0] && (list[0].hash === hash || now() - list[0].at < SNAP_EVERY)) return false;
    if (list[0] && list[0].hash === hash) return false;
    const db = await snapDb(); const tx = db.transaction('snaps', 'readwrite'); const os = tx.objectStore('snaps');
    os.put({ at: now(), why, hash, size: json.length, dinners: Object.keys(state.cooked || {}).length, json });
    list.slice(SNAP_KEEP - 1).forEach((x) => os.delete(x.at));
    return await new Promise((ok) => { tx.oncomplete = () => ok(true); tx.onerror = () => ok(false); });
  } catch (e) { return false; }
}
function maybeSnapshot() { if (now() - snapLast > SNAP_EVERY) takeSnapshot('auto'); }
async function openSnapshots() {
  const list = await snapList();
  const when = (t) => new Date(t).toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  openSheet(`<h2>Safety snapshots</h2><p class="sub">Automatic copies of everything on this phone, taken when the app opens and every few hours. The last ${SNAP_KEEP} are kept. They stay on this phone — still export a backup now and then.</p>
    <div class="snaps">${list.length ? list.map((x) => `<div class="setrow"><span class="l"><b>${esc(when(x.at))}</b><span>${x.why === 'restore' ? 'Taken before a restore' : 'Automatic'} · ${x.dinners} dinner${x.dinners === 1 ? '' : 's'} logged · ${Math.max(1, Math.round(x.size / 1024))} KB</span></span><button class="btn sm ghost" data-snap="${x.at}">Restore</button></div>`).join('') : '<p class="small muted">No snapshots yet — the first one is taken the next time the app opens.</p>'}</div>
    <div class="foot"><button class="btn" data-close>Close</button></div>`, (b) => {
    $$('[data-snap]', b).forEach((btn) => (btn.onclick = () => {
      const x = list.find((y) => String(y.at) === btn.dataset.snap); if (!x) return;
      confirmSheet('Restore this snapshot?', `From ${when(x.at)}. What's on this phone now is saved as a new snapshot first, so you can come back to it.`, 'Restore', async () => {
        let st = null; try { st = migrate(JSON.parse(x.json)); } catch (e) {}
        if (!st || typeof st.settings !== 'object') { toast("That snapshot couldn't be read"); return; }
        await takeSnapshot('restore', true); restoreState(st);
      });
    }));
  });
}
// update 12.6: Faith's phone still runs the old "strip" install (the app stops one status bar short of the bottom).
// Re-adding the icon fixes it; the data lives with the icon, so the guide walks through Export → re-add → Restore.
const stripInstall = () => !!(FIT && FIT.strip);
function stripMoveCard() {
  if (!stripInstall() || state.settings.stripMoveHide) return '';
  return `<div class="card stripmove"><h3>${svg('star')}A quick fix for this phone</h3><p>This phone has the app's older home-screen install, which stops a little short of the bottom. Moving to a fresh install fixes it — about two minutes, and nothing gets lost.</p>
    <div class="btnrow" style="margin-top:10px"><button class="btn gold sm" id="stripGo">Show me how</button><button class="btn ghost sm" id="stripLater">Not now</button></div></div>`;
}
function openStripMove() {
  openSheet(`<h2>Move to the new install</h2><p class="sub">Your recipes, photos and notes live inside this home-screen icon, so we save them first and bring them back after.</p>
    <ol class="stripsteps">
      <li><b>Export a backup</b><span>Save the file to Files (On My iPhone). <button class="btn sm gold" id="stripExp">${svg('share')}Export now</button></span></li>
      <li><b>Re-add the icon</b><span>Open <b>jolly-rancherz.github.io/our-kitchen</b> in Safari, tap Share → <b>Add to Home Screen</b>, then delete the old icon (Remove App → Delete from Home Screen).</span></li>
      <li><b>Restore</b><span>Open the new icon, tap <b>Restore from backup</b> at the bottom of the welcome screen and pick the file from step 1.</span></li>
    </ol>
    <p class="small muted">Not sure it worked? Settings → Backup shows the date of your last backup, and the new icon fills the whole screen.</p>
    <div class="foot"><button class="btn" data-close>Done</button></div>`, (b) => { $('#stripExp', b).onclick = exportBackup; });
}
// put a backup back exactly as it was saved (written as-is, without a new "updated" time), then show it
function restoreState(st, extra) {
  const snap = JSON.stringify(state);
  try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { toast('Not enough space on this phone to restore'); return; }
  clearTimeout(saveTimer); state = st;
  Object.entries(extra || {}).forEach(([k, v]) => { if (k.startsWith(BACKUP_KEY_PREFIX) && k !== STORE_KEY && typeof v === 'string') { try { localStorage.setItem(k, v); } catch (e) {} } });
  $('#welcome').hidden = true; // restored from the welcome screen: the backup already knows whose phone this is
  applyTheme(); applySeason(); updateBadge(); go('#/'); router();
  toast('Backup restored ♥', 'Undo', () => { state = JSON.parse(snap); save(); applyTheme(); applySeason(); updateBadge(); router(); if (!state.settings.welcomed) showWelcome(); });
}

// ---------------------------------------------------------------- views: add your own recipe
const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const UNITS = { cup: 'cup', cups: 'cup', c: 'cup', tbsp: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp', g: 'g', grams: 'g', kg: 'kg', ml: 'ml', l: 'L', lb: 'lb', lbs: 'lb', clove: 'clove', cloves: 'clove', can: 'can', cans: 'can', slice: 'slice', slices: 'slice' };
function parseQty(s) {
  s = s.trim(); let t = 0;
  for (const part of s.split(/\s+/)) {
    if (FRAC[part]) t += FRAC[part];
    else if (/^\d+\/\d+$/.test(part)) { const [a, b] = part.split('/').map(Number); t += a / b; }
    else if (/^\d+(?:[.,]\d+)?[½¼¾⅓⅔⅛]?$/.test(part)) { const m = part.match(/^(\d+(?:[.,]\d+)?)([½¼¾⅓⅔⅛]?)$/); t += parseFloat(m[1].replace(',', '.')) + (FRAC[m[2]] || 0); }
    else return null;
  }
  return t;
}
function parseIngredients(text) {
  const groups = []; let cur = { name: '', items: [] };
  text.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
    if (/^#+\s*|:$/.test(line) && !/^\d/.test(line)) { if (cur.items.length || cur.name) groups.push(cur); cur = { name: line.replace(/^#+\s*|:$/g, ''), items: [] }; return; }
    const m = line.replace(/^[-•*]\s*/, '').match(/^((?:\d+(?:[.,]\d+)?[½¼¾⅓⅔⅛]?|\d+\/\d+|[½¼¾⅓⅔⅛])(?:\s+(?:\d+\/\d+|[½¼¾⅓⅔⅛]))?)\s*([a-zA-Z]+\.?)?\s+(.*)$/);
    let it;
    if (m) {
      const q = parseQty(m[1]); const u = m[2] && UNITS[m[2].toLowerCase().replace('.', '')];
      const name = u ? m[3] : ((m[2] || '') + ' ' + m[3]).trim();
      const [n, ...note] = name.split(',');
      it = { qty: q, unit: u || null, name: n.trim(), ...(note.length ? { note: note.join(',').trim() } : {}) };
    } else { const [n, ...note] = line.replace(/^[-•*]\s*/, '').split(','); it = { qty: null, unit: null, name: n.trim(), ...(note.length ? { note: note.join(',').trim() } : {}) }; }
    const pt = pantryFor(it.name); if (pt) it.pantry = pt;
    cur.items.push(it);
  });
  if (cur.items.length) groups.push(cur);
  return groups;
}
function parseSteps(text) {
  return text.split('\n').map((l) => l.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean).map((l) => {
    const m = l.match(/^([^.:]{3,40})[:.]\s+(.*)$/);
    return m ? { title: m[1], text: m[2] } : { title: l.split(' ').slice(0, 3).join(' '), text: l };
  });
}
// an ingredient's pantry entry: the matching pantry item if there is one (so a renamed or new ingredient still ticks
// against what we have), else a new one named after it. Water needs none.
function pantryFor(name) {
  if (!name || /^water$/i.test(name)) return null;
  const pn = name.replace(/^(minced|chopped|diced|sliced|fresh|large|small|medium)\s+/i, '').trim();
  const cat = pantryCatalog();
  const hit = cat[pantryKey(pn)] || cat[pantryKey(pn + 's')] || cat[pantryKey(pn.replace(/e?s$/i, ''))];
  return hit ? { name: hit.name, cat: hit.cat } : { name: pn.charAt(0).toUpperCase() + pn.slice(1), cat: guessCat(pn) };
}
const tagChips = (tags) => FILTERS.filter((g) => !['price', 'time'].includes(g.key)).map((g) => `<div class="field"><label>${g.label}</label><div class="chips">${g.opts.map((o) => `<button type="button" class="chip ${(tags[g.key] || []).includes(o[0]) ? 'on' : ''}" data-k="${g.key}" data-v="${o[0]}">${esc(o[1])}</button>`).join('')}</div></div>`).join('');
function bindTagChips(t) { $$('.chip[data-k]').forEach((c) => (c.onclick = () => { const s = t[c.dataset.k] || (t[c.dataset.k] = []); const i = s.indexOf(c.dataset.v); i >= 0 ? s.splice(i, 1) : s.push(c.dataset.v); c.classList.toggle('on'); })); }
function bindDislikeCheck(sels) {
  const check = () => { const hits = bannedIn(sels().join(' ')); $('#dislike').innerHTML = hits.length ? `<div class="warn"><b>Heads up:</b> this has ${hits.join(' & ')} — that's on the no-thanks list (mushrooms, mustard, olives). Leave it out or swap it?</div>` : ''; return hits; };
  $('#view .wrap').oninput = check; return check; // on the form itself, so it goes when the page does
}
// add a recipe of our own (#/add). Editing any recipe is viewEditRecipe (#/add/<id>).
// 2.4 part 3: Add and Edit recipe are five numbered cards (basics, time & cost, ingredients, steps, tags & tips) with
// a live line that sums up the time and cost per serving; Add also shows how the new card will look in the book
function addPreview() {
  return `<div class="addpv24" aria-hidden="true"><span class="ap-k">How it'll look in the book</span><div class="ap-card"><div class="ap-ph">${svg('pot')}</div><div><b id="apT">Our new recipe</b><small id="apS">A short description</small><em id="apM">45 min · 4 servings</em></div></div></div>`;
}
function bindAddLive() {
  const v = (x) => ($(x) ? $(x).value : ''); const upd = () => {
    const tot = (+v('#aP') || 0) + (+v('#aK') || 0); const sv = +v('#aV') || 0; const m = parseFloat(v('#aM')) || 0;
    const line = `${tot ? `Ready in ${tot} min` : 'Add the times'}${sv ? ` · ${sv} serving${sv === 1 ? '' : 's'}` : ''}${m && sv ? ` · about ${money(m / sv)} each` : ''}`;
    if ($('#aSum')) $('#aSum').textContent = line;
    if ($('#apT')) { $('#apT').textContent = v('#aT').trim() || 'Our new recipe'; $('#apS').textContent = v('#aS').trim() || 'A short description'; $('#apM').textContent = `${tot || 0} min · ${sv || 0} servings`; }
  };
  ['#aT', '#aS', '#aP', '#aK', '#aV', '#aM'].forEach((x) => $(x) && $(x).addEventListener('input', upd)); upd();
}
async function viewAdd(editId) {
  if (editId) return viewEditRecipe(editId);
  setTop({ title: 'ADD A RECIPE', back: '#/' });
  render(`<div class="wrap"><div class="kicker">Our own<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Add a recipe</h1>
    <p class="lead hand">It goes into the book with the next number in its category.</p>
    <div id="dislike"></div>
    ${addPreview()}
    <div class="fcard24"><div class="fc-h"><span>1</span>The basics</div><div class="field"><label for="aT">Name</label><input id="aT" placeholder="e.g. Garlic Butter Steak Bites"></div>
    <div class="field"><label for="aS">Short description</label><input id="aS" placeholder="with cheesy mashed potatoes"></div>
    <div class="field"><label for="aC">Category</label><select id="aC">${INDEX.categories.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join('')}</select></div></div>
    <div class="fcard24"><div class="fc-h"><span>2</span>Time &amp; cost</div><div class="grid3"><div class="field"><label for="aP">Prep min</label><input id="aP" type="number" inputmode="numeric" value="15"></div><div class="field"><label for="aK">Cook min</label><input id="aK" type="number" inputmode="numeric" value="30"></div><div class="field"><label for="aV">Servings</label><input id="aV" type="number" inputmode="numeric" value="4"></div></div>
    <div class="field"><label for="aM">Estimated total cost ($)</label><input id="aM" type="number" inputmode="decimal" placeholder="e.g. 22"></div><p class="fc-sum" id="aSum" aria-live="polite"></p></div>
    <div class="fcard24"><div class="fc-h"><span>3</span>Ingredients</div><div class="field"><label for="aI">Ingredients — one per line</label><textarea id="aI" placeholder="Sauce:\n2 tbsp butter\n4 cloves garlic, minced\n1 cup cream"></textarea></div><p class="small muted">A line ending in a colon starts a group, like “Sauce:”.</p></div>
    <div class="fcard24"><div class="fc-h"><span>4</span>Steps</div><div class="field"><label for="aSt">Steps — one per line</label><textarea id="aSt" placeholder="Sear the steak: Pat dry, season, and…"></textarea></div></div>
    <div class="fcard24"><div class="fc-h"><span>5</span>Tags &amp; tips</div>${tagChips({})}
    <div class="field"><label for="aL">Tips / leftovers (optional)</label><input id="aL"></div></div>
    <div class="btnrow" style="margin-top:16px"><a class="btn" href="#/">Cancel</a><button class="btn primary" id="aSave">Save recipe</button></div>
  </div>`);
  const t = {}; bindTagChips(t); bindAddLive();
  const check = bindDislikeCheck(() => ['#aT', '#aS', '#aI', '#aSt', '#aL'].map((x) => $(x).value));
  $('#aSave').onclick = () => {
    const title = $('#aT').value.trim(); if (!title) { toast('Give it a name'); return; }
    const groups = parseIngredients($('#aI').value); const steps = parseSteps($('#aSt').value);
    if (!groups.length || !steps.length) { toast('Add at least one ingredient and one step'); return; }
    const doSave = () => {
      const category = $('#aC').value;
      const num = Math.max(0, ...allRecipes().filter((r) => r.category === category).map((r) => r.num)) + 1;
      const id = `own-${category}-${pad2(num)}-${uid().slice(0, 4)}`;
      state.custom[id] = { id, custom: true, category, num, title, subtitle: $('#aS').value.trim(), image: null,
        servings: +$('#aV').value || 4, servingsNote: (+$('#aV').value || 4) + ' servings', prep: +$('#aP').value || 0, cook: +$('#aK').value || 0,
        cost: { total: parseFloat($('#aM').value) || 0, breakdown: [] }, tags: t, badges: [], groups, steps,
        leftovers: $('#aL').value.trim() || null, at: now() };
      save(); go('#/r/' + id); toast('Saved to the book ♥');
    };
    const hits = check();
    if (hits.length) confirmSheet(`It has ${hits.join(' & ')}`, 'That one is on the no-thanks list. Save it anyway?', 'Save anyway', doSave); else doSave();
  };
}

// ---------------------------------------------------------------- update 9.3: edit recipe (#/add/<id>)
// One row per ingredient (amount, unit, name) and per step, with add and remove. A built-in recipe's edit is stored as
// an override in state.edits (the recipe file never changes) and can be reset to the original; our own recipes are
// edited in place. Each ingredient row remembers the item it came from, so its ref (ticks, why notes, step links,
// Basic / Fancy drops and swaps), pantry match and extras survive; a renamed or new one is matched to the pantry again.
const qtyIn = (q) => { if (q == null || q === '') return ''; if (Number.isInteger(q)) return String(q); const fr = fraction(q); return Math.abs(parseQty(fr) - q) < 0.02 ? fr : String(Math.round(q * 100) / 100); };
const UNIT_OPTS = [...new Set(Object.values(UNITS).concat(['head', 'bunch', 'package', 'jar', 'strip', 'pinch']))];
function ingRow(it, key) {
  return `<div class="erow" data-key="${key}"><input class="eq" value="${esc(qtyIn(it.qty))}" inputmode="decimal" placeholder="1" aria-label="Amount"><input class="eu" value="${esc(it.unit || '')}" list="unitList" placeholder="unit" aria-label="Unit" autocapitalize="off"><input class="en" value="${esc(it.name + (it.note ? ', ' + it.note : ''))}" placeholder="Ingredient, note" aria-label="Ingredient"><button type="button" class="ex" aria-label="Remove">${svg('close')}</button></div>`;
}
function stepRow(st, key) {
  return `<div class="srow" data-key="${key}"><div class="shead"><b class="sn"></b><input class="st" value="${esc(st.title || '')}" placeholder="Step name" aria-label="Step name"><button type="button" class="ex" aria-label="Remove step">${svg('close')}</button></div><textarea class="sx" rows="3" placeholder="What to do" aria-label="Step">${esc(st.text || '')}</textarea></div>`;
}
function ingBlock(g, gi, keyOf, lv) {
  return `<div class="egroup" ${lv ? `data-lv="${lv}"` : ''}><input class="egn" value="${esc(g.name || g.group || '')}" placeholder="${lv ? LEVEL_NAME[lv] + ' extras' : 'Group (optional)'}" aria-label="Group name">
    ${g.items.map((it, ii) => ingRow(it, keyOf(it, gi, ii))).join('')}<button type="button" class="linkbtn eadd">${svg('plus')}Add ingredient</button></div>`;
}
async function viewEditRecipe(id) {
  const own = state.custom[id];
  const base = own ? null : INDEX.recipes.find((x) => x.id === id) && (await getBaseRecipe(id));
  const r = own || (base && (await getRecipe(id)));
  if (location.hash !== '#/add/' + id) return;
  if (!r) { render('<div class="wrap"><div class="empty">That recipe could not be found.</div></div>'); setTop({ back: '#/' }); return; }
  setTop({ title: 'EDIT RECIPE', back: '#/r/' + id });
  // where each row came from: a key into ORIG -> { it, ref } (refs only for built-ins). Edits saved before update 9.3
  // have no refs, so their items are matched back to the recipe file by name.
  const ORIG = {}; let nk = 0;
  const baseRefByName = {}; if (base) base.groups.forEach((g, gi) => g.items.forEach((it, ii) => { baseRefByName[it.name.toLowerCase()] = gi + '-' + ii; }));
  const keyOf = (it, gi, ii, lv) => { const k = 'k' + nk++; ORIG[k] = { it, ref: base && !lv ? it.ref || (r.edited && !r.refs ? baseRefByName[it.name.toLowerCase()] : gi + '-' + ii) || null : null }; return k; };
  const SORIG = {}; const skeyOf = (st, i) => { const k = 's' + nk++; SORIG[k] = { st, sref: base ? (st.sref != null ? st.sref : r.edited && !r.refs ? (base.steps[i] && base.steps[i].title === st.title ? i : null) : i) : null }; return k; };
  const lvs = base && base.levels ? ['basic', 'fancy'].filter((k) => r.levels[k]) : [];
  const tags = JSON.parse(JSON.stringify(r.tags || {}));
  render(`<div class="wrap editr"><div class="kicker">${own ? 'Our own' : esc(recipeLabel(summary(id) || r))}<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Edit recipe</h1>
    <p class="lead hand">${own ? 'The version before this edit is kept — switch back any time from the recipe page.' : 'Saved on this phone as your version of the recipe. The original stays in the book, so you can reset to it any time.'}</p>
    <div id="dislike"></div>
    <div class="fcard24"><div class="fc-h"><span>1</span>The basics</div><div class="field"><label for="aT">Name</label><input id="aT" value="${esc(r.title)}"></div>
    <div class="field"><label for="aS">Short description</label><input id="aS" value="${esc(r.subtitle || '')}"></div>
    ${own ? `<div class="field"><label for="aC">Category</label><select id="aC">${INDEX.categories.map((c) => `<option value="${c.slug}" ${r.category === c.slug ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>` : ''}</div>
    <div class="fcard24"><div class="fc-h"><span>2</span>Time &amp; cost</div><div class="grid3"><div class="field"><label for="aP">Prep min</label><input id="aP" type="number" inputmode="numeric" value="${r.prep}"></div><div class="field"><label for="aK">Cook min</label><input id="aK" type="number" inputmode="numeric" value="${r.cook}"></div><div class="field"><label for="aV">Servings</label><input id="aV" type="number" inputmode="numeric" value="${r.servings}"></div></div>
    <div class="field"><label for="aM">Estimated total cost ($)</label><input id="aM" type="number" inputmode="decimal" value="${r.cost.total || ''}"></div><p class="fc-sum" id="aSum" aria-live="polite"></p></div>
    <div class="fcard24"><div class="fc-h"><span>3</span>Ingredients</div><div id="eIng">${r.groups.map((g, gi) => ingBlock(g, gi, keyOf)).join('')}</div>
      <button type="button" class="linkbtn" id="eGroup">${svg('plus')}Add a group</button></div>
    ${lvs.map((lv) => `<div class="sec"><div class="sec-title">${LEVEL_NAME[lv]} extras</div><p class="small muted">${esc(r.levels[lv].note)}</p><div class="elv" data-lv="${lv}">${(r.levels[lv].add || []).map((g, gi) => ingBlock(g, gi, (it, a, b) => keyOf(it, a, b, lv), lv)).join('') || ingBlock({ group: LEVEL_NAME[lv] + ' extras', items: [] }, 0, keyOf, lv)}</div></div>`).join('')}
    <div class="fcard24"><div class="fc-h"><span>4</span>Steps</div><div id="eSteps">${r.steps.map((st, i) => stepRow(st, skeyOf(st, i))).join('')}</div>
      <button type="button" class="linkbtn" id="eStep">${svg('plus')}Add a step</button></div>
    <div class="fcard24"><div class="fc-h"><span>5</span>Tags &amp; tips</div>${tagChips(tags)}
    <div class="field"><label for="aL">Tips / leftovers (optional)</label><input id="aL" value="${esc(r.leftovers || '')}"></div></div>
    <datalist id="unitList">${UNIT_OPTS.map((u) => `<option value="${u}">`).join('')}</datalist>
    <div class="btnrow" style="margin-top:16px"><a class="btn" href="#/r/${id}">Cancel</a><button class="btn primary" id="aSave">Save changes</button></div>
    ${!own && state.edits[id] ? '<p class="eReset"><button class="linkbtn" id="eReset">Reset to original</button></p>' : ''}
  </div>`);
  const t = tags; bindTagChips(t); bindAddLive();
  const check = bindDislikeCheck(() => [...$$('#view input:not([type=number]), #view textarea')].map((x) => x.value));
  const number = () => $$('#eSteps .srow .sn').forEach((b, i) => (b.textContent = i + 1));
  number();
  $('#view .editr').onclick = (e) => {
    const x = e.target.closest('.ex');
    if (x) { const row = x.closest('.erow, .srow'); row.remove(); number(); return; }
    const add = e.target.closest('.eadd');
    if (add) { const k = 'k' + nk++; add.insertAdjacentHTML('beforebegin', ingRow({ qty: null, unit: null, name: '' }, k)); add.previousElementSibling.querySelector('.en').focus(); }
  };
  $('#eGroup').onclick = () => { $('#eIng').insertAdjacentHTML('beforeend', ingBlock({ name: '', items: [{ qty: null, unit: null, name: '' }] }, 0, () => 'k' + nk++)); $('#eIng .egroup:last-child .egn').focus(); };
  $('#eStep').onclick = () => { $('#eSteps').insertAdjacentHTML('beforeend', stepRow({}, 's' + nk++)); number(); $('#eSteps .srow:last-child .st').focus(); };
  $('#eReset') && ($('#eReset').onclick = () => confirmSheet('Reset to original?', 'Your changes to this recipe go away and it reads as written again. Ticks, notes, photos and history stay.', 'Reset to original', () => {
    const prev = state.edits[id]; state.versions[id] = { prev, at: now() }; delete state.edits[id]; save(); go('#/r/' + id);
    toast('Back to the original', 'Undo', () => { state.edits[id] = prev; save(); router(); });
  }, true));
  // one ingredient row -> an item: the original item with the new amount, unit and name laid over it
  const readItem = (row, withRef) => {
    const raw = $('.en', row).value.trim(); if (!raw) return null;
    const [n, ...note] = raw.split(','); const name = n.trim(); const noteTxt = note.join(',').trim();
    const qs = $('.eq', row).value.trim(); const q = qs ? parseQty(qs) : null;
    const us = $('.eu', row).value.trim(); const unit = us ? UNITS[us.toLowerCase().replace('.', '')] || us : null;
    const o = ORIG[row.dataset.key] || {}; const it = o.it ? { ...o.it } : {};
    delete it.ref; delete it.why; delete it.added; delete it.lvl;
    Object.assign(it, { qty: q, unit, name }); if (noteTxt) it.note = noteTxt; else delete it.note;
    if (!o.it || o.it.name.toLowerCase() !== name.toLowerCase()) { const pt = pantryFor(name); if (pt) it.pantry = pt; else delete it.pantry; }
    if (withRef) it.ref = o.ref || 'n' + uid().slice(0, 6);
    return it;
  };
  const readGroups = (box, withRef) => $$('.egroup', box).map((g) => ({ name: $('.egn', g).value.trim(), items: $$('.erow', g).map((row) => readItem(row, withRef)).filter(Boolean) })).filter((g) => g.items.length);
  $('#aSave').onclick = () => {
    const title = $('#aT').value.trim(); if (!title) { toast('Give it a name'); return; }
    const bad = $$('.erow').find((row) => $('.en', row).value.trim() && $('.eq', row).value.trim() && parseQty($('.eq', row).value) == null);
    if (bad) { toast('Amounts are numbers like 2, 1½ or 0.5'); $('.eq', bad).focus(); return; }
    const groups = readGroups($('#eIng'), !own);
    const refs = new Set(); groups.forEach((g) => g.items.forEach((it) => refs.add(it.ref)));
    const steps = $$('#eSteps .srow').map((row) => {
      const text = $('.sx', row).value.trim(); const ttl = $('.st', row).value.trim(); if (!text && !ttl) return null;
      const o = SORIG[row.dataset.key] || {}; const st = o.st ? { ...o.st } : {};
      delete st.lvNote; delete st.added;
      Object.assign(st, { title: ttl || text.split(' ').slice(0, 3).join(' '), text });
      if (!own) { if (o.sref != null) st.sref = o.sref; else delete st.sref; if (st.uses) st.uses = st.uses.filter((u) => refs.has(String(u).split('=')[0])); }
      return st;
    }).filter(Boolean);
    if (!groups.length || !steps.length) { toast('Keep at least one ingredient and one step'); return; }
    const sv = +$('#aV').value || r.servings || 4; const total = parseFloat($('#aM').value) || 0;
    const common = { title, subtitle: $('#aS').value.trim(), servings: sv, prep: +$('#aP').value || 0, cook: +$('#aK').value || 0, tags: t, groups, steps, leftovers: $('#aL').value.trim() || null, at: now() };
    const doSave = () => {
      if (own) {
        state.versions[id] = { prev: JSON.parse(JSON.stringify(own)), at: now() };
        const category = $('#aC').value;
        if (category === own.category) state.custom[id] = { ...own, ...common, servingsNote: sv + ' servings', cost: { total, breakdown: own.cost.breakdown || [] } };
        else {
          const num = Math.max(0, ...allRecipes().filter((x) => x.category === category).map((x) => x.num)) + 1; const nid = `own-${category}-${pad2(num)}-${uid().slice(0, 4)}`;
          delete state.custom[id]; state.custom[nid] = { ...own, ...common, id: nid, category, num, servingsNote: sv + ' servings', cost: { total, breakdown: own.cost.breakdown || [] } };
          save(); go('#/r/' + nid); toast('Recipe updated ♥'); return;
        }
        save(); go('#/r/' + id); toast('Recipe updated ♥ — the old version is kept'); return;
      }
      const e = { ...common, refs: 1, servingsNote: sv === base.servings ? base.servingsNote : sv + ' servings',
        cost: { total: total || base.cost.total, breakdown: (total || base.cost.total) === base.cost.total ? base.cost.breakdown : [] } };
      const lvAdd = {};
      lvs.forEach((lv) => { const add = readGroups($(`.elv[data-lv="${lv}"]`), false).map((g) => ({ group: g.name || LEVEL_NAME[lv] + ' extras', items: g.items })); if (JSON.stringify(add) !== JSON.stringify(base.levels[lv].add || [])) lvAdd[lv] = add; });
      if (Object.keys(lvAdd).length) e.lvAdd = lvAdd;
      state.versions[id] = { prev: state.edits[id] || { base: true }, at: now() };
      state.edits[id] = e;
      save(); go('#/r/' + id); toast('Recipe updated ♥ — the original is kept');
    };
    const hits = check();
    if (hits.length) confirmSheet(`It has ${hits.join(' & ')}`, 'That one is on the no-thanks list. Save it anyway?', 'Save anyway', doSave); else doSave();
  };
}

// ---------------------------------------------------------------- update 9.3: delete a meal
// Built-ins are marked deleted (allRecipes drops them from every list, the wheel, plans, page turns and Surprise me;
// Settings → Deleted recipes brings them back). Our own recipes are removed for real. History stays either way.
function askDeleteRecipe(id) {
  const s = summary(id); if (!s) return;
  const own = !!state.custom[id];
  confirmSheet(own ? 'Delete this recipe?' : 'Delete this meal?',
    own ? `“${s.title}” is our own recipe, so deleting it removes it for good. Export a backup first if you might want it back.` : `“${s.title}” leaves every list, the wheel, plans and Surprise me. Dinners you logged stay in the budget, and you can bring it back from Settings → Deleted recipes.`,
    own ? 'Delete for good' : 'Delete meal', () => {
      if (own) { delete state.custom[id]; delete state.versions[id]; } else state.deleted[id] = now();
      save();
      if ((location.hash || '').startsWith('#/r/' + id) || (location.hash || '').startsWith('#/add/' + id)) go('#/'); else router();
      toast(own ? 'Recipe deleted' : 'Meal deleted — Settings can bring it back');
    }, true);
}
function restoreRecipe(id) { delete state.deleted[id]; save(); }
function exportRecipeFile(r) {
  const { id, custom, category, num, at, ...file } = r;
  downloadFile(`${pad2(num)}-${slug(r.title)}.json`, JSON.stringify(file, null, 2));
  toast(`Put it in recipes/${category}/ and run tools/build_index.py`);
}

// ---------------------------------------------------------------- views: guide
const GUIDE_TEMPS = [['Chicken & turkey (any cut)', '74°C', '165°F'], ['Ground beef, pork, sausage', '71°C', '160°F'], ['Ground chicken / turkey', '74°C', '165°F'], ['Pork chops & roasts', '71°C', '160°F'], ['Steak — medium-rare', '63°C', '145°F'], ['Steak — medium', '71°C', '160°F'], ['Fish & seafood', '70°C', '158°F'], ['Reheated leftovers', '74°C', '165°F']];
function viewGuide(sec) {
  setTop({ title: 'KITCHEN GUIDE', back: /^#\/library/.test(lastRoute || '') ? '#/library' : '#/' });
  const temps = GUIDE_TEMPS;
  render(`<div class="wrap"><div class="kicker">Kitchen basics<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Guide</h1>
    <div class="sec" id="g-temps"><div class="sec-title">Safe internal temps</div><div class="card tmps24">${temps.map(([a, c, f]) => `<div class="tmp24"><span class="tg" aria-hidden="true"><i style="height:${Math.round(((parseInt(c, 10) - 55) / 22) * 100)}%"></i></span><span class="l">${a}</span><span class="v"><b>${c}</b><small>${f}</small></span></div>`).join('')}</div>
      <p class="small muted" style="margin-top:6px">Health Canada guidelines. Measure in the thickest part, away from bone.</p></div>
    <div class="sec" id="g-thaw"><div class="sec-title">Thawing</div><ul class="thaw24">
      <li><b>Fridge (best):</b> about 24 h per 1–2 kg. Chicken pieces usually thaw overnight.</li>
      <li><b>Cold water (faster):</b> sealed bag in cold water, change it every 30 min — about 1 h per 500 g.</li>
      <li><b>Microwave:</b> defrost setting, then cook right away.</li>
      <li class="warn"><b>Never</b> on the counter.</li></ul></div>
    <div class="sec" id="g-leftovers"><div class="sec-title">Leftovers</div><div class="card"><p style="font-size:.95rem;line-height:1.35">Fridge within 2 hours, eat within 3–4 days. Freeze in flat bags for up to 2–3 months. Reheat until steaming hot (74°C).</p></div></div>
    <div class="sec money" id="g-money"><div class="top"><span>THE $350 MONTH</span><span>~13 dinners</span></div><p>About 3 dinners a week at ~$27–30 average. Mix <strong>$</strong> (under $20), <strong>$$</strong> ($20–30) and the odd <strong>$$$</strong> (over $30) date night.</p></div>
  </div>`);
  ui.anchor = sec ? '#g-' + sec : null;
}

// ---------------------------------------------------------------- views: us (anniversary)

// ================================================================ update 2 (Nov 2026)
ICON.mic = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>';
ICON.speaker = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>';
ICON.candle = '<path d="M9 10h6v11H9zM12 10V7.5"/><path d="M12 2.8c1.3 1.5 1.6 2.6.8 3.8-.4.5-1.2.5-1.6 0-.8-1.2-.5-2.3.8-3.8z"/>';
ICON.print = '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>';
ICON.swap = '<path d="M7 7h12l-3-3M17 17H5l3 3"/>';
ICON.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>';
ICON.users = '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.6c2.3.1 4 1.5 4.6 4"/>';
ICON.camera = '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>';
ICON.snow = '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>';
ICON.book = '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>';
ICON.star = '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>';

// ---------------------------------------------------------------- small helpers
const DAYS = (n) => n * 864e5;
const isoPlus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
function buzz() {} // update 4: tap feedback removed (the saved haptics setting is left untouched, just unused)
function withUndo(msg, fn, after) {
  const snap = JSON.stringify(state);
  fn(); save(); if (after) after();
  toast(msg, 'Undo', () => { state = JSON.parse(snap); save(); applyTheme(); router(); toast('Undone'); });
}
const reducedMotion = () => !!(state && state.settings && state.settings.calm) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const other = (n) => (n === 'Corey' ? 'Faith' : 'Corey');
const thumb = (src) => (src && /^assets\/(img|acura)\/(?!cover).+\.webp$/.test(src) ? src.replace(/\.webp$/, '-sm.webp') : src);

// °C / °F display
function tempText(s) {
  const t = state.settings.temp;
  if (s == null) return '';
  s = String(s);
  if (!t || t === 'both') return s;
  const pick = (c, f) => (t === 'C' ? c + '°C' : f + '°F');
  return s
    .replace(/(-?\d+)\s*°C\s*\((-?\d+)\s*°F\)/g, (m, c, f) => pick(c, f))
    .replace(/(-?\d+)\s*°F\s*\((-?\d+)\s*°C\)/g, (m, f, c) => pick(c, f))
    .replace(/(-?\d+)\s*°C\s*\/\s*(-?\d+)\s*°F/g, (m, c, f) => pick(c, f));
}
const tx = (s) => esc(tempText(s));

// amount text for an ingredient (respects the cups/grams toggle)
function amtText(it, f) {
  if (it.qty == null) return '';
  const u = state.settings.units;
  if (u === 'metric' && it.metric) return fmtQty(it.metric.qty * f, it.metric.unit);
  return fmtQty(it.qty * f, it.unit, it.name);
}
// "uses" line for a step: ["0-1", "2-0=1 tbsp"]
function stepUses(r, st, f) {
  if (!st.uses || !st.uses.length) return [];
  return st.uses.map((ref) => {
    const part = ref.split('=')[1];
    const it = itemAt(r, ref);
    if (!it) return null;
    if (part) {
      const m = part.trim().match(/^([\d.\/½¼¾⅓⅔⅛ ]+)\s*([a-zA-Z]+)?/);
      const q = m ? parseQty(m[1]) : null;
      const unit = m && m[2] ? (UNITS[m[2].toLowerCase()] || m[2]) : it.unit;
      if (q != null) {
        if (state.settings.units === 'metric' && it.metric && unit === it.unit && it.qty) return fmtQty(it.metric.qty * (q / it.qty) * f, it.metric.unit) + ' ' + it.name;
        const t = fmtQty(q * f, unit, it.name); return t + ' ' + nameFor(it.name, t);
      }
      return part + ' ' + it.name;
    }
    const a = amtText(it, f);
    return (a ? a + ' ' : '') + nameFor(it.name, a);
  }).filter(Boolean);
}
const usesHTML = (list) => (list.length ? `<span class="uses">${list.map((u) => `<i>${esc(u)}</i>`).join('')}</span>` : '');

// ---------------------------------------------------------------- substitutes (#22)
const SUBS = {
  butter: 'Same amount of salted or unsalted margarine. For searing you can use ¾ as much oil — but keep butter for sauces and mash.',
  '35-whipping-cream': 'Half-and-half (10%) with 1 tbsp flour whisked in per cup, or evaporated milk. Keep it at a gentle simmer.',
  'half-and-half-10': 'Half whole milk + half 35% cream, or whole milk with 1 tbsp melted butter per cup.',
  milk: '2% or whole both work. For a richer sauce use half milk, half cream.',
  'evaporated-milk': 'Same amount of half-and-half or whole milk.',
  'cheddar-shredded': 'Marble, Colby or Monterey Jack. Shred it from a block for the smoothest melt.',
  'mozzarella-shredded': 'Provolone, Monterey Jack, or a pizza-cheese blend.',
  'parmesan-grated': 'Grana Padano or Romano (Romano is saltier — go easy on the salt).',
  'sour-cream': 'Plain Greek yogurt — stir it in off the heat.',
  'chicken-broth': 'Bouillon cube or powder + water (1 cube per 2 cups), or vegetable broth. Low-sodium lets you control salt.',
  'chicken-breasts-boneless': 'Boneless thighs — juicier; cook to 74°C (165°F), usually 2–3 min longer.',
  'chicken-thighs-boneless': 'Chicken breast cut into chunks — cook a minute or two less so it stays juicy.',
  'ground-beef-lean': 'Ground turkey or chicken — add 1 tbsp oil and an extra pinch of salt; cook to 74°C (165°F).',
  'sirloin-steak': 'Strip loin, ribeye, or "fast-fry" sirloin steaks cut into cubes.',
  'salmon-fillets': 'Steelhead trout or arctic char — same timing.',
  'russet-potatoes': 'Yukon Gold — creamier and holds its shape a little more.',
  'yukon-gold-potatoes': 'Russets — fluffier; add an extra knob of butter.',
  'baby-potatoes': 'Yukon or red potatoes cut into 2–3 cm chunks.',
  'jasmine-rice': 'Basmati or long-grain white rice (same water).',
  'all-purpose-flour': 'For thickening: cornstarch — half as much, mixed with a little cold water, stirred in at the end.',
  cornstarch: 'All-purpose flour — use twice as much.',
  'panko-breadcrumbs': 'Regular dry breadcrumbs, or crushed cornflakes or Ritz crackers.',
  honey: 'Maple syrup or brown sugar, same amount.',
  'soy-sauce': 'Low-sodium soy sauce or tamari.',
  'oyster-sauce': 'Hoisin (a bit sweeter), or an extra ½ tbsp soy sauce + a pinch of sugar.',
  'apple-cider-vinegar': 'Rice vinegar, white vinegar, or lemon juice.',
  'lemon-juice': 'Lime juice or a splash of apple cider vinegar.',
  garlic: 'Jarred minced garlic (½ tsp per clove) or ⅛ tsp garlic powder per clove.',
  'garlic-powder': '1 small clove of fresh garlic, minced, per ¼ tsp.',
  'onion-powder': '2 tbsp finely minced onion per ½ tsp, cooked with the other onions.',
  'yellow-onions': 'Sweet onion, or 1 tsp onion powder per small onion (flavour without the texture).',
  broccoli: 'Frozen broccoli florets (add 2–3 minutes) or green beans.',
  'green-beans': 'Frozen green beans or broccoli.',
  carrots: 'Pre-shredded carrots from the bag.',
  fettuccine: 'Linguine, penne or spaghetti.',
  spaghetti: 'Linguine, or penne. Angel hair cooks faster.',
  'elbow-macaroni': 'Cavatappi, small shells or penne.',
  'marinara-sauce': 'Crushed tomatoes + ½ tsp Italian seasoning, ½ tsp garlic powder, a pinch of sugar and salt.',
  bacon: 'Turkey bacon or diced ham.',
  'hard-taco-shells': 'Small soft flour tortillas, warmed in a dry pan.',
  'flour-tortillas-small': 'Hard taco shells.',
  'italian-seasoning-dried': '¼ tsp each dried oregano and dried basil per ½ tsp.',
  'dried-thyme': 'Italian seasoning, same amount.',
  'dried-oregano': 'Italian seasoning, same amount.',
  paprika: 'Keep it sweet paprika (not smoked or hot) — or simply leave it out.',
  'chili-powder-mild': 'For even milder tacos: 1 tsp cumin + 1 tsp sweet paprika per tbsp.',
  'ground-cumin': 'Leave it out and add ½ tsp extra mild chili powder.',
  'ground-nutmeg': 'Leave it out — it is just a whisper of warmth.',
  'sesame-oil': 'Leave it out, or a little melted butter (different, still tasty).',
  'canola-vegetable-oil': 'Any neutral oil — sunflower, avocado or light olive oil.',
  'olive-oil': 'Canola or vegetable oil.',
  'frozen-peas-and-carrots': 'Any frozen mixed vegetables, or diced fresh carrot + peas.',
  eggs: 'For breading: thin mayo with a splash of milk. In fried rice you can leave them out.',
  'tomato-paste': '2 tbsp ketchup per 1 tbsp paste.',
  'iceberg-lettuce': 'Romaine or shredded cabbage.',
  tomatoes: 'Halved cherry tomatoes.',
  'salsa-mild': 'Diced tomatoes with a pinch of salt and garlic powder.',
  'crusty-bread': 'Garlic toast or soft buns.',
};

// ---------------------------------------------------------------- price memory (#26)
let PRICES = {};
async function loadPrices() { try { PRICES = (await (await fetch('recipes/prices.json')).json()).prices || {}; } catch (e) { PRICES = {}; } }
// update 12.2: stores we can pick, per-store remembered prices (only what we actually paid: receipts and our own entries)
const STORES = [['nofrills', 'No Frills'], ['foodbasics', 'Food Basics'], ['freshco', 'FreshCo'], ['walmart', 'Walmart'], ['superstore', 'Real Canadian Superstore'],
  ['costco', 'Costco'], ['metro', 'Metro'], ['sobeys', 'Sobeys'], ['zehrs', 'Zehrs'], ['loblaws', 'Loblaws']];
const curStore = () => (STORES.some(([k]) => k === state.settings.store) ? state.settings.store : 'nofrills');
const storeName = (k = curStore()) => (STORES.find((s) => s[0] === k) || STORES[0])[1];
const flippLink = (text) => `https://flipp.com/action?command=query&text=${encodeURIComponent(text)}&type=search`;
function rememberStorePrice(key, price, name, src) {
  const st = curStore(); const m = state.storePrices[st] || (state.storePrices[st] = {});
  m[key] = { price, date: todayISO(), name: name || (m[key] && m[key].name) || key, src };
}
// Ontario HST 13% applies only to taxable items; basic groceries are zero-rated. A keyword guess, shown as an estimate.
const HST = 0.13;
const TAXABLE = /paper towel|toilet paper|tissue|napkin|foil|parchment|plastic wrap|cling|zip ?lock|freezer bag|sandwich bag|garbage bag|trash bag|dish soap|dishwasher|detergent|laundry|soap|shampoo|conditioner|toothpaste|deodorant|cleaner|bleach|sponge|batter(y|ies)|light ?bulb|candy|chocolate bar|gum\b|chips\b|popcorn|soft drink|\bpop\b|soda|cola|energy drink|sparkling|kombucha|dog food|dog treat|cat food|kitty litter|pet |vitamin|candle|charcoal|propane/i;
const isTaxable = (name) => TAXABLE.test(name || '');
function priceOf(key) {
  const sp = (state.storePrices[curStore()] || {})[key];
  if (sp && sp.price > 0) return { price: sp.price, mine: true, here: true, at: sp.date };
  const m = state.prices[key];
  if (m && m.price > 0) return { price: m.price, mine: true, at: m.at };
  const d = PRICES[key];
  return d ? { price: d.price, pack: d.pack } : null;
}
function adjustedCost(r) {
  const lines = (r.cost && r.cost.breakdown) || [];
  let delta = 0; let mine = 0;
  const out = lines.map(([n, v, key]) => {
    if (key && state.prices[key] && PRICES[key] && PRICES[key].price) {
      const k = state.prices[key].price / PRICES[key].price;
      const nv = Math.round(v * k * 100) / 100; delta += nv - v; mine++;
      return [n, nv, key, true];
    }
    return [n, v, key, false];
  });
  return { lines: out, total: Math.max(0, (r.cost ? r.cost.total : 0) + delta), mine };
}

// ---------------------------------------------------------------- grocery amounts (#7)
const VOL = { tsp: 1, tbsp: 3, cup: 48 }; const WT = { g: 1, kg: 1000, lb: 453.6 }; const LIQ = { ml: 1, L: 1000 };
function sumAmounts(amts) {
  if (!amts || !amts.length) return '';
  let vol = 0, wt = 0, liq = 0, wtLb = true; const rest = {};
  amts.forEach((a) => {
    if (a.q == null) return;
    if (VOL[a.u]) vol += a.q * VOL[a.u];
    else if (WT[a.u]) { wt += a.q * WT[a.u]; if (a.u !== 'lb') wtLb = false; }
    else if (LIQ[a.u]) liq += a.q * LIQ[a.u];
    else { const u = a.u || ''; rest[u] = (rest[u] || 0) + a.q; }
  });
  const parts = [];
  if (wt) parts.push(wtLb ? fmtQty(wt / 453.6, 'lb') : wt >= 1000 ? fmtQty(wt / 1000, 'kg') : fmtQty(wt, 'g'));
  if (vol) parts.push(vol >= 12 ? fmtQty(vol / 48, 'cup') : vol >= 3 ? fmtQty(vol / 3, 'tbsp') : fmtQty(vol, 'tsp'));
  if (liq) parts.push(liq >= 1000 ? fmtQty(liq / 1000, 'L') : fmtQty(liq, 'ml'));
  Object.entries(rest).forEach(([u, q]) => parts.push(fmtQty(q, u || null)));
  return parts.join(' + ');
}
function tripEstimate() {
  const left = Object.values(state.grocery).filter((g) => !g.checked);
  let total = 0, priced = 0;
  let tax = 0, taxN = 0, here = 0, taxOpen = 0;
  left.forEach((g) => { const p = priceOf(g.key); const tx = isTaxable(g.name); if (p) { total += p.price; priced++; if (p.here) here++; if (tx) { tax += p.price * HST; taxN++; } } else if (tx) taxOpen++; });
  return { total, priced, n: left.length, tax, taxN, taxOpen, here };
}

// ---------------------------------------------------------------- weather (#13)
const WX_KEY = 'ourkitchen.weather';
let WX = null;
try { WX = JSON.parse(localStorage.getItem(WX_KEY)); } catch (e) { WX = null; }
function wxWords(code) {
  if (code == null) return '';
  if (code === 0) return 'clear';
  if (code <= 3) return 'cloudy';
  if (code <= 48) return 'foggy';
  if (code <= 57) return 'drizzle';
  if (code <= 67) return 'rain';
  if (code <= 77) return 'snow';
  if (code <= 82) return 'showers';
  if (code <= 86) return 'snow showers';
  return 'stormy';
}
async function loadWeather() {
  if (WX && now() - WX.at < 12e5) return; // round 2: live London, ON — refreshed every 20 minutes and when the app comes back
  if (navigator.onLine === false) return;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 5000);
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=42.9849&longitude=-81.2453&current=temperature_2m,weather_code&timezone=America%2FToronto', { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(tm);
    if (!res.ok) return;
    const j = await res.json();
    if (!j.current) return;
    WX = { at: now(), t: Math.round(j.current.temperature_2m), code: j.current.weather_code };
    localStorage.setItem(WX_KEY, JSON.stringify(WX));
    // update 9.3: only the weather line changes (it always holds its one-line place), never a whole-Home redraw —
    // that redraw landed just after the splash and moved everything below the greeting (the start-up flicker).
    // Weather dinner ideas follow on the next time Home is drawn.
    const line = $('#wxLine'); if (line) line.textContent = wxLine();
  } catch (e) { /* offline or blocked: skip silently */ }
}
// the Home weather line: today's weather, or just the town until it arrives (same single line either way)
// update 10.5: the weather rides on the greeting line (' · 1°C cloudy'); empty until it arrives (the line never moves)
function wxLine() { const w = state.settings.showWeather === false ? null : wxFresh(); return w ? ` · ${wxTemp(w.t)} ${String(wxWords(w.code)).toLowerCase()}` : ''; }
function wxFresh() { return WX && now() - WX.at < 6 * 36e5 ? WX : null; }
// round 2: the weather is always London, ON in °C (the °C/°F setting is for oven and safe-cooking temperatures)
function wxTemp(t) { return t + '°C'; }
function wxMood(w) {
  const words = wxWords(w.code);
  if (w.t <= 5 || /snow|rain|drizzle|showers|storm/.test(words)) return { kind: 'cozy', line: w.t <= 0 ? 'soup weather' : 'cozy-dinner weather' };
  if (w.t >= 22) return { kind: 'quick', line: 'warm — keep it quick' };
  return { kind: 'any', line: 'a good night for a favourite' };
}
function weatherPicks(recipes) {
  const w = wxFresh(); if (!w) return [];
  const m = wxMood(w);
  if (m.kind === 'cozy') return moodPicks(recipes, 'cozy');
  if (m.kind === 'quick') return moodPicks(recipes, 'quick');
  const favs = recipes.filter((r) => state.favourites[r.id]);
  return (favs.length ? favs : recipes).slice(0, 3);
}

// ---------------------------------------------------------------- picks (#10, #11, #12, #31)
function dayShuffle(list, salt = 0) {
  const seed = Math.floor(now() / 864e5) + salt;
  return list.map((r, i) => ({ r, k: Math.sin(seed * 9301 + i * 49297) })).sort((a, b) => a.k - b.k).map((x) => x.r);
}
function moodPicks(recipes, mood) {
  const T = (r, k, v) => ((r.tags || {})[k] || []).includes(v);
  let pool;
  if (mood === 'cozy') pool = recipes.filter((r) => r.category === 'comfort-soups' || T(r, 'occasion', 'comfort-night') || T(r, 'base', 'pasta') || T(r, 'base', 'potatoes'));
  else if (mood === 'quick') pool = recipes.slice().sort((a, b) => a.total - b.total);
  else if (mood === 'fancy') pool = recipes.filter((r) => T(r, 'occasion', 'date-night') || r.price === '$$$');
  else pool = recipes.slice().sort((a, b) => a.cost - b.cost);
  if (!pool.length) pool = recipes.slice();
  if (mood === 'quick' || mood === 'cheap') return pool.slice(0, 3);
  return dayShuffle(pool, mood.length).slice(0, 3);
}
function useByDays(p) { return p && p.useBy ? -daysSince(p.useBy) : null; }
function useItUp(recipes) {
  const soon = Object.entries(state.pantry).filter(([, p]) => { const d = useByDays(p); return d != null && d >= 0 && d <= 3; }).map(([k, p]) => ({ k, p, d: useByDays(p) })).sort((a, b) => a.d - b.d);
  const low = Object.entries(state.pantry).filter(([, p]) => p.level === 'low').map(([k, p]) => ({ k, p, d: null }));
  const items = soon.concat(low.filter((l) => !soon.find((s) => s.k === l.k)));
  if (!items.length) return { items: [], picks: [], soon };
  const keys = new Set(items.map((x) => x.k));
  const soonKeys = new Set(soon.map((x) => x.k));
  const picks = recipes.map((r) => ({ r, uses: r.pantry.filter((p) => keys.has(pantryKey(p.name))).map((p) => p.name), soonN: r.pantry.filter((p) => soonKeys.has(pantryKey(p.name))).length }))
    .filter((x) => x.uses.length).sort((a, b) => b.soonN - a.soonN || b.uses.length - a.uses.length).slice(0, 3);
  return { items, picks, soon };
}
function longTimeFavs(recipes) {
  return recipes.filter((r) => state.favourites[r.id]).map((r) => { const c = cookedEntries(r.id); return { r, days: c.length ? daysSince(c[0].date) : null }; })
    .filter((x) => x.days == null || x.days >= 14).sort((a, b) => (b.days == null ? 9999 : b.days) - (a.days == null ? 9999 : a.days));
}
function whoseTurn() {
  if (state.turn === 'Corey' || state.turn === 'Faith') return state.turn;
  return state.profile.me || 'Corey';
}
function pickCards(list) { return list.length ? `<div class="rlist">${list.map(rcard).join('')}</div>` : '<div class="empty">Nothing to suggest yet.</div>'; }
const withTag = (html, tag) => html.replace(/<\/a>$/, `<span class="usetag">${esc(tag)}</span></a>`);
function openIdeas(tab) {
  const recipes = dinnerPool(visibleRecipes());
  let cur = tab || 'surprise'; let mood = ui.mood || 'cozy';
  const lim = ui.surprise || (ui.surprise = { time: 0, price: '', mood: '' }); let pickId = null;
  const surpriseHTML = () => {
    const pool = surprisePool(recipes, lim); const r = pool.find((x) => x.id === pickId) || null;
    const seg = (key, opts) => `<div class="segtext lim" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map(([v, l]) => `<button data-lim="${key}" data-v="${v}" class="${String(lim[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    return `<div class="limits"><label>Time</label>${seg('time', [[0, 'Any'], [30, '30 min'], [45, '45 min'], [60, '1 hr']])}
      <label>Budget</label>${seg('price', [['', 'Any'], ['$', '$'], ['$$', '$$'], ['$$$', '$$$']])}
      <label>Mood</label>${seg('mood', [['', 'Any'], ['cozy', 'Cozy'], ['easy', 'Easy'], ['fancy', 'Fancy'], ['takeout', 'Takeout']])}</div>
      <div class="surprise">${r ? `${withTag(rcard(r), 'your surprise')}<div class="btnrow"><button class="btn ghost" id="supAgain">${svg('dice')}Another</button><button class="btn gold" id="supPlan">${svg('clock')}Make it tonight</button></div>`
        : `<button class="btn gold block" id="supGo" ${pool.length ? '' : 'disabled style="opacity:.4"'}>${svg('dice')}${pool.length ? `Surprise me · ${pool.length} match${pool.length === 1 ? '' : 'es'}` : 'Nothing fits — loosen a limit'}</button>`}</div>`;
  };
  const bodyHTML = () => {
    const w = wxFresh(); const fc = fridgeClear(recipes); const u = fc.u; const lt = longTimeFavs(recipes);
    const tabs = [['surprise', 'Surprise me'], ['mood', 'Mood'], ['use', 'Fridge clear'], ['season', 'In season'], ['while', 'A while'], ...(w ? [['wx', 'Weather']] : []), ['wish', 'Wish list']];
    let body = '';
    if (cur === 'surprise') body = surpriseHTML();
    else if (cur === 'season') { const sp = seasonPicks(recipes); body = `<p class="sub">Local in Ontario this ${esc(new Date().toLocaleDateString('en-CA', { month: 'long' }))} — usually fresher and cheaper at No Frills:</p><div class="clues season">${sp.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div>${sp.picks.length ? `<div class="rlist" style="margin-top:12px">${sp.picks.map((x) => withTag(rcard(x.r), 'uses ' + x.uses.slice(0, 2).join(', '))).join('')}</div>` : ''}`; }
    else if (cur === 'mood') body = `<div class="mood">${[['cozy', 'Cozy'], ['quick', 'Quick'], ['fancy', 'Fancy'], ['cheap', 'Cheap']].map(([k, l]) => `<button data-mood="${k}" class="${mood === k ? 'on' : ''}">${l}</button>`).join('')}</div>${pickCards(moodPicks(recipes, mood))}`;
    else if (cur === 'use') body = (isFriday() ? '<p class="fridayk">Fridge-clear Friday ♥</p>' : '') + (fc.lefts.length ? `<p class="sub"><b>Eat first:</b> ${esc(fc.lefts.map((l) => `${l.title} (${l.portions} left)`).join(' · '))}</p>` : '') + (u.items.length ? `<p class="sub">${esc(u.items.slice(0, 5).map((x) => x.p.name + (x.d != null ? (x.d === 0 ? ' (today)' : ` (${x.d} day${x.d === 1 ? '' : 's'})`) : ' (low)')).join(' · '))}</p>${u.picks.length ? `<div class="rlist">${u.picks.map((x) => withTag(rcard(x.r), 'uses ' + x.uses.slice(0, 2).join(', '))).join('')}</div>` : '<div class="empty">None of our recipes use those — maybe a wish-list idea?</div>'}`
      : fc.lefts.length ? '' : '<div class="empty" data-art="shelf">Add use-by dates in the Pantry (tap an item\'s name) or mark things “Low”, and this suggests meals that use them up.</div>');
    else if (cur === 'while') body = lt.length ? `<div class="rlist">${lt.slice(0, 5).map((x) => withTag(rcard(x.r), x.days == null ? 'not cooked yet' : x.days + ' days ago')).join('')}</div>` : '<div class="empty" data-art="heart">Favourites you haven\'t made in two weeks or more show up here.</div>';
    else if (cur === 'wx' && w) body = `<p class="sub">London, ON · ${wxTemp(w.t)} · ${esc(wxWords(w.code))} — ${esc(wxMood(w).line)}.</p>${pickCards(weatherPicks(recipes))}`;
    else if (cur === 'wish') body = wishHTML();
    return { tabs, body };
  };
  // update 6: switching tabs / moods only swaps the .ideas panel (the sheet, its tab chips and footer stay put) and the
  // sheet keeps one height for every tab (.ideas-sheet), so it no longer jumps or redraws when you switch.
  const fill = (b) => {
    const box = $('.ideas', b); box.innerHTML = bodyHTML().body; markLoaded(box);
    $$('[data-tab]', b).forEach((c) => c.classList.toggle('on', c.dataset.tab === cur));
    $$('[data-mood]', box).forEach((c) => (c.onclick = () => { mood = ui.mood = c.dataset.mood; fill(b); }));
    $$('[data-lim]', box).forEach((c) => (c.onclick = () => { const k = c.dataset.lim; lim[k] = k === 'time' ? +c.dataset.v : c.dataset.v; pickId = null; fill(b); }));
    const spin = () => { const pool = surprisePool(recipes, lim).filter((x) => x.id !== pickId); const all = pool.length ? pool : surprisePool(recipes, lim); pickId = all.length ? all[Math.floor(Math.random() * all.length)].id : null; fill(b); };
    $('#supGo', box) && ($('#supGo', box).onclick = spin); $('#supAgain', box) && ($('#supAgain', box).onclick = spin);
    $('#supPlan', box) && ($('#supPlan', box).onclick = () => { const id = pickId; closeSheet(); setTonight(id); });
    if (cur === 'wish') bindWish(box, () => fill(b));
  };
  const draw = (b) => {
    const { tabs } = bodyHTML();
    b.innerHTML = `<h2>Ideas</h2><div class="chips tabs">${tabs.map(([k, l]) => `<button class="chip ${cur === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div><div class="ideas"></div>
      <div class="foot"><button class="btn" data-close>Close</button></div>`;
    $$('[data-tab]', b).forEach((c) => (c.onclick = () => { if (cur === c.dataset.tab) return; cur = c.dataset.tab; fill(b); }));
    fill(b);
  };
  openSheet('', (b) => { $('.sheet').classList.add('ideas-sheet'); draw(b); });
}

// ---------------------------------------------------------------- wish list (#48)
// 2.4 part 2: wish list as pinned request cards; each points to a close match already in the book, if there is one
function wishNear(text) {
  const stop = new Set(['with', 'and', 'the', 'a', 'of', 'in', 'on', 'style', 'easy', 'homemade']);
  const ws = String(text || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !stop.has(w)); if (!ws.length) return null;
  let best = null, bs = 0;
  visibleRecipes().forEach((r) => { const t = r.title.toLowerCase(); const sc = ws.filter((w) => t.includes(w)).length; if (sc > bs) { bs = sc; best = r; } });
  return bs >= Math.min(2, ws.length) ? best : null;
}
function wishHTML() {
  const list = Object.values(state.wish).sort((a, b) => b.at - a.at);
  return `<div class="addrow" style="margin-top:4px"><input id="wNew" placeholder="e.g. Butter chicken, lasagna…" enterkeyhint="done"><button class="btn primary" id="wAdd" aria-label="Add">${svg('plus')}</button></div>
    ${list.length ? `<ul class="wish24">${list.map((w, i) => { const near = wishNear(w.text); return `<li class="wc${i % 3}"><div class="wk">${w.by ? esc(w.by) + ' asked' : 'On the list'} · ${esc(shortDate(w.date))}</div><div class="t">${esc(w.text)}</div>${near ? `<a class="wn" href="#/r/${near.id}">${svg('book')}Close to <b>${esc(near.title)}</b> in our book</a>` : ''}<button class="del" data-wdel="${w.id}" aria-label="Remove">×</button></li>`; }).join('')}</ul>` : `<div class="wishempty24"><div class="we-pin" aria-hidden="true"></div><b class="hw-kalam">Nothing pinned yet</b><span>Meals we want in the book later. They can become real recipes in the next batch.</span><div class="we-k">Ideas to start with</div><div class="chips">${['Butter chicken (mild)', 'Chicken pot pie', 'Shepherd\'s pie', 'Lemon loaf'].map((t) => `<button class="chip" data-wfill="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`}`;
}
function bindWish(root, redraw) {
  $$('[data-wfill]', root).forEach((c) => (c.onclick = () => { const f = $('#wNew', root); if (f) { f.value = c.dataset.wfill; f.focus(); } }));
  const add = () => { const v = $('#wNew', root).value.trim(); if (!v) return; const id = uid(); state.wish[id] = { id, text: v, by: state.profile.me, date: todayISO(), at: now() }; save(); redraw(); toast('Added to the wish list ♥'); };
  $('#wAdd', root).onclick = add; $('#wNew', root).onkeydown = (e) => { if (e.key === 'Enter') add(); };
  $$('[data-wdel]', root).forEach((b) => (b.onclick = () => withUndo('Removed from the wish list', () => { delete state.wish[b.dataset.wdel]; }, redraw)));
}
function viewWish() {
  setTop({ title: 'WISH LIST', back: '#/' });
  render(`<div class="wrap"><div class="kicker">Someday soon<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Wish list</h1>
    <p class="lead hand">Meals we want to add to the book.</p><div class="sec" id="wishBox">${wishHTML()}</div></div>`);
  bindWish($('#wishBox'), viewWish);
}

// 2.4 part 2: the freezer as a summary card (portions, things, oldest) and tubs grouped Use soon / In the freezer,
// each with an age meter that fills toward 3 months (display only; the saved freezer entries are untouched)
function fzSummary(list) {
  const n = list.reduce((a, x) => a + (x.portions || 0), 0); const old = Math.max(...list.map((x) => daysSince(x.date)));
  return `<div class="fzsum24"><div><b>${n}</b><span>portion${n === 1 ? '' : 's'}</span></div><div><b>${list.length}</b><span>thing${list.length === 1 ? '' : 's'}</span></div><div><b>${old}</b><span>day${old === 1 ? '' : 's'}, oldest</span></div></div>`;
}
function fzGroups(list) {
  const tub = (x) => { const d = daysSince(x.date); const pct = Math.min(100, Math.round((d / 90) * 100));
    return `<li class="fz24 ${d > 90 ? 'old' : ''}"><div class="fz-b"><div class="t">${esc(x.name || x.title || 'Something frozen')}</div><div class="d">${x.portions} portion${x.portions === 1 ? '' : 's'} · frozen ${esc(shortDate(x.date))} · ${d === 0 ? 'today' : d + ' day' + (d === 1 ? '' : 's')}</div><span class="fzm" aria-hidden="true"><i style="width:${pct}%"></i></span></div><span class="fz-a"><button class="btn sm ghost" data-fzuse="${x.id}">Used one</button><button class="del" data-fzdel="${x.id}" aria-label="Remove">×</button></span></li>`; };
  const old = list.filter((x) => daysSince(x.date) > 90), rest = list.filter((x) => daysSince(x.date) <= 90);
  return `${old.length ? `<div class="sec"><div class="sec-title">Use soon · over 3 months<span class="act">${old.length}</span></div><ul class="fzl24">${old.map(tub).join('')}</ul></div>` : ''}
    ${rest.length ? `<div class="sec"><div class="sec-title">In the freezer · oldest first<span class="act">${rest.length}</span></div><ul class="fzl24">${rest.map(tub).join('')}</ul></div>` : ''}`;
}
// ---------------------------------------------------------------- freezer (#37)
function viewFreezer() {
  setTop({ title: 'FREEZER', back: '#/pantry' });
  const list = Object.values(state.freezer).sort((a, b) => (a.date < b.date ? -1 : 1));
  const lefts = Object.values(state.leftovers);
  render(`<div class="wrap"><div class="kicker">Cold storage<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Freezer</h1>
    <p class="lead hand">What's frozen and how long it's been in there.</p>
    <div class="sec"><div class="addrow fz"><input id="fzNew" placeholder="e.g. Taco beef" enterkeyhint="done"><input id="fzN" class="numin" type="number" inputmode="numeric" min="1" value="2" aria-label="Portions"><button class="btn primary" id="fzAdd" aria-label="Add">${svg('plus')}</button></div>
      <p class="small muted" style="margin-top:6px">Name · portions</p></div>
    ${list.length ? fzSummary(list) + fzGroups(list) : emptyCard('shelf', 'The freezer is empty', 'Soups, taco beef and breaded cutlets freeze well for 2–3 months.', '', 'margin-top:12px')}
    ${lefts.length ? `<div class="sec"><div class="sec-title">Move from the fridge</div><ul class="cooked">${lefts.map((l) => `<li><div><div class="t">${esc(l.title)}</div><div class="d">${l.portions} portion${l.portions === 1 ? '' : 's'} in the fridge</div></div><button class="btn sm ghost" data-fzmove="${l.id}">${svg('snow')}Freeze</button></li>`).join('')}</ul></div>` : ''}
  </div>`);
  const add = () => { const v = $('#fzNew').value.trim(); if (!v) return; const id = uid(); state.freezer[id] = { id, name: v, portions: Math.max(1, parseInt($('#fzN').value, 10) || 1), date: todayISO(), at: now() }; save(); viewFreezer(); toast('Added to the freezer'); };
  $('#fzAdd').onclick = add; $('#fzNew').onkeydown = (e) => { if (e.key === 'Enter') add(); };
  $$('[data-fzuse]').forEach((b) => (b.onclick = () => withUndo('Enjoy ♥', () => { const x = state.freezer[b.dataset.fzuse]; x.portions--; if (x.portions <= 0) delete state.freezer[x.id]; }, viewFreezer)));
  $$('[data-fzdel]').forEach((b) => (b.onclick = () => withUndo('Removed from the freezer', () => { delete state.freezer[b.dataset.fzdel]; }, viewFreezer)));
  $$('[data-fzmove]').forEach((b) => (b.onclick = () => withUndo('Moved to the freezer', () => { const l = state.leftovers[b.dataset.fzmove]; const id = uid(); state.freezer[id] = { id, name: l.title, recipeId: l.recipeId, portions: l.portions, date: todayISO(), at: now() }; delete state.leftovers[l.id]; }, viewFreezer)));
}

// ---------------------------------------------------------------- pantry item sheet (#36)
const redrawPantry = () => (location.hash === '#/pantry/spices' ? viewPantrySpices() : viewPantry());
function openPantryItem(x) {
  const p = state.pantry[x.key] || {};
  openSheet(`<h2>${esc(x.name)}</h2><p class="sub">${esc(PCAT[x.cat] || 'Other')}${x.recipes.length ? ' · in ' + x.recipes.length + ' recipe' + (x.recipes.length === 1 ? '' : 's') : ''}</p>
    <div class="seg pseg" role="radiogroup" aria-label="How much we have" style="margin-top:12px">${LEVELS.map(([lk, , long]) => `<button role="radio" aria-checked="${p.level === lk}" data-sl="${lk}" class="${p.level === lk ? 'on' : ''}">${long}</button>`).join('')}</div>
    <div class="field"><label for="ubD">Use by</label><input id="ubD" type="date" value="${esc(p.useBy || '')}"></div>
    <div class="chips" style="margin-top:8px">${[[2, 'In 2 days'], [4, '4 days'], [7, '1 week'], [14, '2 weeks']].map(([n, l]) => `<button class="chip" data-ub="${n}">${l}</button>`).join('')}</div>
    ${SUBS[x.key] ? `<div class="card subcard" style="margin-top:14px"><h3>SWAP IDEA</h3><p>${tx(SUBS[x.key])}</p></div>` : ''}
    <div class="foot" style="grid-template-columns:auto auto 1fr"><button class="btn" id="ubClear">Clear</button><button class="btn" id="ubFreeze">${svg('snow')}Freezer</button><button class="btn primary" id="ubSave">Save</button></div>
    ${!x.recipes.length ? '<button class="btn danger block" id="pDel" style="margin-top:10px">Remove from pantry</button>' : ''}`, (b) => {
    $$('[data-ub]', b).forEach((c) => (c.onclick = () => { $('#ubD', b).value = isoPlus(+c.dataset.ub); }));
    // round 2 #8: a tap only fills the choice in gold; the last choice is applied when the sheet closes (any way it
    // closes), so a mis-tap on Out can be switched to Running low without the item vanishing from the list
    let pick = null;
    const apply = () => { const l = pick; pick = null; if (l && l !== levelOf(x.key)) pantrySetLevel(x, l); };
    sheetExit = apply;
    $$('[data-sl]', b).forEach((c) => (c.onclick = () => { pick = c.dataset.sl; $$('[data-sl]', b).forEach((d) => { d.classList.toggle('on', d === c); d.setAttribute('aria-checked', String(d === c)); }); }));
    const set = (v) => { apply(); const cur = state.pantry[x.key] || { name: x.name, cat: x.cat, level: null }; if (v) state.pantry[x.key] = { ...cur, useBy: v, at: now() }; else { const c2 = { ...cur }; delete c2.useBy; state.pantry[x.key] = c2; } save(); closeSheet(); redrawPantry(); };
    $('#ubSave', b).onclick = () => set($('#ubD', b).value);
    $('#ubClear', b).onclick = () => set('');
    $('#ubFreeze', b).onclick = () => { const id = uid(); state.freezer[id] = { id, name: x.name, portions: 1, date: todayISO(), at: now() }; save(); closeSheet(); toast(`${x.name} added to the freezer`, 'Open', () => go('#/freezer')); };
    $('#pDel', b) && ($('#pDel', b).onclick = () => { pick = null; closeSheet(); withUndo(`${x.name} removed`, () => { delete state.pantry[x.key]; }, redrawPantry); });
  });
}
function useByTag(p) {
  const d = useByDays(p); if (d == null) return '';
  if (d < 0) return '<span class="ub bad">past use-by</span>';
  if (d <= 2) return `<span class="ub warn">use ${d === 0 ? 'today' : d === 1 ? 'by tomorrow' : 'in 2 days'}</span>`;
  return `<span class="ub">use by ${esc(shortDate(p.useBy).replace(/^\w+, /, ''))}</span>`;
}

// ---------------------------------------------------------------- story, recap, milestones (#14, #15, #16)
const realDinners = () => Object.values(state.cooked).filter((c) => c.recipeId !== 'receipt');
function checkMilestones(silent) {
  const f = milestoneFacts(); const fresh = [];
  MILESTONES.forEach(([k, label, test]) => { if (!state.milestones[k] && test(f)) { state.milestones[k] = todayISO(); fresh.push(label); } });
  // update 12.7: this month's (and last month's, if it was finished before the month ended) cooking challenge
  [monthKey(), prevMonthKey()].forEach((mk) => { const c = challengeFor(mk); const [have, need] = c.measure(mk); if (!state.milestones['ch-' + mk] && have >= need) { state.milestones['ch-' + mk] = mk === monthKey() ? todayISO() : mk + '-28'; fresh.push(`${monthShort(mk)} challenge: ${c.title}`); } });
  if (fresh.length) { save(); if (!silent) setTimeout(() => toast('Milestone ♥ ' + fresh[fresh.length - 1]), 2800); }
}
const REACT = [['love', 'Loved it'], ['like', 'Good'], ['meh', 'Meh']];
const reactWord = (r) => ({ love: 'loved it', like: 'liked it', meh: 'thought it was meh' }[r] || '');
function reactLine(c) { return Object.entries(c.reactions || {}).filter(([, v]) => v).map(([n, v]) => `${n} ${reactWord(v)}`).join(' · '); }
// 2.4 part 3: our story opens on a chapter card (since when, how many dinners, together, photos), months show their
// count, and milestone dinners (our 1st, 10th, 25th, 50th…) get a ribbon in the timeline
function ordinal(n) { const v = n % 100; return n + (v >= 11 && v <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
function storyHead(all) {
  const first = all[all.length - 1]; const together = all.filter((c) => c.by === 'Both').length;
  const ph = Object.values(state.photos || {}).reduce((t, l) => t + (l || []).length, 0);
  return `<div class="sthead24"><div class="sh-k">Chapter one</div><div class="sh-t">Since ${esc(longDate(first.date))}</div>
    <div class="sh-row"><div><b>${all.length}</b><span>dinner${all.length === 1 ? '' : 's'}</span></div><div><b>${together}</b><span>cooked together</span></div><div><b>${ph}</b><span>photo${ph === 1 ? '' : 's'}</span></div></div></div>`;
}
function viewStory() {
  setTop({ title: 'OUR STORY', back: '#/us' });
  const all = realDinners().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
  const months = []; all.forEach((c) => { const k = c.date.slice(0, 7); let m = months.find((x) => x.k === k); if (!m) months.push(m = { k, items: [] }); m.items.push(c); });
  const ord = {}; all.slice().reverse().forEach((c, i) => { ord[c.id] = i + 1; }); const MS = [1, 10, 25, 50, 75, 100, 150, 200, 250, 300, 365, 400, 500];
  const photoFor = (c) => (state.photos[c.recipeId] || []).filter((p) => p.date === c.date);
  render(`<div class="wrap"><div class="kicker">Corey ♥ Faith<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Our story</h1>
    <p class="lead hand">Every dinner we've made together, newest first.</p>
    ${all.length ? storyHead(all) : ''}
    ${all.length ? `<a class="nudge ks" href="#/keepsake"><span>${svg('print')}</span><span><b>Our cookbook keepsake</b> — every recipe we've cooked, with photos and love stamps, ready to print or save as a PDF.</span><span>${svg('chevR')}</span></a>` : ''}
    ${months.length ? months.map((m) => { const rc = monthRecap(m.k); return `<div class="sec"><div class="sec-title">${esc(monthName(m.k))}<span class="st-n">${m.items.length} dinner${m.items.length === 1 ? '' : 's'}</span></div>${rc && m.k !== monthKey() ? recapCard(rc) : ''}
      <ul class="timeline">${m.items.map((c) => { const ph = photoFor(c); return `<li class="${MS.includes(ord[c.id]) ? 'ms' : ''}"><span class="dot"></span><div class="tl-body">${MS.includes(ord[c.id]) ? `<div class="tl-ms">${ord[c.id] === 1 ? 'Where it all began ♥ our first dinner' : `Our ${ordinal(ord[c.id])} dinner together ♥`}</div>` : ''}<div class="tl-d">${esc(shortDate(c.date))}${c.by ? ' · ' + esc(c.by === 'Both' ? 'cooked together' : c.by + ' cooked') : ''}</div>
        <div class="tl-t">${c.recipeId !== 'other' && summary(c.recipeId) ? `<a href="#/r/${c.recipeId}">${esc(c.title)}</a>` : esc(c.title)}</div>
        <div class="tl-acts">${reactLine(c) ? `<button class="tl-r" data-react="${c.id}">${esc(reactLine(c))}</button>` : `<button class="linkbtn" data-react="${c.id}">How was it?</button>`}<button class="linkbtn" data-pc="${c.id}">Postcard</button></div>
        ${ph.length ? `<div class="tl-ph">${ph.slice(0, 3).map((p) => `<img src="${p.data}" alt="" loading="lazy">`).join('')}</div>` : ''}</div></li>`; }).join('')}</ul></div>`; }).join('')
      : emptyCard('plate', 'Our story starts tonight', 'Tap “Mark as cooked” after dinner and it becomes part of our story — with photos and dates.', '<a class="btn ghost sm" href="#/">Pick a dinner</a>', 'margin-top:16px')}
  </div>`);
  $$('[data-react]').forEach((b) => (b.onclick = () => openReact(state.cooked[b.dataset.react], viewStory)));
  $$('[data-pc]').forEach((b) => (b.onclick = () => openPostcard(state.cooked[b.dataset.pc])));
}
// 2.0 #114: Remix — three twists on a dinner using what we have (rice for pasta, chicken for shrimp...), all within our
// food rules (mild, dried herbs, no mushrooms, mustard or olives). Twists we have the makings of come first.
const REMIX = [
  [/\b(pasta|penne|spaghetti|linguine|fettuccine|rotini|macaroni|rigatoni|tortellini)\b/, 'rice', 'Rice instead of pasta', 'Cook about ½ cup of dry rice per serving while the sauce simmers, then spoon the sauce over. Same sauce, cosier bowl.'],
  [/\b(pasta|penne|spaghetti|linguine|fettuccine|rotini|macaroni|rigatoni)\b/, 'potato', 'Over mashed potatoes', 'Skip the pasta and serve the sauce over buttery mashed potatoes, about 1 medium potato each.'],
  [/\brice\b(?! vinegar)/, 'noodle', 'Noodles instead of rice', 'Toss everything with cooked egg noodles or spaghetti instead of rice. Add a splash of the cooking water to loosen the sauce.'],
  [/\brice\b(?! vinegar)/, 'potato', 'Crispy potatoes instead of rice', 'Air-fry 1 cm potato cubes at 200°C for 18–20 minutes, shaking halfway, and serve everything over them.'],
  [/potato/, 'rice', 'Rice instead of potatoes', 'Serve it over fluffy rice instead. Start the rice first; it takes about 18 minutes.'],
  [/chicken/, 'shrimp', 'Shrimp instead of chicken', 'Use the same weight of peeled shrimp. Add them near the end and cook just 2–3 minutes, until pink and curled.'],
  [/shrimp/, 'chicken', 'Chicken instead of shrimp', 'Cut chicken into bite-size pieces and cook them through first (74°C inside) before adding the sauce.'],
  [/ground beef|beef mince|lean beef/, 'turkey', 'Ground turkey instead of beef', 'Use the same amount, with a little extra oil since turkey is leaner. Cook until no pink remains (74°C).'],
  [/ground turkey/, 'beef', 'Ground beef instead of turkey', 'Use the same amount and drain the extra fat after browning (71°C inside).'],
  [/pork/, 'chicken', 'Chicken thighs instead of pork', 'Boneless chicken thighs work the same way. Cook to 74°C inside.'],
  [/tortilla|wrap|bun|bread/, 'rice', 'Make it a bowl', 'Skip the bread and pile everything over rice with the same toppings.'],
  [/./, 'peas', 'Add a veg', 'Stir a big handful of frozen peas into the pan for the last 3 minutes.'],
  [/./, 'spinach', 'A handful of greens', 'Wilt a couple of handfuls of baby spinach in at the end, just until it softens.'],
  [/pasta|potato|rice|tortilla/, 'mozzarella', 'A cheesy finish', 'Top with shredded mozzarella and melt it under the broiler for 2 minutes. Watch it closely.'],
];
function remixFor(r) {
  const txt = r.groups.flatMap((g) => g.items.map((it) => (it.name || '').toLowerCase())).join(' | ') + ' | ' + r.title.toLowerCase();
  const have = (w) => Object.entries(state.pantry).some(([k, p]) => k.includes(w) && p.level !== 'out');
  const seen = new Set();
  return REMIX.filter(([re, w]) => re.test(txt) && !new RegExp('\\b' + w).test(txt)).filter(([, , t]) => (seen.has(t) ? false : seen.add(t)))
    .map(([, w, t, how]) => ({ t, how, w, have: have(w) })).sort((a, b) => b.have - a.have).slice(0, 3);
}
function openRemix(r) {
  const tw = remixFor(r);
  openSheet(`<h2>Remix ${esc(r.title)}</h2><p class="sub">Three twists on the same dinner. The ones we have the makings of come first.</p>
    ${tw.length ? `<div class="remix">${tw.map((x, i) => `<div class="rmx"><div class="rmx-n">${i + 1}</div><div><b>${esc(x.t)}</b><p>${esc(x.how)}</p>${x.have ? `<span class="rmx-have">${CHECK}We have ${esc(x.w)}</span>` : `<button class="linkbtn" data-rmx="${esc(x.w)}">Add ${esc(x.w)} to the list</button>`}</div></div>`).join('')}</div>` : '<p class="small muted">No twists for this one. It is already just right.</p>'}
    <p class="small muted" style="margin-top:10px">Twists keep to our rules: mild, dried herbs, no mushrooms, mustard or olives.</p>
    <div class="foot"><button class="btn primary" data-close>Done</button></div>`, (b) => {
    $$('[data-rmx]', b).forEach((x) => (x.onclick = () => { const n = x.dataset.rmx; addGrocery(n, guessCat(n), pantryKey(n), r.title); save(); x.outerHTML = `<span class="rmx-have">${CHECK}On the list</span>`; toast(`${n} added to the list`); }));
  });
}
// 2.0 #83: turn a cooked dinner into a postcard (our photo from that day or the book's, the date, a note) to send to family.
// Drawn on a canvas; every line wraps and the type shrinks until it fits, so nothing is ever cut off.
function pcLines(g, txt, maxW) { const out = []; let line = ''; String(txt || '').split(/\s+/).filter(Boolean).forEach((w) => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); if (line) out.push(line); return out; }
function pcFit(g, txt, font, sizes, maxW, maxLines) { for (const z of sizes) { g.font = font(z); const ls = pcLines(g, txt, maxW); if (ls.length <= maxLines && ls.every((l) => g.measureText(l).width <= maxW)) return { z, ls }; } const z = sizes[sizes.length - 1]; g.font = font(z); return { z, ls: pcLines(g, txt, maxW) }; }
async function drawPostcard(c, note) {
  try { await Promise.all([document.fonts.load('700 40px Cinzel'), document.fonts.load('500 40px Caveat'), document.fonts.load('italic 40px "Instrument Serif"')]); } catch (e) {}
  const W = 1500, H = 1000; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const cream = '#F6F0E4', ink = '#2B2433', plum = '#7A4A96', navy = '#222A5C', gold = '#C9A24A';
  g.fillStyle = cream; g.fillRect(0, 0, W, H); g.strokeStyle = gold; g.lineWidth = 4; g.strokeRect(24, 24, W - 48, H - 48);
  const r = summary(c.recipeId); const mine = (state.photos[c.recipeId] || []).filter((p) => p.date === c.date)[0];
  const ph = await loadImg(mine ? mine.data : r && r.image ? r.image : '');
  const px = 70, py = 70, pw = 700, phh = H - 140;
  g.fillStyle = '#fff'; g.fillRect(px - 14, py - 14, pw + 28, phh + 28);
  if (ph) { const sc = Math.max(pw / ph.width, phh / ph.height); const sw = pw / sc, sh = phh / sc; g.drawImage(ph, (ph.width - sw) / 2, (ph.height - sh) / 2, sw, sh, px, py, pw, phh); } else { g.fillStyle = navy; g.fillRect(px, py, pw, phh); }
  const x0 = 840, x1 = W - 70, cw = x1 - x0;
  g.strokeStyle = plum; g.lineWidth = 3; g.strokeRect(x1 - 130, 70, 130, 150); g.strokeRect(x1 - 122, 78, 114, 134);
  g.fillStyle = plum; g.font = '700 20px Cinzel'; g.textAlign = 'center'; g.fillText('OUR', x1 - 65, 130); g.fillText('KITCHEN', x1 - 65, 158); g.font = '40px serif'; g.fillText('♥', x1 - 65, 204);
  g.textAlign = 'left'; g.fillStyle = gold; g.font = '700 26px Cinzel'; g.fillText('A POSTCARD', x0, 100);
  g.fillStyle = ink; g.font = 'italic 34px "Instrument Serif"'; g.fillText(shortDate(c.date), x0, 146);
  const tw = cw - 160; const t = pcFit(g, c.title, (z) => `700 ${z}px Cinzel`, [52, 46, 40, 34, 30], tw, 3); let y = 230;
  t.ls.forEach((l) => { g.fillText(l, x0, y); y += t.z * 1.2; }); y = Math.max(y, 250) + 20;
  g.fillStyle = gold; g.fillRect(x0, y, cw, 3); y += 60;
  const room = H - 150 - y; const n = pcFit(g, note, (z) => `500 ${z}px Caveat`, [56, 50, 44, 38, 34, 30, 26], cw, 99);
  let lh = n.z * 1.15; while (n.ls.length * lh > room && n.z > 18) { n.z -= 2; g.font = `500 ${n.z}px Caveat`; n.ls = pcLines(g, note, cw); lh = n.z * 1.15; }
  g.fillStyle = navy; g.font = `500 ${n.z}px Caveat`; n.ls.forEach((l) => { g.fillText(l, x0, y); y += lh; });
  g.fillStyle = plum; g.font = 'italic 32px "Instrument Serif"'; g.fillText('Love, Corey ♥ Faith', x0, H - 90);
  return cv;
}
function openPostcard(c) {
  if (!c) return;
  const def = c.note || (reactLine(c) ? `We made this on ${shortDate(c.date)} — ${reactLine(c)}.` : `We made this for dinner on ${shortDate(c.date)}. Thinking of you!`);
  openSheet(`<h2>Send a postcard</h2><p class="sub">${esc(c.title)} · ${esc(shortDate(c.date))}</p>
    <div class="field"><label for="pcNote">A note on the back</label><textarea id="pcNote" rows="3" maxlength="220">${esc(def)}</textarea></div>
    <div class="pcprev"><img id="pcImg" alt="The postcard"></div>
    <div class="foot"><button class="btn" data-close>Close</button><button class="btn primary" id="pcSend">${svg('share')}Send it</button></div>`, (b) => {
    let cv = null; let tm = 0;
    const draw = async () => { cv = await drawPostcard(c, $('#pcNote', b).value.trim()); const im = $('#pcImg', b); if (im) im.src = cv.toDataURL('image/jpeg', 0.85); };
    $('#pcNote', b).oninput = () => { clearTimeout(tm); tm = setTimeout(draw, 350); }; draw();
    $('#pcSend', b).onclick = async () => {
      if (!cv) await draw(); const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.9)); const file = new File([blob], slug(c.title) + '-postcard.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: c.title }).catch(() => {}); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Postcard saved');
    };
  });
}
function reactPicker(cur) {
  return ['Corey', 'Faith'].map((n) => `<div class="setrow" style="border:0;padding:6px 0"><span class="l"><b>${n}</b></span><div class="seg react" data-who="${n}">${REACT.map(([k, l]) => `<button type="button" data-rv="${k}" class="${cur[n] === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('');
}
function bindReact(b, cur) {
  $$('.react', b).forEach((seg) => $$('button', seg).forEach((btn) => (btn.onclick = () => { const n = seg.dataset.who; cur[n] = cur[n] === btn.dataset.rv ? null : btn.dataset.rv; $$('button', seg).forEach((x) => x.classList.toggle('on', x.dataset.rv === cur[n])); })));
}
function openReact(c, after) {
  const cur = { ...(c.reactions || {}) };
  openSheet(`<h2>How was it?</h2><p class="sub">${esc(c.title)} · ${esc(shortDate(c.date))}</p>${reactPicker(cur)}
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="rxSave">Save</button></div>`, (b) => {
    bindReact(b, cur);
    $('#rxSave', b).onclick = () => { const clean = Object.fromEntries(Object.entries(cur).filter(([, v]) => v)); state.cooked[c.id] = { ...c, reactions: clean }; save(); closeSheet(); if (after) after(); };
  });
}

// ---------------------------------------------------------------- seasonal layer (#21)
function nearAnniversary() {
  const a = state.settings.anniversary; if (!a) return false;
  const [, m, d] = a.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0);
  return [-1, 0, 1].some((yo) => Math.abs((new Date(t.getFullYear() + yo, m - 1, d) - t) / 864e5) <= 3);
}
try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applySeason); } catch (e) {}

// ---------------------------------------------------------------- what's new (#34) + backup reminder (#45)
function backupDue() {
  const st = state.settings; const t = now();
  const hasData = Object.keys(state.cooked).length + Object.keys(state.notes).length + Object.keys(state.photos).length + Object.keys(state.pantry).length > 0;
  if (!hasData || (st.backupSnooze && st.backupSnooze > t)) return false;
  return t - (st.lastBackup || state.createdAt || t) > DAYS(30);
}
function backupCard() {
  if (!backupDue()) return '';
  return `<div class="nudge bk"><span>${svg('share')}</span><span style="flex:1">Monthly backup — save a copy of our recipes, photos and budget.</span><button class="btn sm gold" id="bkNow">Back up</button><button class="x" id="bkLater" aria-label="Remind me later">×</button></div>`;
}

// ---------------------------------------------------------------- recipe extras: start-by, guests, love note, story, swaps, print, versions
function fmtTime(d) { return d.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' }).replace(/\s?a\.m\./, ' am').replace(/\s?p\.m\./, ' pm'); }
function openStartBy(r) {
  const total = r.prep + r.cook; const buffer = 5;
  const def = ui.eatAt || '18:30';
  openSheet(`<h2>Start cooking by</h2><p class="sub">When do you want to eat? ${esc(r.title)} takes about ${total} min, plus ${buffer} min to plate up.</p>
    <div class="field"><label for="eatAt">We want to eat at</label><input id="eatAt" type="time" value="${def}"></div>
    <div class="startby" id="sbOut"></div>
    ${r.thaw ? `<p class="small muted" style="margin-top:8px">${tx(r.thaw)}</p>` : ''}
    <div class="foot"><button class="btn primary" data-close>Done</button></div>`, (b) => {
    const calc = () => {
      const v = $('#eatAt', b).value || def; ui.eatAt = v; const [h, m] = v.split(':').map(Number);
      const eat = new Date(); eat.setHours(h, m, 0, 0); const start = new Date(eat - (total + buffer) * 6e4);
      const n = new Date(); const late = start < n && eat > n;
      $('#sbOut', b).innerHTML = `<div class="lbl">START BY</div><div class="amt">${esc(fmtTime(start))}</div><p>${late ? 'That\'s already passed — start now and you\'ll eat around ' + esc(fmtTime(new Date(n.getTime() + (total + buffer) * 6e4))) + '.' : `Prep ${r.prep} min · cook ${r.cook} min · eat at ${esc(fmtTime(eat))}.`}</p>`;
    };
    $('#eatAt', b).oninput = calc; calc();
  });
}
function openGuests(r, id) {
  const base = r.servings || 4; const cur = state.guests[id] || 0;
  openSheet(`<h2>Having people over?</h2><p class="sub">Scales the ingredients, the cost and anything you add to the grocery list. Everyone gets a full plate, plus one extra portion for seconds.</p>
    <div class="segtext" style="grid-template-columns:repeat(3,1fr);margin-top:14px">${[4, 5, 6].map((n) => `<button data-gn="${n}" class="${cur === n ? 'on' : ''}">${n}<small>people</small></button>`).join('')}</div>
    <div class="foot">${cur ? '<button class="btn" id="gOff">Back to just us</button>' : '<button class="btn" data-close>Cancel</button>'}</div>`, (b) => {
    $$('[data-gn]', b).forEach((x) => (x.onclick = () => { const n = +x.dataset.gn; state.guests[id] = n; state.servings[id] = n + 1; save(); closeSheet(); viewRecipe(id); toast(`Guest mode · ${n} people`); }));
    $('#gOff', b) && ($('#gOff', b).onclick = () => { delete state.guests[id]; delete state.servings[id]; save(); closeSheet(); viewRecipe(id); toast(`Back to ${base} servings`); });
  });
}
function openLoveNote(id, r) {
  const cur = state.loveNotes[id];
  openSheet(`<h2>Love note</h2><p class="sub">Leave a little note on ${esc(r.title)} — it shows at the top of the recipe.</p>
    <textarea id="lnTx" class="notes" maxlength="280" placeholder="e.g. Our first snow day dinner ♥">${esc(cur ? cur.text : '')}</textarea>
    <div class="foot" style="grid-template-columns:${cur ? 'auto auto 1fr' : 'auto 1fr'}"><button class="btn" data-close>Cancel</button>${cur ? '<button class="btn danger" id="lnDel">Remove</button>' : ''}<button class="btn gold" id="lnSave">Save ♥</button></div>`, (b) => {
    $('#lnSave', b).onclick = () => { const v = $('#lnTx', b).value.trim(); if (!v) { toast('Write a little something'); return; } state.loveNotes[id] = { text: v, by: state.profile.me, at: now(), date: todayISO() }; save(); closeSheet(); viewRecipe(id); };
    $('#lnDel', b) && ($('#lnDel', b).onclick = () => { closeSheet(); withUndo('Love note removed', () => { delete state.loveNotes[id]; }, () => viewRecipe(id)); });
  });
}
function openStory(id, r) {
  const cur = state.stories[id] != null ? state.stories[id] : (r.story || '');
  openSheet(`<h2>The story</h2><p class="sub">The story behind ${esc(r.title)}, in your own words.</p>
    <textarea id="stTx" class="notes" style="min-height:160px">${esc(cur)}</textarea>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="stSave">Save</button></div>`, (b) => {
    $('#stSave', b).onclick = () => { state.stories[id] = $('#stTx', b).value.trim(); save(); closeSheet(); viewRecipe(id); toast('Story saved ♥'); };
  });
}
function openSub(it) {
  const g = glossFor(it); const sw = subFor(it);
  openSheet(`<h2>${g ? esc(it.name[0].toUpperCase() + it.name.slice(1)) : `Swap for ${esc(it.name)}`}</h2>${g ? `<p class="sub">${esc(g.what)}</p>${g.where ? `<p class="gl-where">${svg('pin')}<span>At No Frills it’s usually in ${esc(g.where)}.</span></p>` : ''}` : ''}
    ${sw || !g ? `${g ? '<div class="fgroup"><h4>If you’re out</h4></div>' : '<p class="sub">If you\'re out, or want to change it up:</p>'}<div class="card subcard" style="margin-top:${g ? 0 : 12}px"><p>${tx(sw || 'No swap saved for this one.')}</p></div>` : ''}
    <p class="small muted" style="margin-top:8px">Swaps keep to our rules: mild, dried herbs, no mustard, olives or mushrooms.</p>
    <div class="foot"><button class="btn primary" data-close>Got it</button></div>`);
}
function printRecipe() {
  $$('#view details').forEach((d) => { d.dataset.wasOpen = d.open ? '1' : '0'; d.open = true; });
  document.body.classList.add('printing');
  setTimeout(() => { try { window.print(); } catch (e) {} }, 60);
}
window.addEventListener('beforeprint', () => { $$('#view details').forEach((d) => { if (d.dataset.wasOpen == null || !document.body.classList.contains('printing')) d.dataset.wasOpen = d.open ? '1' : '0'; d.open = true; }); });
window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); $$('#view details').forEach((d) => { if (d.dataset.wasOpen === '0') d.open = false; }); });
function swapVersion(id) {
  const v = state.versions[id]; if (!v) return;
  if (state.custom[id]) { const cur = state.custom[id]; state.custom[id] = v.prev; state.versions[id] = { prev: cur, at: now() }; }
  else { const cur = state.edits[id] || { base: true }; if (v.prev.base) delete state.edits[id]; else state.edits[id] = v.prev; state.versions[id] = { prev: cur, at: now() }; }
  save(); viewRecipe(id); toast('Switched recipe version', 'Undo', () => swapVersion(id));
}

// ---------------------------------------------------------------- receipt scan (on-device OCR)
let ocrWorker = null;
function loadScript(src) { return new Promise((res, rej) => { if (window.Tesseract) { res(); return; } const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function getOCR(progress) {
  if (ocrWorker) return ocrWorker;
  await loadScript('vendor/tesseract/tesseract.min.js');
  const abs = (p) => new URL(p, location.href).href;
  ocrWorker = await window.Tesseract.createWorker('eng', 1, {
    workerPath: abs('vendor/tesseract/worker.min.js'), corePath: abs('vendor/tesseract/'), langPath: abs('vendor/tesseract/lang'),
    workerBlobURL: false, gzip: true, logger: (m) => { if (progress) progress(m); },
  });
  return ocrWorker;
}
function prepImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const im = new Image();
    im.onload = () => {
      const max = 1800; const k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height); const p = d.data;
      for (let i = 0; i < p.length; i += 4) { let v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; v = v > 170 ? 255 : v < 85 ? 0 : (v - 85) * 3; p[i] = p[i + 1] = p[i + 2] = v; }
      g.putImageData(d, 0, 0); URL.revokeObjectURL(url); res(c);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });
}
const ABBR = { chkn: 'chicken', chk: 'chicken', chick: 'chicken', brst: 'breasts', brsts: 'breasts', breast: 'breasts', bnls: 'boneless', thgh: 'thighs', thigh: 'thighs', thi: 'thighs', grd: 'ground', grnd: 'ground', bf: 'beef', ched: 'cheddar', chdr: 'cheddar', chedr: 'cheddar', shrd: 'shredded', mozz: 'mozzarella', mozza: 'mozzarella', parm: 'parmesan', parmsn: 'parmesan', crm: 'cream', whp: 'whipping', whip: 'whipping', btr: 'butter', buttr: 'butter', pot: 'potatoes', pots: 'potatoes', potato: 'potatoes', russ: 'russet', ykn: 'yukon', yuk: 'yukon', brocc: 'broccoli', brcl: 'broccoli', broc: 'broccoli', onion: 'onions', onio: 'onions', ylw: 'yellow', grlc: 'garlic', tom: 'tomatoes', toms: 'tomatoes', tomato: 'tomatoes', lett: 'lettuce', iceb: 'iceberg', mlk: 'milk', egg: 'eggs', slmn: 'salmon', sal: 'salmon', strl: 'sirloin', sirl: 'sirloin', stk: 'steak', bcn: 'bacon', bacn: 'bacon', spag: 'spaghetti', spagh: 'spaghetti', fett: 'fettuccine', fettuc: 'fettuccine', mac: 'macaroni', macar: 'macaroni', elb: 'elbow', marin: 'marinara', tort: 'tortillas', tortilla: 'tortillas', flr: 'flour', hny: 'honey', brth: 'broth', evap: 'evaporated', bns: 'beans', crrt: 'carrots', carr: 'carrots', carrot: 'carrots', pnko: 'panko', rce: 'rice', jasm: 'jasmine', jsmn: 'jasmine', hlf: 'half', crnstrch: 'cornstarch', vin: 'vinegar', oys: 'oyster', sesm: 'sesame' };
const RSTOP = new Set(['pc', 'nn', 'no', 'name', 'sel', 'ss', 'the', 'and', 'or', 'kg', 'lb', 'lbs', 'ml', 'ea', 'pk', 'pkg', 'lg', 'sm', 'med', 'org', 'fs', 'blue', 'menu', 'compliments', 'brand', 'hst', 'mrj', 'gp', 'sale', 'reg', 'each', 'value', 'pack', 'family']);
const PSTOP = new Set(['and', 'or', 'the', 'boneless', 'small', 'mild', 'dried', 'grated', 'lean', '10', '35', 'all', 'purpose', 'vegetable', 'skinless', 'fillets', 'shredded', 'frozen']);
function rTokens(s) { return String(s).toLowerCase().replace(/[^a-z ]+/g, ' ').split(/\s+/).filter((t) => t.length >= 2 && !RSTOP.has(t)).map((t) => ABBR[t] || t); }
function matchReceiptName(name, catalog) {
  const toks = rTokens(name); if (!toks.length) return null;
  let best = null;
  catalog.forEach((c) => {
    const words = slug(c.name).split('-').filter((w) => w && !PSTOP.has(w));
    if (!words.length) return;
    let hit = 0; let strong = false;
    words.forEach((w) => { if (toks.some((t) => t === w || (t.length >= 3 && w.length >= 3 && (w.startsWith(t) || t.startsWith(w))))) { hit++; if (w.length >= 4) strong = true; } });
    const score = hit / words.length + (hit && toks.some((t) => t.length >= 3 && words[0].startsWith(t)) ? 0.2 : 0) - (words.length > hit ? 0.05 * (words.length - hit) : 0);
    if (strong && hit && score >= 0.5 && (!best || score > best.score)) best = { key: c.key, score };
  });
  return best ? best.key : null;
}
const SKIPLINE = /sub\s*-?total|\btax\b|hst|gst|pst|change|cash|visa|debit|master|amex|balance|tender|points|optimum|sav(ed|ings?)|approved|card|auth|\bref\b|store|\btel\b|thank|welcome|cashier|lane|trans|receipt|interac|member|reward|coupon|discount|deposit|eco fee|items? sold|\bqty\b/i;
function parseReceipt(text) {
  const lines = text.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const items = []; let total = null; let pending = null;
  const priceRx = /^(.*?)\s*\$?\s*(\d{1,4}[.,]\d{2})\s*-?\s*[A-Z*]{0,3}$/;
  lines.forEach((l) => {
    const m = l.match(priceRx);
    if (/\btotal\b/i.test(l) && !/sub/i.test(l)) { if (m) total = parseFloat(m[2].replace(',', '.')); pending = null; return; }
    if (SKIPLINE.test(l)) { pending = null; return; }
    if (!m) { if (/[a-z]{3,}/i.test(l) && !/\d+[.,]\d{2}/.test(l)) pending = l; return; }
    let name = m[1].trim(); const price = parseFloat(m[2].replace(',', '.'));
    const weighed = /\d+[.,]\d+\s*(kg|lb)|@/i.test(name) && !/[a-z]{4,}/i.test(name.replace(/kg|lb/gi, ''));
    if ((weighed || !/[a-z]{3,}/i.test(name)) && pending) name = pending;
    pending = null;
    name = name.replace(/^\d{5,}\s*/, '').replace(/\s+\d+[.,]\d+\s*(kg|lb).*$/i, '').replace(/[^\w &'%/-]/g, '').trim();
    if (!/[a-z]{2,}/i.test(name) || price <= 0 || price > 300) return;
    items.push({ name, price });
  });
  if (total == null && items.length) total = Math.round(items.reduce((a, x) => a + x.price, 0) * 100) / 100;
  return { items, total };
}
function openScan() {
  openSheet(`<h2>Scan a receipt</h2><p class="sub">Snap or pick a photo of a grocery receipt. It's read right here on the phone — nothing is uploaded — and you check the matches before anything changes.</p>
    <label class="btn primary block" style="margin-top:14px;cursor:pointer">${svg('camera')}Take or choose a photo<input type="file" id="rcIn" accept="image/*" hidden></label>
    <p class="small muted" style="margin-top:10px">The first scan downloads the reader (about 6 MB, once). After that it works offline. Flat, bright photos read best.</p>
    <div id="rcProg" class="rcprog" hidden><div class="lbl" id="rcMsg">Reading…</div><div class="cm-bar"><i id="rcBar" style="width:5%"></i></div></div>
    <div class="foot"><button class="btn" data-close>Cancel</button></div>`, (b) => {
    $('#rcIn', b).onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      $('#rcProg', b).hidden = false;
      const msg = (t, p) => { const m = $('#rcMsg'); const bar = $('#rcBar'); if (m) m.textContent = t; if (bar && p != null) bar.style.width = Math.max(5, Math.round(p * 100)) + '%'; };
      try {
        msg('Getting the photo ready…', 0.05);
        const canvas = await prepImage(file);
        const w = await getOCR((m) => { if (m.status === 'recognizing text') msg('Reading the receipt…', 0.3 + (m.progress || 0) * 0.7); else msg(String(m.status || 'Loading').replace(/^./, (c) => c.toUpperCase()) + '…', (m.progress || 0) * 0.3); });
        const { data } = await w.recognize(canvas);
        ui.lastOCR = data.text || '';
        const parsed = parseReceipt(ui.lastOCR);
        if (!parsed.items.length) { msg("Couldn't find any items — try a flatter, brighter photo.", 1); return; }
        openReceiptReview(parsed);
      } catch (err) { ocrWorker = null; msg("The reader couldn't load. Open the app once with internet so it can download, then try again.", 1); }
    };
  });
}
function openReceiptReview(parsed) {
  const catMap = pantryCatalog();
  Object.values(state.grocery).forEach((g) => { if (!catMap[g.key]) catMap[g.key] = { key: g.key, name: g.name, cat: g.cat, recipes: [] }; });
  const catalog = Object.values(catMap).sort((a, b) => a.name.localeCompare(b.name));
  const rows = parsed.items.map((it) => ({ ...it, key: matchReceiptName(it.name, catalog), on: true }));
  const jumpNote = (r) => { const prev = r.on && priceJump(r.key, r.price); return prev ? `Up from ${money(prev.price, true)} last time` : ''; };
  const opts = (sel) => `<option value="">— not in our pantry —</option>${catalog.map((c) => `<option value="${esc(c.key)}" ${c.key === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}`;
  openSheet(`<h2>Check the receipt</h2><p class="sub">Fix anything the reader got wrong. Untick lines to skip them. ${rows.filter((r) => r.key).length} of ${rows.length} matched.</p>
    <div class="rclist">${rows.map((r, i) => `<div class="rcrow ${r.on ? '' : 'off'}"><label class="rcck"><input type="checkbox" ${r.on ? 'checked' : ''} data-on="${i}" aria-label="Include"></label>
      <div class="rcmain"><input class="rcname" data-name="${i}" value="${esc(r.name)}" aria-label="Item"><select data-key="${i}" aria-label="Matches">${opts(r.key)}</select></div>
      <input class="numin rcprice" data-price="${i}" type="number" inputmode="decimal" step="0.01" value="${r.price.toFixed(2)}" aria-label="Price"><span class="rcjump" data-jump="${i}">${jumpNote(r)}</span></div>`).join('')}</div>
    <div class="setrow"><span class="l"><b>Receipt total</b><span>From the TOTAL line</span></span><input class="numin" id="rcTotal" type="number" inputmode="decimal" step="0.01" style="width:96px" value="${parsed.total != null ? parsed.total.toFixed(2) : ''}"></div>
    <label class="setrow"><span class="l"><b>Add the total to the budget</b><span>As “Grocery receipt” today</span></span><span class="switch"><input type="checkbox" id="rcBud" checked><i></i></span></label>
    <p class="small muted" style="margin-top:8px">Saving marks matched items “Have lots” in the Pantry, ticks them off the grocery list and remembers the prices as ${esc(storeName())} prices for cost estimates.</p>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="rcSave">Save receipt</button></div>`, (b) => {
    $$('[data-on]', b).forEach((x) => (x.onchange = () => { rows[x.dataset.on].on = x.checked; x.closest('.rcrow').classList.toggle('off', !x.checked); }));
    const flag = (i) => { $(`[data-jump="${i}"]`, b).textContent = jumpNote(rows[i]); };
    $$('[data-key]', b).forEach((x) => (x.onchange = () => { rows[x.dataset.key].key = x.value || null; flag(x.dataset.key); }));
    $$('[data-name]', b).forEach((x) => (x.oninput = () => { rows[x.dataset.name].name = x.value; }));
    $$('[data-price]', b).forEach((x) => (x.oninput = () => { rows[x.dataset.price].price = parseFloat(x.value) || 0; flag(x.dataset.price); }));
    $('#rcSave', b).onclick = () => {
      const snap = JSON.stringify(state);
      let stocked = 0, ticked = 0, priced = 0, jumped = 0;
      rows.filter((r) => r.on && r.key).forEach((r) => {
        const c = catMap[r.key];
        state.pantry[r.key] = { ...(state.pantry[r.key] || { name: c.name, cat: c.cat }), level: 'lots', at: now() }; stocked++;
        Object.values(state.grocery).forEach((g) => { if (g.key === r.key && !g.checked) { g.checked = true; g.at = now(); g.checkedAt = now(); g.checkedBy = state.profile.me; ticked++; } });
        if (r.price > 0) { const pr = Math.round(r.price * 100) / 100; if (priceJump(r.key, pr)) jumped++; logPrice(r.key, pr, r.name); state.prices[r.key] = { price: pr, at: now(), date: todayISO(), src: 'receipt', name: r.name }; rememberStorePrice(r.key, pr, r.name, 'receipt'); priced++; }
      });
      const tot = parseFloat($('#rcTotal', b).value);
      if ($('#rcBud', b).checked && tot > 0) { const id = uid(); state.cooked[id] = { id, recipeId: 'receipt', title: 'Grocery receipt', date: todayISO(), amount: Math.round(tot * 100) / 100, estimate: false, by: state.profile.me, at: now(), receipt: true, lines: rows.filter((r) => r.on).length }; }
      save(); closeSheet(); router();
      toast(`Saved · ${stocked} stocked · ${ticked} ticked off · ${priced} prices${jumped ? ` · ${jumped} went up` : ''}`, 'Undo', () => { state = JSON.parse(snap); save(); router(); });
    };
  });
}

// ---------------------------------------------------------------- cook mode (#3, #4, #5, #30)
const cookTimers = []; let timerTick = null; let cookSession = null;
const fmtSec = (sec) => Math.floor(sec / 60) + ':' + pad2(sec % 60);
function ensureTick() {
  if (timerTick) return;
  timerTick = setInterval(() => {
    let changed = false;
    for (let k = cookTimers.length - 1; k >= 0; k--) {
      const t = cookTimers[k]; t.left = Math.max(0, Math.round((t.end - now()) / 1000));
      if (t.left <= 0) { cookTimers.splice(k, 1); changed = true; alarmStart(t.label ? `Time to ${t.label.replace(/^Start/, 'start')}` : `${t.dish} · step ${t.step + 1}`); speak(t.label ? `Time to ${t.label}.` : `Timer done. ${t.dish}, step ${t.step + 1}.`); }
    }
    $$('[data-tleft]').forEach((el) => { const t = cookTimers.find((x) => x.id === el.dataset.tleft); if (t) el.textContent = fmtSec(t.left); });
    if (changed && cookSession && !$('#cook').hidden) cookSession.redraw();
    if (!cookTimers.length) { clearInterval(timerTick); timerTick = null; }
  }, 1000);
}
// update 11: read-aloud uses the most natural English voice on the phone — Siri, then Premium / Enhanced / neural
// voices, then the regular ones (Canadian, then US, then UK/AU); iOS novelty voices are never picked. The list loads
// late on iOS, so it is re-ranked when voices change.
let VOICE = undefined;
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
function bestVoice() {
  if (VOICE !== undefined) return VOICE;
  let list = []; try { list = speechSynthesis.getVoices() || []; } catch (e) {}
  const score = (v) => { const n = (v.name + ' ' + v.voiceURI).toLowerCase(); const l = (v.lang || '').replace('_', '-');
    if (!/^en/i.test(l) || NOVELTY.test(v.name)) return -1;
    return (/siri/.test(n) ? 100 : 0) + (/premium/.test(n) ? 80 : 0) + (/enhanced/.test(n) ? 60 : 0) + (/neural|natural/.test(n) ? 50 : 0)
      + (/\b(ava|zoe|evan|nathan|samantha|allison|susan|tom|serena|daniel|karen|moira|tessa|nicky|aaron|joelle|noelle)\b/.test(n) ? 20 : 0)
      + ({ 'en-CA': 15, 'en-US': 10, 'en-GB': 8, 'en-AU': 6 }[l] || 0) + (v.localService ? 5 : 0); };
  const best = list.map((v) => [score(v), v]).filter(([sc]) => sc >= 0).sort((a, b) => b[0] - a[0])[0];
  VOICE = best ? best[1] : null; if (!list.length) VOICE = undefined; // not loaded yet: try again next time
  return VOICE || null;
}
if ('speechSynthesis' in window) try { speechSynthesis.addEventListener('voiceschanged', () => { VOICE = undefined; }); } catch (e) {}
function speak(text) {
  if (!('speechSynthesis' in window) || !(cookSession && cookSession.read)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const v = bestVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-CA'; u.rate = 0.98; speechSynthesis.speak(u); } catch (e) {}
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// update 12.5: pick up where we left off. Steps ticked in cook mode (or on the page) in the last 12 hours, with some left,
// reopen cook mode on the first unticked step. Read-only on state.checks (which cook mode already writes).
// update 12.6, cook together. A recipe's "together" string gives each step (as written, Classic) a lane: A = the main
// cook (the protein, at the stove), B = sides and prep, * = both. Level extra steps are for both. A recipe edited to
// different steps, our own recipes and one-pot dishes have no lanes, so cook together isn't offered there.
function togetherLanes(r) {
  if (!r || r.custom || typeof r.together !== 'string') return null;
  if (r.edited && state.edits[r.id] && state.edits[r.id].steps) return null;
  return r.together;
}
const mainCook = () => (state.settings.togetherMain === 'Faith' ? 'Faith' : 'Corey');
const otherOf = (n) => (n === 'Corey' ? 'Faith' : 'Corey');
const me2 = () => (state.profile.me === 'Faith' ? 'Faith' : 'Corey');
function laneOwner(r, i) { const l = (togetherLanes(r) || '')[i]; return l === 'A' ? mainCook() : l === 'B' ? otherOf(mainCook()) : 'both'; }
function laneWho(r, i, who) { const o = laneOwner(r, i); return o === 'both' ? 'both' : o === who ? 'mine' : 'other'; }
// update 12.6: how long a dish keeps (Health Canada: fridge within 2 hours, leftovers 2–4 days, reheat to 74°C;
// freezer times from the USDA FoodKeeper ranges), and which of our other recipes go great with it
// update 13.1: cookies and bars can keep on the counter (k.room) and may skip the fridge line; k.thaw overrides the
// reheat-to-74°C thaw line for things served cold (cranberry sauce, Nanaimo bars)
function keepsHTML(k) {
  return `<details class="keeps"><summary>How long it keeps</summary><ul class="kp">
    ${k.room ? `<li><b>Counter</b><span>${esc(k.room)}</span></li>` : ''}
    ${k.fridge ? `<li><b>Fridge</b><span>${esc(k.fridge)} in a sealed container — into the fridge within 2 hours of ${k.room ? 'baking' : 'cooking'}</span></li>` : ''}
    <li><b>Freezer</b><span>${k.freezer ? `${esc(k.freezer)} — ${esc(k.note)}` : `Not recommended — ${esc(k.note)}`}</span></li>
    ${k.freezer ? `<li><b>Thaw</b><span>${esc(k.thaw || 'Overnight in the fridge, then reheat until steaming hot, 74°C (165°F) in the centre')}</span></li>` : ''}</ul>
    <p class="small muted">Times from Health Canada and the USDA FoodKeeper.</p></details>`;
}
// 2.0 #32: the recipe's family tree — the blend or sauce it shares with our other recipes, drawn as branches
function familyTreeHTML(id) {
  if (!SAUCES) return ''; const ok = (x) => x && x !== id && summary(x) && !state.hidden[x];
  const fams = [];
  const bi = SAUCES.blendIn || {}; const mine = bi[id];
  const kids = Object.keys(bi).filter((x) => bi[x][0] === id && ok(x));
  if (kids.length) fams.push({ root: id, name: 'Made with this blend', kids: kids.map((x) => [x, bi[x][1]]) });
  else if (mine && summary(mine[0])) fams.push({ root: mine[0], name: 'Our blend', kids: Object.keys(bi).filter((x) => bi[x][0] === mine[0] && (x === id || ok(x))).map((x) => [x, bi[x][1]]) });
  SAUCES.sauces.forEach((sc) => { const ids = [...new Set([...Object.keys(sc.at || {}), ...(sc.used || [])])]; if (!ids.includes(id)) return; const k = ids.filter((x) => x === id || ok(x)); if (k.length > 1) fams.push({ sauce: sc, name: sc.name, kids: k.map((x) => [x, (sc.at || {})[x] ? 'the ' + sc.at[x] : 'with ' + sc.name]) }); });
  if (!fams.length) return '';
  const node = (x, why, me) => { const t = summary(x); return `<a class="fnode${me ? ' me' : ''}" href="#/r/${x}"${me ? ' aria-current="page"' : ''}><b>${esc(t.title)}</b>${why ? `<small>${esc(why)}</small>` : ''}</a>`; };
  return `<div class="sec"><div class="sec-title">The family tree</div>${fams.slice(0, 2).map((f) => `<div class="ftree">
    <div class="froot">${f.root ? node(f.root, f.name, f.root === id) : `<span class="fnode sauce"><b>${esc(f.name)}</b><small>shared sauce</small></span>`}</div>
    <div class="fkids">${f.kids.slice(0, 6).map(([x, why]) => node(x, why, x === id)).join('')}</div></div>`).join('')}</div>`;
}
function pairsHTML(r, skip) {
  const ps = (r.pairs || []).map(([id, why]) => [summary(id), why]).filter(([x]) => x && !state.hidden[x.id] && x.id !== skip);
  if (!ps.length) return '';
  return `<div class="sec"><div class="sec-title">Goes great with</div><div class="pairs">${ps.map(([x, why]) => `<a class="pair" href="#/r/${x.id}"><span class="pim">${x.image ? img(thumb(x.image), '') : ''}</span><span class="ptx"><b>${esc(x.title)}</b><span class="hand">${esc(why)}</span></span></a>`).join('')}</div>
    <p class="small muted" style="margin-top:6px">Cooking both? Start one in cook mode, then “+ Cook a second dish” keeps both sets of steps and timers together.</p></div>`;
}
function cookResumeAt(id, r) {
  const ck = state.checks[id]; if (!ck || !ck.at || now() - ck.at > 12 * 3600e3 || !r || !r.steps) return 0;
  const i = r.steps.findIndex((_, k) => !ck.s[k]);
  return i > 0 ? i : 0;
}
function openCook(r, s, f) {
  const el = $('#cook');
  if (cookSession && cookSession.s0 && cookSession.s0.id === s.id && !el.hidden) return;
  const prefs = state.settings.cook || {};
  // update 12.6: candlelight also on Fancy (the Fancy level, or a recipe marked for Fancy night), not only date-night dishes
  const isDate = (rr) => ((rr.tags || {}).occasion || []).includes('date-night') || rr.lvl === 'fancy' || (!!rr.id && isFancyNight(rr.id));
  const at0 = cookResumeAt(s.id, r);
  const sess = cookSession = { s0: s, t0: now(), from0: !at0, dishes: [{ r, s, f, i: at0 }], cur: 0, showIngs: false, read: false, hands: false, rec: null, candle: isDate(r) && prefs.candle !== false, together: false, who: me2(), prep: !at0 && state.settings.mise !== false && !!(r.groups || []).length };
  document.body.classList.add('cooking');
  if (state.settings.awake !== false) lockScreen().then((ok) => { const a = $('.awake', el); if (a) a.textContent = ok ? 'Screen will stay awake while cooking' : 'Tip: turn off auto-lock while cooking'; });
  const D = () => sess.dishes[sess.cur];
  const short = (t) => (t.length > 20 ? t.split(' ').slice(0, 3).join(' ') : t);
  const stepSpeech = () => { const d = D(); const st = d.r.steps[d.i]; const u = stepUses(d.r, st, d.f); return `Step ${d.i + 1}. ${st.title}. ${tempText(st.text).replace(/°C/g, ' degrees Celsius').replace(/°F/g, ' degrees Fahrenheit')}${u.length ? ' You need: ' + u.join(', ') + '.' : ''}`; };
  const pending = () => sess.dishes.findIndex((x, k) => k !== sess.cur && !x.done);
  // update 12.6, cook together: each step belongs to the main cook (A), the sides-and-prep cook (B) or both (*)
  const tog = (d) => !!(sess.together && togetherLanes(d.r));
  const mine = (d, i) => !tog(d) || laneWho(d.r, i, sess.who) !== 'other';
  const nextMine = (d, from, dir) => { for (let j = from + dir; j >= 0 && j < d.r.steps.length; j += dir) if (mine(d, j)) return j; return -1; };
  const move = (dir) => {
    const d = D();
    if (tog(d)) {
      const j = nextMine(d, d.i, dir);
      if (dir < 0) { if (j < 0) return; d.i = j; sess.showIngs = false; buzz(12); draw(); speak(stepSpeech()); return; }
      if (j >= 0) { const ck = state.checks[d.s.id] || (state.checks[d.s.id] = { i: {}, s: {} }); ck.s[d.i] = 1; ck.at = now(); save(); d.i = j; sess.showIngs = false; buzz(12); draw(); speak(stepSpeech()); return; }
      d.i = d.r.steps.length - 1; // our last step done: finish like the last step
    }
    if (dir > 0) {
      const ck = state.checks[d.s.id] || (state.checks[d.s.id] = { i: {}, s: {} }); ck.s[d.i] = 1; ck.at = now(); save();
      if (d.i === d.r.steps.length - 1) {
        d.done = true;
        const nxt = pending();
        if (nxt >= 0) { sess.cur = nxt; sess.showIngs = false; buzz(12); draw(); speak(stepSpeech()); return; }
        const mins = Math.round((now() - sess.t0) / 6e4);
        close(); toast(sess.from0 && mins >= 5 && sess.dishes.length < 2 ? `Enjoy dinner ♥ · ${mins} min at the stove` : 'Enjoy dinner ♥', 'Mark as cooked', () => $('#cookedBtn') && $('#cookedBtn').click()); return;
      }
      d.i++;
    } else { if (d.i === 0) return; d.i--; }
    sess.showIngs = false; buzz(12); draw(); speak(stepSpeech());
  };
  const startRec = () => {
    if (!SR) return false;
    try {
      const rec = new SR(); rec.lang = 'en-CA'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = (e) => {
        const t = e.results[e.results.length - 1][0].transcript.toLowerCase();
        if (/\b(next|forward|continue)\b/.test(t)) move(1);
        else if (/\b(back|previous)\b/.test(t)) move(-1);
        else if (/\b(repeat|again|read)\b/.test(t)) { const was = sess.read; sess.read = true; speak(stepSpeech()); sess.read = was; }
      };
      rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { sess.rec = null; toast('Mic not allowed — big tap zones are on instead'); draw(); } };
      rec.onend = () => { if (sess.hands && sess.rec === rec && !el.hidden) { try { rec.start(); } catch (e) {} } };
      rec.start(); sess.rec = rec; return true;
    } catch (e) { sess.rec = null; return false; }
  };
  const stopRec = () => { const r0 = sess.rec; sess.rec = null; if (r0) { try { r0.stop(); } catch (e) {} } };
  function draw() {
    const d = D(); const rr = d.r; const st = rr.steps[d.i]; const tg = tog(d); const nm = tg ? nextMine(d, d.i, 1) : d.i + 1; const last = d.i === rr.steps.length - 1 || nm < 0;
    const uses = stepUses(rr, st, d.f);
    const myT = cookTimers.find((t) => t.rid === d.s.id && t.step === d.i);
    const others = cookTimers.filter((t) => t !== myT);
    const more = last && pending() >= 0;
    el.classList.toggle('candle', !!sess.candle && isDate(rr)); el.classList.toggle('hands', !!sess.hands); el.classList.toggle('night', nightOn(sess) && !(sess.candle && isDate(rr))); // 2.0 #65
    // same step redrawn (read aloud, timer, ingredients, candle...): keep the step text where it was scrolled to
    if (sess.prep) { miseDraw(el, sess, d, close, draw); return; }
    const pos = `${d.s.id}:${d.i}`, cb0 = $('.cbody', el), keepY = cb0 && el.dataset.pos === pos ? cb0.scrollTop : 0; el.dataset.pos = pos;
    el.innerHTML = `<div class="ctop"><button class="iconbtn" id="cClose" aria-label="Close">${svg('close')}</button><div class="cstep">STEP ${d.i + 1} OF ${rr.steps.length}</div>
        <div class="ctools">${'speechSynthesis' in window ? `<button class="iconbtn ${sess.read ? 'on' : ''}" id="cRead" aria-label="Read aloud" aria-pressed="${sess.read}">${svg('speaker')}</button>` : ''}<button class="iconbtn ${sess.hands ? 'on' : ''}" id="cHands" aria-label="Hands-free" aria-pressed="${sess.hands}">${svg('mic')}</button>${isDate(rr) ? `<button class="iconbtn ${sess.candle ? 'on' : ''}" id="cCandle" aria-label="Candle light" aria-pressed="${sess.candle}">${svg('candle')}</button>` : ''}<button class="iconbtn" id="cMusic" aria-label="Kitchen playlist">${svg('music')}</button><button class="iconbtn ${sess.showIngs ? 'on' : ''}" id="cIngs" aria-label="Ingredients">${svg('cart')}</button></div></div>
      ${sess.dishes.length > 1 ? `<div class="dishes">${sess.dishes.map((x, k) => `<button data-dish="${k}" class="${k === sess.cur ? 'on' : ''}">${esc(short(x.r.title))}<small>${x.done ? 'done ✓' : 'step ' + (x.i + 1) + '/' + x.r.steps.length}</small></button>`).join('')}</div>` : ''}
      ${alignHTML(sess)}
      ${tg ? `<div class="tgbar"><span class="tgk">${svg('users')}Together</span><div class="tgseg">${['Corey', 'Faith'].map((n) => `<button data-tw="${n}" class="${sess.who === n ? 'on' : ''}" aria-pressed="${sess.who === n}">${n}</button>`).join('')}</div><button class="linkbtn" id="cTgSwap">Swap jobs</button><button class="iconbtn" id="cTgOff" aria-label="Stop cooking together">${svg('close')}</button></div><p class="tgjobs">${mainCook()}: the mains · ${otherOf(mainCook())}: sides &amp; prep</p>` : ''}
      <div class="prog" id="cProg" role="group" aria-label="Jump to a step">${rr.steps.map((_, k) => `<i class="${k <= d.i ? 'on' : ''}${tg && !mine(d, k) ? ' oth' : ''}"></i>`).join('')}</div>
      <div class="cbody" id="cBody">${sess.showIngs ? `<div class="k">INGREDIENTS · ${esc(rr.title.toUpperCase())}</div><div class="ings">${rr.groups.map((g) => (g.name ? `<div class="k" style="margin-top:12px">${esc(g.name.toUpperCase())}</div>` : '') + g.items.map((it) => `<div>• ${ingLine(it, d.f, false)}</div>`).join('')).join('')}</div>${state.notes[d.s.id] ? `<div class="k" style="margin-top:16px">OUR NOTES</div><p class="cnotes">${esc(state.notes[d.s.id])}</p>` : ''}`
        : `<div class="k">${esc(rr.title.toUpperCase())}</div>${tg ? `<div class="tgwho ${laneOwner(rr, d.i) === 'both' ? 'both' : ''}">${laneOwner(rr, d.i) === 'both' ? 'Both of you' : esc(laneOwner(rr, d.i)) + '’s step'}</div>` : ''}<div class="chead24"><div class="cfolio" aria-hidden="true"><b>${d.i + 1}</b><span>of ${rr.steps.length}</span></div><h2>${fic(stepKey(st.title, st.text), 'fic st')}${esc(st.title)}</h2></div>${tg ? (() => { const o = otherOf(sess.who); let j = -1; for (let k = d.i + 1; k < rr.steps.length && j < 0; k++) if (laneOwner(rr, k) === o) j = k; if (j < 0) for (let k = d.i - 1; k >= 0 && j < 0; k--) if (laneOwner(rr, k) === o) j = k; return j >= 0 && laneOwner(rr, d.i) !== 'both' ? `<p class="tgmean">Meanwhile, ${o}: <b>${esc(rr.steps[j].title)}</b></p>` : ''; })() : ''}${d.i === 0 && state.notes[d.s.id] ? `<p class="cnotes">${svg('edit')}${esc(state.notes[d.s.id])}</p>` : ''}${uses.length ? `<div class="ck24">You need</div><div class="cuses">${(st.uses || []).map((ref) => { const t = stepUses(rr, { uses: [ref] }, d.f)[0]; return t ? `<button class="use ${ui.used && ui.used[d.s.id] && ui.used[d.s.id][ref] ? 'on' : ''}" data-use="${esc(ref)}">${(() => { const it = itemAt(rr, ref); return it ? itemIc(it) : ''; })()}${esc(t)}</button>` : ''; }).join('')}</div>` : ''}<p>${tx(st.text)}</p>${st.lvNote ? `<p class="lvstep">${esc(st.lvNote)}</p>` : ''}
        ${st.timer ? `<button class="timer ${myT ? 'run' : ''}" id="cTimer">${svg('timer')}<span id="cTimerTxt" ${myT ? `data-tleft="${myT.id}"` : ''}>${myT ? fmtSec(myT.left) : 'Start ' + st.timer + ' min timer'}</span></button><button class="linkbtn csound" id="cSound">${svg('speaker')}Alarm: ${esc((CHIMES[state.settings.chime] || CHIMES.bell)[0])}</button>${myT && myT.left > 180 ? waitTip(rr, d.i) : ''}` : ''}`}
        ${sess.showIngs ? '' : `${stepArt(st, true)}${stepPhotoHTML(d.s.id, d.i)}<button class="rescue" id="cRescue">${svg('heart')}<span>Something going wrong? We can fix it</span></button>`}
        ${sess.hands ? `<p class="handshint">${sess.rec ? 'Listening — say “next”, “back” or “repeat”. ' : ''}Tap anywhere on the right for next, the left for back.</p>` : ''}</div>
      ${!sess.showIngs && !last ? `<div class="cnext"><span>NEXT · ${nm + 1}</span><b>${fic(stepKey(rr.steps[nm].title, rr.steps[nm].text), 'fic st')}${esc(rr.steps[nm].title)}</b></div>` : ''}
      ${others.length ? `<div class="ttray">${others.map((t) => `<button data-tgo="${t.id}"><b data-tleft="${t.id}">${fmtSec(t.left)}</b><span>${t.label ? esc(short(t.label)) : esc(short(t.dish)) + ' · step ' + (t.step + 1)}</span></button>`).join('')}</div>` : ''}
      <div class="cnav"><button class="btn" id="cPrev" ${d.i === 0 ? 'disabled style="opacity:.35"' : ''}>Back</button><button class="btn gold" id="cNext">${last ? (more ? 'Next dish' : 'Done ♥') : 'Next step'}</button></div>
      <div class="cfoot"><span class="cfl"><button class="linkbtn" id="cNight" aria-pressed="${nightOn(sess)}">${svg('moon')}${nightOn(sess) ? 'Night light on' : 'Night light'}</button>${sess.dishes.length < 2 ? `<button class="linkbtn" id="cAdd">${svg('plus')}Second dish</button>` : ''}${togetherLanes(rr) && !tg ? `<button class="linkbtn" id="cTg">${svg('users')}Cook together</button>` : ''}</span><span class="awake">${wakeLock ? 'Screen stays awake' : ''}</span></div>`;
    if (keepY && $('.cbody', el)) $('.cbody', el).scrollTop = keepY;
    $('#cClose', el).onclick = close;
    $('#cIngs', el).onclick = () => { sess.showIngs = !sess.showIngs; draw(); };
    $('#cPrev', el).onclick = () => move(-1);
    // update 12.5: tap the progress bar to jump straight to a step (no ticks change)
    $('#cProg', el).onclick = (e) => { const b = e.currentTarget.getBoundingClientRect(); const k = Math.max(0, Math.min(rr.steps.length - 1, Math.floor(((e.clientX - b.left) / b.width) * rr.steps.length))); if (k === d.i) return; d.i = k; sess.showIngs = false; buzz(8); draw(); speak(stepSpeech()); };
    $('#cNext', el).onclick = () => move(1);
    if ($('#cRead', el)) $('#cRead', el).onclick = () => { sess.read = !sess.read; if (sess.read) speak(stepSpeech()); else { try { speechSynthesis.cancel(); } catch (e) {} } draw(); };
    $('#cHands', el).onclick = () => {
      sess.hands = !sess.hands;
      if (sess.hands) { const ok = startRec(); toast(ok ? 'Hands-free on — say “next” or “back”, or tap the sides' : 'Voice isn\'t available here — big tap zones are on'); }
      else stopRec();
      draw();
    };
    if ($('#cCandle', el)) $('#cCandle', el).onclick = () => { sess.candle = !sess.candle; state.settings.cook = { ...(state.settings.cook || {}), candle: sess.candle }; save(); draw(); };
    $$('[data-dish]', el).forEach((b) => (b.onclick = () => { sess.cur = +b.dataset.dish; sess.showIngs = false; draw(); }));
    $$('[data-tgo]', el).forEach((b) => (b.onclick = () => { const t = cookTimers.find((x) => x.id === b.dataset.tgo); if (!t) return; const k = sess.dishes.findIndex((x) => x.s.id === t.rid); if (k >= 0) { sess.cur = k; sess.dishes[k].i = t.step; sess.dishes[k].done = false; sess.showIngs = false; draw(); } }));
    if ($('#cAdd', el)) $('#cAdd', el).onclick = pickSecond;
    if ($('#cTg', el)) $('#cTg', el).onclick = () => { sess.together = true; if (!mine(d, d.i)) { const j = nextMine(d, d.i, 1); if (j >= 0) d.i = j; } buzz(8); draw(); toast(`Cooking together — ${sess.who}’s steps on this phone`); };
    if ($('#cTgOff', el)) $('#cTgOff', el).onclick = () => { sess.together = false; draw(); };
    if ($('#cTgSwap', el)) $('#cTgSwap', el).onclick = () => { state.settings.togetherMain = otherOf(mainCook()); save(); if (!mine(d, d.i)) { const j = nextMine(d, d.i, 1); if (j >= 0) d.i = j; } draw(); };
    $$('[data-tw]', el).forEach((b) => (b.onclick = () => { sess.who = b.dataset.tw; if (!mine(d, d.i)) { const j = nextMine(d, d.i, 1); if (j < 0) { const k = nextMine(d, d.i, -1); if (k >= 0) d.i = k; } else d.i = j; } draw(); }));
    $('#cMusic', el).onclick = openPlaylist;
    $('#cNight', el).onclick = () => { sess.night = !nightOn(sess); draw(); };
    if ($('#cRescue', el)) $('#cRescue', el).onclick = () => openRescue(rr);
    if ($('#cStPh', el)) { $('#cStPh', el).onclick = (e) => e.stopPropagation(); $('#cStPh input', el).onchange = (e) => shrinkPhoto(e.target.files[0], 520, 0, 0.66).then((data) => { const m = state.stepPhotos || (state.stepPhotos = {}); (m[d.s.id] || (m[d.s.id] = {}))[d.i] = { data, date: todayISO() }; save(); draw(); toast('Saved for next time ♥'); }).catch(() => toast("Couldn't read that photo")); }
    if ($('#cAlign', el)) $('#cAlign', el).onclick = () => { startAlign(sess); draw(); };
    $$('.use', el).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); useIngredient(d.r, d.s.id, b.dataset.use, b); }));
    if ($('#cSound', el)) $('#cSound', el).onclick = () => { nextChime(); draw(); };
    const tb = $('#cTimer', el);
    if (tb) tb.onclick = () => {
      if (myT) { cookTimers.splice(cookTimers.indexOf(myT), 1); draw(); return; }
      cookTimers.push({ id: uid(), rid: d.s.id, dish: rr.title, step: d.i, left: st.timer * 60, end: now() + st.timer * 6e4 }); ensureTick(); draw();
    };
    const body = $('#cBody', el);
    if (sess.hands) body.onclick = (e) => { if (e.target.closest('button,a,input')) return; move(e.clientX / window.innerWidth < 0.38 ? -1 : 1); };
  }
  sess.redraw = draw;
  function pickSecond() {
    const list = visibleRecipes().filter((x) => x.id !== s.id);
    openSheet(`<h2>Cook a second dish</h2><p class="sub">Switch between both recipes here — all the timers keep running together.</p>
      <div class="rlist" style="margin-top:10px">${list.map((x) => `<button class="rcard pick2" data-p2="${x.id}"><div class="im">${x.image ? img(thumb(x.image), x.title) : placeholderArt(x)}</div><div><div class="num">${esc(recipeTag(x))}</div><div class="t">${esc(x.title)}</div><div class="meta"><b>${x.price}</b><span>${x.total} min</span></div></div></button>`).join('')}</div>
      <div class="foot"><button class="btn" data-close>Cancel</button></div>`, (b) => {
      $$('[data-p2]', b).forEach((btn) => (btn.onclick = async () => {
        const s2 = summary(btn.dataset.p2); const r2 = s2 && (await getRecipe(s2.id)); if (!r2) return;
        const f2 = (state.servings[s2.id] || r2.servings || 4) / (r2.servings || 4);
        sess.dishes.push({ r: r2, s: s2, f: f2, i: 0 }); sess.cur = 1; sess.showIngs = false; closeSheet(); draw(); toast(`Cooking ${short(r2.title)} too`);
      }));
    });
  }
  let sx = null;
  el.ontouchstart = (e) => { sx = e.touches[0].clientX; };
  el.ontouchend = (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 70) move(dx < 0 ? 1 : -1); };
  function close() {
    el.hidden = true; stopRec(); sess.hands = false; try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    document.body.classList.remove('cooking'); el.classList.remove('candle', 'hands');
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    cookSession = null;
    if (cookTimers.length) toast(`${cookTimers.length} timer${cookTimers.length === 1 ? '' : 's'} still running — they'll beep when done`);
    if (location.hash === '#/r/' + s.id) viewRecipe(s.id);
  }
  draw(); el.hidden = false;
}

// ================================================================ update 3 (Nov 2026) — quality of life, us, Acura
ICON.paw = '<ellipse cx="12" cy="15.6" rx="4.4" ry="3.7"/><ellipse cx="6.3" cy="10.2" rx="1.8" ry="2.4" transform="rotate(-22 6.3 10.2)"/><ellipse cx="9.7" cy="6.5" rx="1.8" ry="2.5"/><ellipse cx="14.3" cy="6.5" rx="1.8" ry="2.5"/><ellipse cx="17.7" cy="10.2" rx="1.8" ry="2.4" transform="rotate(22 17.7 10.2)"/>';
ICON.bone = '<path d="M6.5 9.2a2.3 2.3 0 1 0-2.9 2.8 2.3 2.3 0 1 0 2.9 2.8h11a2.3 2.3 0 1 0 2.9-2.8 2.3 2.3 0 1 0-2.9-2.8z"/>';
ICON.hat = '<path d="M7 14.5c-2.3-.4-4-2.3-4-4.6a4.6 4.6 0 0 1 5.3-4.6A4.7 4.7 0 0 1 12 3.5a4.7 4.7 0 0 1 3.7 1.8A4.6 4.6 0 0 1 21 9.9c0 2.3-1.7 4.2-4 4.6V20H7z"/><path d="M7 17h10"/>';
ICON.flame = '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.4-5.3 3.6-8 .4 1.7 1.3 2.8 2.4 3.4.2-2.6 1.5-5.1 3.4-6.8-.2 2.6.9 4.4 2.2 6.1 1.1 1.4 1.4 3 1.4 4.6C18.5 18.1 15.9 21 12 21z"/>';
ICON.music = '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>';
ICON.coin = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/>';
ICON.jar = '<path d="M8 3.5h8M7 6.5h10M7.5 6.5c-1.6 1.2-2.5 2.8-2.5 5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-6.5c0-2.2-.9-3.8-2.5-5"/><path d="M12 11.6c-.7-1.2-2.8-1-2.8.7 0 1.5 2.8 3.1 2.8 3.1s2.8-1.6 2.8-3.1c0-1.7-2.1-1.9-2.8-.7z"/>';
ICON.calendar = '<rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>';
ICON.medal = '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 3.5l2.2 6M15.5 3.5l-2.2 6M12 12.2l.8 1.6 1.7.2-1.3 1.2.4 1.7-1.6-.9-1.6.9.4-1.7-1.3-1.2 1.7-.2z"/>';
ICON.more = '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>';
ICON.pumpkin = '<path d="M12 7c-1.2-.9-3.6-1.2-5.4.2C4.2 9 4 13.6 5.6 16.4 7 19 9.6 19.6 12 18.6c2.4 1 5 .4 6.4-2.2 1.6-2.8 1.4-7.4-1-9.2C15.6 5.8 13.2 6.1 12 7z"/><path d="M12 7c.2-1.4.9-2.6 2.2-3.3M12 7c-1.4 2.6-1.4 8.6 0 11.6"/>';
ICON.dice2 = ICON.dice;
ICON.edit = '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>';
ICON.mute = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>';
ICON.lamp = '<path d="M8 4h8l3 7H5z"/><path d="M12 11v8M8 20h8"/><path d="M10 14.5c.6.6 1.3.9 2 .9"/>';
ICON.bowl = '<path d="M3.5 11.5h17l-1.6 6.2a2 2 0 0 1-1.9 1.5H7a2 2 0 0 1-1.9-1.5z"/><path d="M8 11.5c0-2 1.8-3.4 4-3.4s4 1.4 4 3.4"/>';

// ---------------------------------------------------------------- scroll container helpers (#4: fixed app shell)
const vY = () => { const v = $('#view'); return v ? v.scrollTop : 0; };
function vTo(y) { const v = $('#view'); if (v) v.scrollTop = y || 0; }

// ---------------------------------------------------------------- sheets (#1): locked background, inner scroll, drag to dismiss
let sheetCloseT = null, sheetOpenT = null;
const SHEET_IN = 'transform .44s cubic-bezier(.25,1.1,.4,1)' /* 2.0 #48: lands like paper, with the smallest settle */, SHEET_OUT = 'transform .24s cubic-bezier(.4,0,.9,.6)';
// 2.4 part 2: every sheet gets the same head: the title and its line under it framed together, a small ornament,
// and a round × in the corner (sheets always closed by Cancel/Close or a tap outside; now there's one obvious way)
function sheetHead(b) {
  const h = b.firstElementChild; if (!h || h.tagName !== 'H2' || $('.shead24', b)) return;
  const hd = document.createElement('header'); hd.className = 'shead24'; b.insertBefore(hd, h); hd.appendChild(h);
  const sub = hd.nextElementSibling; if (sub && sub.classList.contains('sub')) hd.appendChild(sub);
  if (!$('[data-close].sx24', b)) hd.insertAdjacentHTML('afterbegin', `<button class="sx24" type="button" data-close aria-label="Close">${svg('close')}</button>`);
}
function openSheet(html, mount) {
  const w = $('#sheetWrap'); const sh = $('.sheet', w); const scrim = $('.sheet-scrim', w);
  const fresh = w.hidden; clearTimeout(sheetCloseT); sheetCloseT = null; w.classList.remove('closing');
  runSheetExit(); sh.classList.remove('ideas-sheet'); $('#sheetBody').innerHTML = html;
  document.body.classList.add('sheet-open');
  sh.scrollTop = 0;
  if (mount) mount($('#sheetBody'));
  markLoaded(sh);
  if (fresh && !reducedMotion()) {
    // start fully below the screen, then glide up on the compositor (transform + opacity only, no layout)
    sh.style.transition = 'none'; sh.style.transform = 'translate3d(0,100%,0)'; scrim.style.transition = 'none'; scrim.style.opacity = '0';
    w.hidden = false; void sh.offsetHeight;
    sh.style.transition = SHEET_IN; sh.style.transform = 'translate3d(0,0,0)'; scrim.style.transition = 'opacity .3s ease'; scrim.style.opacity = '1';
    clearTimeout(sheetOpenT); sheetOpenT = setTimeout(() => { if (!w.classList.contains('closing') && !w.hidden) { sh.style.transition = ''; sh.style.transform = ''; scrim.style.transition = ''; scrim.style.opacity = ''; } }, 400);
  } else {
    w.hidden = false;
    if (!fresh && sh.style.transform && !reducedMotion()) { sh.style.transition = SHEET_IN; sh.style.transform = ''; scrim.style.transition = 'opacity .3s ease'; scrim.style.opacity = ''; }
    else { sh.style.transition = ''; sh.style.transform = ''; scrim.style.transition = ''; scrim.style.opacity = ''; }
  }
}
// round 2 #8: a sheet can hold a choice until it closes (sheetExit runs once, after the sheet has slid away)
let sheetExit = null;
function runSheetExit() { const fx = sheetExit; sheetExit = null; if (fx) fx(); }
function finishCloseSheet() {
  const w = $('#sheetWrap'); const sh = $('.sheet', w); const scrim = $('.sheet-scrim', w);
  clearTimeout(sheetCloseT); clearTimeout(sheetOpenT); sheetCloseT = null;
  const was = !w.hidden;
  w.hidden = true; w.classList.remove('closing'); sh.classList.remove('ideas-sheet'); $('#sheetBody').innerHTML = '';
  sh.style.transform = ''; sh.style.transition = ''; scrim.style.opacity = ''; scrim.style.transition = '';
  document.body.classList.remove('sheet-open');
  runSheetExit();
  if (was) setTimeout(maybeApplyUpdate, 450);
}
function closeSheet(instant) {
  const w = $('#sheetWrap'); if (w.hidden) return;
  if (instant === true || reducedMotion()) { finishCloseSheet(); return; }
  if (w.classList.contains('closing')) return;
  const sh = $('.sheet', w); const scrim = $('.sheet-scrim', w);
  w.classList.add('closing'); clearTimeout(sheetOpenT);
  sh.style.transition = SHEET_OUT; sh.style.transform = 'translate3d(0,100%,0)'; scrim.style.transition = 'opacity .24s ease'; scrim.style.opacity = '0';
  sheetCloseT = setTimeout(finishCloseSheet, 250);
}
function slideSheetAway() { closeSheet(); }
(function sheetGestures() {
  const w = $('#sheetWrap'); const sh = $('.sheet', w); const scrim = $('.sheet-scrim', w);
  let y0 = null, t0 = 0, dy = 0, drag = false, fromGrip = false;
  // the scrim never scrolls anything behind it
  scrim.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  sh.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || $('#sheetWrap').classList.contains('closing')) { y0 = null; return; }
    clearTimeout(sheetOpenT); sh.style.transition = ''; scrim.style.transition = '';
    y0 = e.touches[0].clientY; t0 = now(); dy = 0; drag = false;
    const r = sh.getBoundingClientRect();
    fromGrip = !!e.target.closest('.sheet-grip') || y0 - r.top < 34;
  }, { passive: true });
  sh.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    const atTop = sh.scrollTop <= 0;
    if (!drag && dy > 6 && (fromGrip || atTop) && !e.target.closest('input[type=range],.hrow,.wheel')) drag = true;
    if (drag) {
      e.preventDefault();
      const d = Math.max(0, dy);
      sh.style.transition = 'none'; sh.style.transform = `translateY(${d}px)`;
      scrim.style.opacity = String(Math.max(0.15, 1 - d / 420));
    } else if (atTop && dy > 0) {
      e.preventDefault(); // no rubber-band pull of the page behind
    } else if (sh.scrollHeight <= sh.clientHeight + 1) {
      e.preventDefault(); // nothing to scroll inside: don't let it chain to the page
    }
  }, { passive: false });
  sh.addEventListener('touchend', () => {
    if (y0 == null) return;
    const v = dy / Math.max(1, now() - t0); y0 = null;
    if (!drag) return; drag = false;
    if (dy > 120 || (dy > 40 && v > 0.55)) { const sc = $('.sheet-scrim', w); sh.style.transition = SHEET_OUT; sc.style.transition = 'opacity .24s ease'; closeSheet(); }
    else { sh.style.transition = 'transform .26s cubic-bezier(.32,.72,0,1)'; sh.style.transform = ''; scrim.style.transition = 'opacity .26s ease'; scrim.style.opacity = ''; }
  }, { passive: true });
})();

// ---------------------------------------------------------------- auto-update (#2)
let swReg = null; let updatePending = false;
const hadController = !!('serviceWorker' in navigator && navigator.serviceWorker.controller);
function safeToReload() {
  const ae = document.activeElement;
  return $('#cook').hidden && $('#sheetWrap').hidden && $('#welcome').hidden && !cookTimers.length
    && !(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) && !document.body.classList.contains('printing');
}
// A new version is applied only while the app is in the background (or on the next launch, which the new service
// worker already serves). Reloading while it's on screen replays the splash and redraws every word, which looks
// like a flash/jolt right after opening or returning to the app (Update 8.2).
function maybeApplyUpdate() {
  if (!updatePending || document.visibilityState !== 'hidden' || !safeToReload()) return;
  updatePending = false;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  try { sessionStorage.setItem('ok-updated', '1'); sessionStorage.setItem('ok-scroll', JSON.stringify({ h: location.hash, y: vY() })); } catch (e) {}
  location.reload();
}
function initSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  // 2.2.1: register once the page has loaded, so a first-ever install (which saves every picture for offline) never
  // competes with the pictures on the screen you just opened
  const reg0 = () => navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then((reg) => {
    swReg = reg; reg.update().catch(() => {});
    setInterval(() => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); }, 20 * 60e3);
  }).catch(() => {});
  if (document.readyState === 'complete') reg0(); else addEventListener('load', reg0, { once: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadController) return; updatePending = true; maybeApplyUpdate(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { if (swReg) swReg.update().catch(() => {}); } // check only
    else maybeApplyUpdate(); // reload quietly while the app is in the background
  });
}

// ---------------------------------------------------------------- screen fit: iPhone home-screen app geometry
// Two kinds of home-screen install. Old ones (black-translucent, until re-added): on iOS 26+ the page is drawn from
// the top of the screen but the viewport ends one status bar short of the bottom (the 'strip'); detected by a top
// safe area equal to that gap -> html.strip, the 6.1 layout. New ones (solid status bar, Update 8): the view starts
// below the status bar and reaches the bottom edge (top safe area 0, bottom 34) -> html.solid. The css block
// "iPhone home-screen fit" explains both. A browser tab gets neither.
const FIT = {};
function fitScreen() {
  const r = document.documentElement;
  const vv = window.visualViewport; if (vv && vv.height < window.innerHeight - 90) return; // keyboard up: keep last fit
  let pr = $('#fitProbe'); if (!pr) { pr = document.createElement('div'); pr.id = 'fitProbe'; pr.setAttribute('aria-hidden', 'true'); document.body.appendChild(pr); }
  const cs = getComputedStyle(pr); const sat = parseFloat(cs.paddingTop) || 0, sab = parseFloat(cs.paddingBottom) || 0;
  const sa = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  const portrait = window.innerHeight >= window.innerWidth;
  const sh = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const gap = Math.round(sh - window.innerHeight);
  const strip = sa && portrait && sat >= 20 && Math.abs(gap - sat) <= 3 ? gap : 0;
  // one fixed layout, no switch (an old 'ourkitchen.fit' key from update 5 is simply ignored, never deleted).
  // The shell never grows into the strip: iOS draws and hit-tests nothing below the viewport there (see app.css).
  r.classList.toggle('sa', sa); r.classList.toggle('strip', strip > 0);
  // solid status bar (installs from Update 8 on): the view reaches the bottom edge, with the home indicator inside it
  r.classList.toggle('solid', sa && !strip && sab > 0);
  Object.assign(FIT, { sa, screen: sh, view: window.innerHeight, w: window.innerWidth, sat, sab, gap, strip });
}
fitScreen();
window.addEventListener('resize', () => setTimeout(fitScreen, 60));
window.addEventListener('orientationchange', () => setTimeout(fitScreen, 300));
window.addEventListener('pageshow', fitScreen); window.addEventListener('load', fitScreen);
document.fonts && document.fonts.ready && document.fonts.ready.then(fitScreen);

// ---------------------------------------------------------------- keyboard never covers inputs (#8)
if (window.visualViewport) {
  const vv = window.visualViewport;
  const onvv = () => { const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)); document.documentElement.style.setProperty('--kb', kb + 'px'); document.body.classList.toggle('kb', kb > 90); };
  vv.addEventListener('resize', onvv); vv.addEventListener('scroll', onvv);
}
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (!t.matches || !t.matches('input:not([type=checkbox]):not([type=range]):not([type=file]):not([type=radio]),textarea,select')) return;
  setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch (x) {} }, 330);
});

// ---------------------------------------------------------------- swipe from the left edge to go back (#6)
(function edgeBack() {
  let sx = null, sy = 0, on = false; const ind = $('#edge');
  const canBack = () => TAB_ROOTS[location.hash || '#/'] === undefined && $('#sheetWrap').hidden && $('#cook').hidden && $('#welcome').hidden;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return; const t = e.touches[0];
    if (t.clientX > 24 || !canBack()) { sx = null; return; }
    sx = t.clientX; sy = t.clientY; on = false;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (sx == null) return; const t = e.touches[0]; const dx = t.clientX - sx; const dy = t.clientY - sy;
    if (!on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sx = null; return; } if (dx > 12) on = true; }
    if (on) { e.preventDefault(); const p = Math.min(1, dx / 110); ind.style.opacity = String(p); ind.classList.toggle('go', dx > 90); $('#view').style.transform = `translateX(${Math.min(dx * 0.3, 36)}px)`; }
  }, { passive: false });
  document.addEventListener('touchend', (e) => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    ind.style.opacity = '0'; ind.classList.remove('go'); $('#view').style.transform = '';
    if (on && dx > 90) { const b = $('#backBtn'); if (b) b.click(); else history.back(); }
    on = false;
  }, { passive: true });
})();

// ---------------------------------------------------------------- pull to refresh on Home (#11)
(function pullToRefresh() {
  const v = $('#view'); const ind = $('#ptr'); let y0 = null, x0 = 0, d = 0, on = false, busy = false;
  v.addEventListener('touchstart', (e) => { if (busy || (location.hash || '#/') !== '#/' || v.scrollTop > 0 || !$('#sheetWrap').hidden || e.touches.length !== 1) { y0 = null; return; } y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; d = 0; on = false; }, { passive: true });
  v.addEventListener('touchmove', (e) => {
    if (y0 == null) return; d = e.touches[0].clientY - y0;
    // update 11.0: only a clearly vertical pull refreshes — a sideways swipe (e.g. on Tonight's pick) that drifts down
    // used to pull the page down and could refresh Home mid-swipe (the scroll + blue flash)
    if (!on && Math.abs(e.touches[0].clientX - x0) > Math.abs(d) * 0.8 && Math.abs(e.touches[0].clientX - x0) > 6) { y0 = null; return; }
    if (!on && e.target.closest && e.target.closest('.pick-card') && Math.abs(e.touches[0].clientX - x0) > 4) { y0 = null; return; }
    if (d <= 0 || v.scrollTop > 0) { if (on) { ind.style.transform = ''; v.style.transform = ''; } on = false; return; }
    if (d > 8) { on = true; e.preventDefault(); const p = Math.min(d * 0.45, 84); ind.style.transform = `translateY(${p}px)`; ind.classList.toggle('ready', p >= 62); v.style.transform = `translateY(${p * 0.55}px)`; }
  }, { passive: false });
  v.addEventListener('touchend', async () => {
    if (y0 == null) return; y0 = null; const ready = ind.classList.contains('ready');
    v.style.transition = 'transform .25s ease'; v.style.transform = ''; setTimeout(() => { v.style.transition = ''; }, 260);
    if (!on) return; on = false;
    if (!ready) { ind.style.transform = ''; return; }
    busy = true; ind.classList.add('spin'); ind.style.transform = 'translateY(54px)';
    await refreshAll();
    ind.classList.remove('spin', 'ready'); ind.style.transform = ''; busy = false;
  }, { passive: true });
})();
async function refreshAll() {
  const t = now();
  try { if (swReg) swReg.update().catch(() => {}); WX = null; await Promise.all([loadIndex(), loadPrices(), loadWeather(), loadSauces()]); } catch (e) {}
  await new Promise((r) => setTimeout(r, Math.max(0, 600 - (now() - t))));
  if ((location.hash || '#/') === '#/') { ui.pick = null; viewHome(); }
  toast(navigator.onLine === false ? "You're offline — showing what's saved" : 'All fresh ♥');
}

// ---------------------------------------------------------------- long-press a recipe card (#12)
(function longPress() {
  let t = null, sx = 0, sy = 0, fired = false;
  const cardOf = (el) => el && el.closest && el.closest('a[href^="#/r/"]:not(.btn)');
  document.addEventListener('touchstart', (e) => {
    const c = cardOf(e.target); if (!c || c.closest('#sheetWrap,#cook')) return;
    fired = false; const p = e.touches[0]; sx = p.clientX; sy = p.clientY; clearTimeout(t);
    t = setTimeout(() => { t = null; fired = true; buzz(15); tapSound(); openCardMenu(c.getAttribute('href').slice(4)); }, 480);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => { if (!t) return; const p = e.touches[0]; if (Math.abs(p.clientX - sx) > 9 || Math.abs(p.clientY - sy) > 9) { clearTimeout(t); t = null; } }, { passive: true });
  // after a long-press opens the menu, swallow the synthetic click so it can't land on the new sheet's scrim
  document.addEventListener('touchend', (e) => { clearTimeout(t); t = null; if (fired) { fired = false; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  document.addEventListener('click', (e) => { if (fired && cardOf(e.target)) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  document.addEventListener('contextmenu', (e) => { const c = cardOf(e.target); if (c && !c.closest('#sheetWrap,#cook')) { e.preventDefault(); openCardMenu(c.getAttribute('href').slice(4)); } });
})();
function openCardMenu(id) {
  const s = summary(id); if (!s) return;
  const fav = !!state.favourites[id]; const planned = tonightPlan() && tonightPlan().recipeId === id;
  openSheet(`<div class="cmhead">${s.image ? `<div class="im">${img(thumb(s.image), '')}</div>` : ''}<div><div class="num">${esc(recipeTag(s))}</div><b>${esc(s.title)}</b>${nickLine(id)}</div></div>
    <div class="menu">
      <button data-a="fav">${svg('heart')}<span>${fav ? 'Remove from favourites' : 'Add to favourites'}</span></button>
      <button data-a="list">${svg('cart')}<span>Add to grocery list</span></button>
      <button data-a="plan">${svg('clock')}<span>${planned ? "It's tonight's plan ✓" : 'Plan it for tonight'}</span></button>
      <a href="#/r/${id}">${svg('chevR')}<span>Open recipe</span></a>
      <a href="#/add/${id}">${svg('edit')}<span>Edit recipe</span></a>
      <button data-a="hide">${svg('eyeoff')}<span>Hide meal</span></button>
      <button data-a="del" class="mdanger">${svg('trash')}<span>Delete meal</span></button></div>`, (b) => {
    $$('[data-a]', b).forEach((x) => (x.onclick = async () => {
      const a = x.dataset.a;
      if (a === 'fav') { closeSheet(); toggleFav(id); router(); }
      else if (a === 'list') { const r = await getRecipe(id); if (!r) return; const f = (state.servings[id] || r.servings || 4) / (r.servings || 4); openMissing(r, s, f); }
      else if (a === 'plan') { closeSheet(); setTonight(id); }
      else if (a === 'hide') { closeSheet(); state.hidden[id] = now(); save(); router(); toast('Hidden from your lists', 'Undo', () => { delete state.hidden[id]; save(); router(); }); }
      else if (a === 'del') askDeleteRecipe(id);
    }));
  });
}

// ---------------------------------------------------------------- screen transitions (#15) + shimmer placeholders (#16)
function animateView(dir) {
  const v = $('#view'); v.classList.remove('vin-fwd', 'vin-back', 'vin-tab');
  if (reducedMotion()) return;
  void v.offsetWidth; v.classList.add('vin-' + dir);
  // drop the class once the enter animation is done so later partial updates never animate
  clearTimeout(animateView.t); animateView.t = setTimeout(() => v.classList.remove('vin-fwd', 'vin-back', 'vin-tab'), 420);
}
const LOADED = new Set();
document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG') { t.classList.add('ld'); LOADED.add(t.getAttribute('src')); } }, true);
document.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG') t.classList.add('ld'); }, true);
function markLoaded(root) { $$('img', root).forEach((i) => { if ((i.complete && i.naturalWidth) || LOADED.has(i.getAttribute('src'))) { i.classList.add('ld'); i.loading = 'eager'; } }); }
function skeletonRecipe(s) {
  return `<div class="skel" aria-busy="true"><div class="r-head"><div class="sk sk-k"></div><div class="sk sk-h"></div><div class="sk sk-h2"></div></div>
    <div class="hero"><div class="tile">${s && s.image ? img(s.image, '') : ''}</div></div>
    <div class="stats"><div class="sk sk-b"></div><div class="sk sk-b"></div><div class="sk sk-b"></div></div>
    <div class="wrap">${'<div class="sk sk-line"></div>'.repeat(7)}</div></div>`;
}

// ---------------------------------------------------------------- sounds (#21, #42)
let AUD = null; let AUD_OUT = null; let toneBoost = 1; // toneBoost > 1 while the timer alarm rings (update 9 #99)
function actx() {
  try {
    if (!AUD) {
      AUD = new (window.AudioContext || window.webkitAudioContext)();
      // a compressor in front of the speaker lets the alarm play loud without clipping when tones overlap
      AUD_OUT = AUD.createDynamicsCompressor(); AUD_OUT.threshold.value = -14; AUD_OUT.knee.value = 8; AUD_OUT.ratio.value = 6; AUD_OUT.connect(AUD.destination);
    }
    // resume() rejects when no audio device can start (e.g. another app holds it); stay silent instead of throwing
    if (AUD.state === 'suspended') AUD.resume().catch(() => {});
  } catch (e) { AUD = null; }
  return AUD;
}
function tone(freq, start, dur, vol = 0.16, type = 'sine') {
  const c = actx(); if (!c) return;
  vol = Math.min(0.95, vol * toneBoost * (state.settings.volume > 0 ? state.settings.volume : 1));
  const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.value = freq; o.connect(g); g.connect(AUD_OUT || c.destination);
  const t = c.currentTime + start; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t); o.stop(t + dur + 0.05);
}
// update 9: the four picks first (bell, kitchen ding, chimes, soft melody); older picks stay so saved settings keep working.
// Bell and ding get struck-metal overtones so they cut through kitchen noise.
const CHIMES = {
  bell: ['Bell', () => [[1046.5, 0], [1318.5, 0.22], [1568, 0.44]].forEach(([f, t]) => { tone(f, t, 1.6, 0.16); tone(f * 2.76, t, 0.5, 0.035); })],
  ding: ['Kitchen ding', () => { tone(1567.98, 0, 1.9, 0.18); tone(3135.96, 0, 0.8, 0.05); tone(4703.9, 0, 0.3, 0.02); }],
  chimes: ['Chimes', () => [1174.66, 1567.98, 1318.51, 1760, 1396.91, 2093].forEach((f, i) => tone(f, i * 0.17, 1.8, 0.1, 'triangle'))],
  melody: ['Soft melody', () => [[523.25, 0, 0.45], [659.25, 0.3, 0.45], [783.99, 0.6, 0.45], [880, 0.9, 0.5], [783.99, 1.3, 0.9]].forEach(([f, t, d]) => { tone(f, t, d, 0.15, 'triangle'); tone(f / 2, t, d, 0.05); })],
  classic: ['Classic beep', () => [0, 0.35, 0.7].forEach((t) => tone(880, t, 0.3, 0.2))],
  marimba: ['Marimba', () => [[523.25, 0], [659.25, 0.14], [783.99, 0.28], [1046.5, 0.42]].forEach(([f, t]) => tone(f, t, 0.55, 0.2, 'triangle'))],
  harp: ['Gentle harp', () => [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => tone(f, i * 0.11, 1.3, 0.11, 'triangle'))],
  // the 2.0 update: five more, built like the real thing (a wind-up timer's bell, a wooden spoon, two glasses, a kettle, a music box)
  eggtimer: ['Egg timer', () => { for (let i = 0; i < 14; i++) { tone(2637, i * 0.06, 0.09, 0.12); tone(2637 * 2.4, i * 0.06, 0.04, 0.03); } }],
  spoon: ['Wooden spoon', () => [0, 0.2, 0.4].forEach((t) => { tone(420, t, 0.11, 0.3, 'triangle'); tone(980, t, 0.05, 0.08); })],
  clink: ['Glass clink', () => [[2093, 0], [2489, 0.16]].forEach(([f, t]) => { tone(f, t, 1.4, 0.12); tone(f * 2.32, t, 0.6, 0.04); tone(f * 3.9, t, 0.25, 0.015); })],
  kettle: ['Kettle whistle', () => { const c = actx(); if (!c) return; const o = c.createOscillator(); const g = c.createGain(); o.type = 'sine'; const t = c.currentTime;
    o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(2300, t + 1.1); o.frequency.setValueAtTime(2300, t + 1.8);
    const v = Math.min(0.95, 0.12 * toneBoost * (state.settings.volume > 0 ? state.settings.volume : 1));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.4); g.gain.setValueAtTime(v, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(g); g.connect(AUD_OUT || c.destination); o.start(t); o.stop(t + 2.05); }],
  musicbox: ['Music box', () => [[1318.5, 0], [1568, 0.22], [1760, 0.44], [1568, 0.66], [2093, 0.88]].forEach(([f, t]) => { tone(f, t, 1.1, 0.1); tone(f * 3, t, 0.3, 0.02); })],
};
function playChime(k) { try { (CHIMES[k] || CHIMES.classic)[1](); } catch (e) {} }
// ---------------------------------------------------------------- update 9 #99: louder timer alarm with a gentle on-screen pulse
// Rings the chosen sound every 2.6 s (boosted ×3 through the compressor) until Stop, or ~30 s. iOS: while it rings the
// audio session is 'playback' so the silent switch doesn't mute it (Safari 16.4+); sound only plays while the app is open.
const ALARM_RINGS = 12; let ALARM = null;
function alarmStart(label) {
  alarmStop();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  const k = state.settings.chime || 'bell'; let n = 0;
  const ring = () => { toneBoost = 3; playChime(k); toneBoost = 1; if (navigator.vibrate) navigator.vibrate([240, 120, 240]); if (++n >= ALARM_RINGS) alarmStop(); };
  const el = document.createElement('div'); el.id = 'alarm'; el.setAttribute('role', 'alert');
  el.innerHTML = `<span class="al-ic">${svg('timer')}</span><span class="al-t"><b>Timer done</b><small>${esc(label)}</small></span><button class="btn sm gold" id="alStop">Stop</button>`;
  document.body.appendChild(el); $('#alStop', el).onclick = alarmStop;
  ALARM = { iv: setInterval(ring, 2600), el }; ring();
}
function alarmStop() {
  if (!ALARM) return;
  clearInterval(ALARM.iv); ALARM.el.remove(); ALARM = null;
  try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {}
}
function nextChime() { const ks = Object.keys(CHIMES); const k = ks[(ks.indexOf(state.settings.chime || 'bell') + 1) % ks.length]; state.settings.chime = k; save(); actx(); playChime(k); }
function tapSound() { if (state.settings.sounds) tone(1900, 0, 0.045, 0.045); }
// 2.0 #105: soft, realistic kitchen sounds, made from filtered noise (only with Gentle sounds on, which starts off):
// a wooden spoon tap on a tick, a jar lid on opening a sauce, a page flutter on a chapter
let NOISE = null;
function noiseBuf(c) { if (NOISE) return NOISE; const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.6), c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (NOISE = b); }
function kSound(kind) {
  if (!state.settings.sounds) return; const c = actx(); if (!c) return;
  const vol = state.settings.volume > 0 ? state.settings.volume : 1; const t = c.currentTime + 0.005; const out = AUD_OUT || c.destination;
  const burst = (start, dur, f, q, v, type = 'bandpass') => {
    const s = c.createBufferSource(); s.buffer = noiseBuf(c); const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t + start); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * vol), t + start + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t + start, Math.random() * 0.3); s.stop(t + start + dur + 0.02);
  };
  if (kind === 'spoon') { burst(0, 0.06, 900, 6, 0.22); tone(420, 0, 0.08, 0.05, 'triangle'); }
  else if (kind === 'lid') { burst(0, 0.16, 2600, 1.2, 0.05, 'highpass'); tone(1850, 0.15, 0.32, 0.03); tone(2780, 0.15, 0.22, 0.018); }
  else if (kind === 'page') { for (let i = 0; i < 4; i++) burst(i * 0.045, 0.07, 3200 - i * 300, 0.8, 0.05 - i * 0.008); }
}
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.btn,.chip,.iconbtn,#tabbar a,.seg button,.segtext button,.checklist li,.bone')) { actx(); if (e.target.closest('.checklist li') && !e.target.closest('button')) kSound('spoon'); else tapSound(); } }, true);

// ---------------------------------------------------------------- undo memory + shake to undo (#29)
let lastUndo = null;
let shakeOn = false; let shakeTimes = [];
function onMotion(e) {
  const a = e.acceleration; const g = e.accelerationIncludingGravity;
  let mag = 0;
  if (a && a.x != null) mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
  else if (g && g.x != null) mag = Math.abs(Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z) - 9.81);
  if (mag < 13) return;
  const t = now(); shakeTimes = shakeTimes.filter((x) => t - x < 900); shakeTimes.push(t);
  if (shakeTimes.length >= 3) { shakeTimes = []; shakeUndo(); }
}
function shakeUndo() {
  if (!lastUndo || now() - lastUndo.at > 20000) return;
  const f = lastUndo.fn; lastUndo = null; $('#toast').classList.remove('show'); f(); setTimeout(() => toast('Undone ↶ (shake)'), 50);
}
function enableShake(fromTap) {
  if (typeof DeviceMotionEvent === 'undefined') return Promise.resolve(false);
  const on = () => { if (!shakeOn) { window.addEventListener('devicemotion', onMotion); shakeOn = true; } return true; };
  if (typeof DeviceMotionEvent.requestPermission === 'function') {
    if (!fromTap) return Promise.resolve(false);
    return DeviceMotionEvent.requestPermission().then((p) => (p === 'granted' ? on() : false)).catch(() => false);
  }
  return Promise.resolve(on());
}

// ---------------------------------------------------------------- confetti (#22)
function confetti() {
  if (reducedMotion()) return;
  const w = document.createElement('div'); w.className = 'confetti'; w.setAttribute('aria-hidden', 'true');
  const cols = ['#C9A24A', '#3E5A9E', '#7A4A96', '#4A3A8C', '#D9BC72', '#F6F0E4', '#222A5C'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('i');
    p.style.cssText = `left:${46 + Math.random() * 8}%;background:${cols[i % cols.length]};--dx:${((Math.random() * 2 - 1) * 170).toFixed(0)}px;--dy:${(-(180 + Math.random() * 260)).toFixed(0)}px;--r:${(Math.random() * 900 - 450).toFixed(0)}deg;animation-delay:${(Math.random() * 0.15).toFixed(2)}s;width:${(5 + Math.random() * 5).toFixed(1)}px;height:${(7 + Math.random() * 7).toFixed(1)}px`;
    w.appendChild(p);
  }
  document.body.appendChild(w); setTimeout(() => w.remove(), 2400);
}

// ---------------------------------------------------------------- chef hats (#43), dates
function hat(who, size = 16) {
  if (!who) return '';
  const one = (n) => `<svg class="hat ${n === 'Faith' ? 'f' : 'c'}" viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${n}"><title>${n}</title>${ICON.hat}</svg>`;
  return `<span class="hats">${who === 'Both' ? one('Corey') + one('Faith') : one(who)}</span>`;
}
const isoOf = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const dateOf = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const addDaysISO = (iso, n) => { const d = dateOf(iso); d.setDate(d.getDate() + n); return isoOf(d); };
function dayWord(iso, future) {
  const n = daysSince(iso);
  if (n === 0) return 'today';
  if (n === 1) return 'yesterday';
  if (n === -1) return 'tomorrow';
  if (Math.abs(n) < 7) return dateOf(iso).toLocaleDateString('en-CA', { weekday: 'long' });
  return dateOf(iso).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
}
const longDate = (iso) => dateOf(iso).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' });
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

// ---------------------------------------------------------------- sorting (#41)
const SORTS = [['book', 'Book order'], ['quick', 'Quickest'], ['cheap', 'Cheapest'], ['most', 'Most cooked']];
function cookCounts() { const m = {}; realDinners().forEach((c) => { m[c.recipeId] = (m[c.recipeId] || 0) + 1; }); return m; }
function sortRecipes(list) {
  const s = ui.sort || 'book'; const l = list.slice();
  if (s === 'quick') l.sort((a, b) => a.total - b.total || a.cost - b.cost);
  else if (s === 'cheap') l.sort((a, b) => a.cost - b.cost || a.total - b.total);
  else if (s === 'most') { const m = cookCounts(); l.sort((a, b) => (m[b.id] || 0) - (m[a.id] || 0) || a.title.localeCompare(b.title)); }
  return l;
}
function sortChips() { return `<div class="sortrow" role="group" aria-label="Sort">${SORTS.map(([k, n]) => `<button class="${(ui.sort || 'book') === k ? 'on' : ''}" data-sort="${k}">${n}</button>`).join('')}</div>`; }
function bindSort(redraw) { $$('[data-sort]').forEach((b) => (b.onclick = () => { ui.sort = b.dataset.sort; ui.sorted = true; redraw(); })); }
// 2.0 #101: each chapter's hero ingredient, drawn close up (assets/hero/<slug>.webp), under the chapter divider
const HERO_ART = ['chicken', 'pasta-italian', 'beef-turkey', 'steak-pork', 'seafood', 'takeout-at-home', 'comfort-soups', 'breakfast', 'spice-blends'];
// 2.4 part 2: a chapter "at a glance" card under the opener: how many we've cooked (a ring), typical time, price
// range, our most-made dish here, and All / Tried / Not yet chips that filter the list (display only)
function chapterGlance(all, cc, tf) {
  if (all.length < 2) return '';
  const tried = all.filter((r) => cc[r.id]).length; const pct = Math.round((tried / all.length) * 100);
  const mins = all.map((r) => r.total).filter(Boolean).sort((a, b) => a - b); const mid = mins.length ? mins[Math.floor(mins.length / 2)] : 0;
  const costs = all.map((r) => r.cost).filter((x) => x > 0); const lo = costs.length ? Math.min(...costs) : 0, hi = costs.length ? Math.max(...costs) : 0;
  const top = all.filter((r) => cc[r.id]).sort((a, b) => cc[b.id] - cc[a.id])[0];
  const R = 22, C = 2 * Math.PI * R;
  return `<div class="chg24"><div class="cg-ring"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="${R}" class="cg-bg"/><circle cx="27" cy="27" r="${R}" class="cg-fg" stroke-dasharray="${((pct / 100) * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 27 27)"/></svg><b>${tried}<small>/${all.length}</small></b></div>
    <div class="cg-facts"><div class="cg-k">This chapter at a glance</div><div class="cg-l">${tried ? `${tried} cooked · ${all.length - tried} still to try` : 'Nothing cooked here yet'}</div>
      <div class="cg-row">${mid ? `<span>${svg('clock')}~${mid} min</span>` : ''}${costs.length ? `<span>${svg('coin')}${money(lo)}${hi > lo ? '–' + money(hi) : ''}</span>` : ''}</div>
      ${top ? `<a class="cg-top" href="#/r/${top.id}">${svg('heart')}Our most made: <b>${esc(top.title)}</b> ×${cc[top.id]}</a>` : ''}</div>
    <div class="cg-tabs" role="group" aria-label="Show">${[['all', 'All'], ['yes', 'Tried'], ['no', 'Not yet']].map(([k, n]) => `<button class="${tf === k ? 'on' : ''}" data-ctry="${k}" aria-pressed="${tf === k}">${n}</button>`).join('')}</div></div>`;
}
function viewCategory(slugName) {
  if (slugName === HOLIDAY_CAT) { go('#/holidays'); return; }
  const c = catOf(slugName);
  setTop({ title: esc(c.name.toUpperCase()), back: '#/' });
  const all = sortRecipes(visibleRecipes().filter((r) => r.category === slugName).sort((a, b) => a.num - b.num));
  const cc = cookCounts(); const tf = ui.catTry && ui.catTry[0] === slugName ? ui.catTry[1] : 'all';
  const items = tf === 'all' ? all : all.filter((r) => (tf === 'yes') === !!cc[r.id]);
  // update 10: each category opens on a chapter divider (the first page of its flip order, see turnList)
  const ci = bookCats().findIndex((x) => x.slug === slugName) + 1;
  render(`<div class="wrap"><div class="chapter">${openerArt(slugName)}<div class="ch-k">Chapter ${roman(ci || 1)}</div>${ORN}
    <h1 class="ch-t">${esc(c.name)}</h1>
    <p class="ch-s">${catNoun(c, items.length)}</p>${ORN}</div>
    ${HERO_ART.includes(slugName) ? `<figure class="herox">${img('assets/hero/' + slugName + '.webp', '')}</figure>` : ''}
    ${chapterGlance(all, cc, tf)}
    ${all.length > 1 ? sortChips() : ''}
    <div class="rlist" style="margin-top:14px">${items.map(rcard).join('') || (all.length ? emptyCard('plate', tf === 'no' ? 'We’ve cooked them all' : 'Nothing cooked here yet', tf === 'no' ? 'Every recipe in this chapter has been made at least once ♥' : 'Pick one and make it the first.') : '<div class="empty">No recipes here yet.</div>')}</div></div>`);
  bindSort(() => viewCategory(slugName));
  $$('[data-ctry]').forEach((b) => (b.onclick = () => { ui.catTry = [slugName, b.dataset.ctry]; ui.sorted = true; viewCategory(slugName); })); setInk(slugName); if (!ui.sorted) kSound('page'); ui.sorted = false;
}

// update 14.0: the holiday recipes page lists every holiday, the one in season (or coming next) first
function holidaySections(items) {
  const fmt = (d) => d.toLocaleDateString('en-CA', { month: 'long', day: 'numeric' }); const on = holidaysOn();
  return HOLIDAYS.map(([k, name, note]) => [k, name, note, holidayStart(k)]).sort((a, b) => a[3] - b[3]).map(([k, name, note, st]) => { const list = items.filter((r) => holidayOf(r) === k);
    return list.length ? `<div class="sec"><div class="sec-title">${name}<span class="act">${list.length}</span></div><p class="small muted xm-note">${note} ${on.includes(k) ? 'In season now.' : `Its tab opens ${fmt(st)}.`}</p>${list.some((r) => courseOf(r).includes('main')) && list.length > 2 ? `<button class="btn sm ghost hm-btn" data-hmenu="${k}">${svg('calendar')}Build a ${esc(name)} menu</button>` : ''}<div class="hgrid">${list.map(holTile).join('')}</div></div>` : ''; }).join('');
}
// ---------------------------------------------------------------- tonight's plan (#31)
function tonightPlan() { const t = state.tonight; return t && t.date === todayISO() && summary(t.recipeId) && !state.hidden[t.recipeId] ? t : null; }
function eatTime(t) { const [h, m] = ((t && t.eatAt) || state.settings.dinnerAt || '18:30').split(':').map(Number); const d = new Date(); d.setHours(h, m || 0, 0, 0); return d; }
function startTime(s, t) { return new Date(eatTime(t) - ((s.total || 30) + 5) * 6e4); }
function setTonight(id, quiet) {
  const prev = state.tonight;
  state.tonight = { date: todayISO(), recipeId: id, by: state.profile.me || null, eatAt: (prev && prev.date === todayISO() && prev.eatAt) || state.settings.dinnerAt || '18:30', at: now() };
  save();
  if (!quiet) toast(`Tonight: ${summary(id).title} ♥`, 'Undo', () => { state.tonight = prev || null; save(); router(); });
  if ((location.hash || '#/') === '#/') { viewHome(); }
}
function openEatAt() {
  const t = tonightPlan(); const s = t && summary(t.recipeId); if (!s) return;
  const v = t.eatAt || state.settings.dinnerAt || '18:30';
  openSheet(`<h2>When do we eat?</h2><p class="sub">${esc(s.title)} takes about ${s.total} minutes — we'll tell you when to start.</p>
    <div class="field"><label for="eatIn">Dinner time</label><input id="eatIn" type="time" value="${v}"></div>
    <div class="chips" style="margin-top:4px">${['17:30', '18:00', '18:30', '19:00', '19:30'].map((x) => `<button class="chip ${x === v ? 'on' : ''}" data-eat="${x}">${fmtTime(eatTime({ eatAt: x }))}</button>`).join('')}</div>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="eatOk">Save</button></div>`, (b) => {
    $$('[data-eat]', b).forEach((c) => (c.onclick = () => { $('#eatIn', b).value = c.dataset.eat; $$('[data-eat]', b).forEach((x) => x.classList.toggle('on', x === c)); }));
    $('#eatOk', b).onclick = () => { state.tonight.eatAt = $('#eatIn', b).value || v; save(); closeSheet(); viewHome(); };
  });
}
function tonightCard(t) {
  const s = summary(t.recipeId); const st = startTime(s, t); const eat = eatTime(t);
  const done = realDinners().some((c) => c.recipeId === t.recipeId && c.date === todayISO());
  const mins = Math.round((st - now()) / 6e4);
  const when = done ? 'Dinner\'s done — well cooked, you two ♥' : mins > 90 ? `Start cooking by <b>${fmtTime(st)}</b> · eat at ${fmtTime(eat)}` : mins > 0 ? `Start in <b>${mins} min</b> (${fmtTime(st)}) · eat at ${fmtTime(eat)}` : mins > -30 ? `<b>Time to start cooking</b> · eat at ${fmtTime(eat)}` : `Running late? Eat around ${fmtTime(new Date(now() + (s.total + 5) * 6e4))}`;
  return `<div class="sec pick tonight"><div class="pick-k">Tonight's plan${t.by ? ` · ${esc(t.by)}'s pick` : ''}</div>
    <a class="pick-card" href="#/r/${s.id}"><div class="im">${s.image ? img(s.image, s.title) : placeholderArt(s)}</div>
      <div class="pc-body"><div class="t">${esc(s.title)}</div><div class="m">${when}</div></div></a>
    ${done ? `<div class="btnrow"><button class="btn ghost" id="tnDish">${svg('coin')}Who's on dishes?</button><button class="btn ghost" id="tnClear">Clear plan</button></div>`
      : `<div class="btnrow"><button class="btn ghost" id="tnTime">${svg('clock')}${fmtTime(eat)}</button><button class="btn gold" id="tnCook">${svg('play')}Start cooking</button></div>
      <div class="tnlinks"><button class="linkbtn" id="tnPrep">${svg('thaw')}Prep ahead</button><button class="linkbtn" id="tnChange">Change tonight's plan</button></div>`}</div>`;
}

// ---------------------------------------------------------------- spin the wheel (#18)
function spinPool() {
  const no = new Set(); const wk = isoPlus(-7);
  Object.values(state.picks).forEach((p) => { if (!p.ok && p.date >= wk) no.add(p.recipeId); });
  Object.entries(state.ratings).forEach(([id, v]) => { if (v && v <= 2) no.add(id); });
  Object.keys(state.notTonight || {}).forEach((id) => { if (ntBlocked(id)) no.add(id); });
  realDinners().forEach((c) => { const meh = Object.values(c.reactions || {}).filter((v) => v === 'meh').length; const h = Object.values(c.hearts || {}).filter(Boolean); if (meh >= 2 || (h.length && h.reduce((a, x) => a + x, 0) / h.length <= 2)) no.add(c.recipeId); });
  const filt = !!(ui.q || filterCount());
  const all = dinnerPool(visibleRecipes()).filter((r) => !filt || matchesFilters(r));
  const pool = all.filter((r) => !no.has(r.id));
  return { pool: pool.length ? pool : all, skipped: all.length - pool.length, filt };
}
function wheelSVG(segs) {
  const R = 140, C = 150, n = segs.length;
  const pt = (deg, r) => { const a = (deg * Math.PI) / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
  const cols = ['var(--tile1)', 'var(--tile2)', 'var(--tile3)', 'var(--tile4)'];
  const body = n === 1 ? `<circle cx="${C}" cy="${C}" r="${R}" fill="var(--tile1)"/>` : segs.map((s, i) => {
    const a0 = (i * 360) / n, a1 = ((i + 1) * 360) / n; const [x0, y0] = pt(a0, R); const [x1, y1] = pt(a1, R);
    return `<path d="M${C} ${C}L${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${cols[i % 4]}" stroke="var(--gold)" stroke-width="1.2"/>`;
  }).join('');
  // the run-through: a long name wraps onto a second (and third) line in the slice, a little smaller, never cut with an ellipsis
  const wlLines = (t, max) => { const out = []; let line = ''; t.split(' ').forEach((w) => { const x = line ? line + ' ' + w : w; if (x.length > max && line) { out.push(line); line = w; } else line = x; }); if (line) out.push(line); return out; };
  const WL_FIT = [[17, 11.5], [20, 10], [24, 8.6], [28, 7.6]]; // [chars per line, px]: one line, then two, three, four, each a little smaller
  const labels = segs.map((s, i) => { const c = ((i + 0.5) * 360) / n; let ls = [], fz = 7.6; for (let k = 0; k < WL_FIT.length; k++) { ls = wlLines(s.title, WL_FIT[k][0]); fz = WL_FIT[k][1]; if (ls.length <= k + 1) break; } const lh = fz * 1.12;
    return `<text transform="rotate(${(c - 90).toFixed(1)} ${C} ${C})" x="${C + 28}" y="${C}" class="wl" style="font-size:${fz}px">${ls.map((l, k) => `<tspan x="${C + 28}" dy="${k ? lh : -((ls.length - 1) * lh) / 2}">${esc(l)}</tspan>`).join('')}</text>`; }).join('');
  return `<svg viewBox="0 0 300 300" class="wheel-svg"><g id="wheelG">${body}${labels}<circle cx="${C}" cy="${C}" r="20" fill="var(--bg)" stroke="var(--gold)" stroke-width="2"/></g><circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--gold)" stroke-width="3"/></svg>`;
}
function openRandom() {
  const { pool, skipped, filt } = spinPool();
  let segs = shuffle(pool).slice(0, Math.min(8, pool.length)); let rot = 0; let busy = false; let cur = null;
  const draw = (b) => {
    if (!pool.length) { b.innerHTML = '<h2>Spin the wheel</h2><div class="empty" style="margin-top:12px">No recipes to spin — try clearing the filters.</div>'; return; }
    b.innerHTML = `<h2>Spin the wheel</h2><p class="sub">${segs.length} of ${pool.length} dinner${pool.length === 1 ? '' : 's'}${filt ? ' matching your search' : ''}${skipped ? ` · skipping ${skipped} you passed on or didn't love` : ''}.</p>
      <div class="wheel"><i class="wptr"></i><div class="wrot" id="wRot" style="transform:rotate(${rot}deg)">${wheelSVG(segs)}</div></div>
      <div id="wRes" class="wres">${cur ? resHTML() : '<p class="small muted" style="text-align:center">Tap spin — no take-backs (well, maybe one).</p>'}</div>
      <div class="foot"><button class="btn" data-close>Close</button><button class="btn gold" id="wSpin">${cur ? 'Spin again' : 'Spin!'}</button></div>`;
    $('#wSpin', b).onclick = () => spin(b);
    bindRes(b);
  };
  const resHTML = () => `<a class="pick-card mini" href="#/r/${cur.id}"><div class="im">${cur.image ? img(thumb(cur.image), cur.title) : placeholderArt(cur)}</div><div class="pc-body"><div class="t">${esc(cur.title)}</div><div class="m">${cur.price} · ${cur.total} min · ~${money(cur.cost)}</div></div></a>
    <div class="btnrow" style="margin-top:8px"><a class="btn ghost" href="#/r/${cur.id}" id="wOpen">Open recipe</a><button class="btn primary" id="wPlan">Plan tonight ♥</button></div>`;
  const bindRes = (b) => {
    if (!cur) return;
    $('#wPlan', b).onclick = () => { logPick(cur.id, true); closeSheet(); setTonight(cur.id); };
    $('#wOpen', b).onclick = () => logPick(cur.id, true);
  };
  const spin = (b) => {
    if (busy) return; busy = true; actx();
    // fresh dinners on the wheel: redraw at the angle it stopped at (no snap back to 0)
    if (cur && segs.length > 1 && pool.length > segs.length) { segs = shuffle(pool).slice(0, 8); rot = ((rot % 360) + 360) % 360; draw(b); }
    const n = segs.length; const k = Math.floor(Math.random() * n); const c = ((k + 0.5) * 360) / n + (Math.random() - 0.5) * (300 / n) * 0.6;
    const target = rot + 360 * 5 + ((((360 - c) - (rot % 360)) % 360) + 360) % 360;
    rot = target; const w = $('#wRot', b);
    const dur = reducedMotion() ? 0 : 3600;
    // update 6: a redrawn wheel had no painted start angle yet, so the browser skipped straight to the end (2nd spin
    // 'jumped'). Commit the start angle with no transition, force a style flush, then animate from there.
    w.style.transition = 'none'; void w.getBoundingClientRect();
    w.style.transition = dur ? `transform ${dur}ms cubic-bezier(.17,.67,.21,1)` : 'none'; w.style.transform = `rotate(${rot}deg)`;
    $('#wSpin', b).disabled = true;
    let ticks = 0; const tk = dur && state.settings.sounds ? setInterval(() => { if (++ticks > 25) clearInterval(tk); tone(1400, 0, 0.03, 0.04); }, 120) : null;
    setTimeout(() => { if (tk) clearInterval(tk); busy = false; cur = segs[k]; buzz(20); playChime('marimba'); const res = $('#wRes', b); if (!res) return; res.innerHTML = resHTML(); bindRes(b); const sb = $('#wSpin', b); sb.disabled = false; sb.textContent = 'Spin again'; }, dur + 80);
  };
  openSheet('', draw);
}

// ---------------------------------------------------------------- home helpers: recently cooked, recipe of the week, leftovers, flashback, anniversary, date night
function recentlyCooked(recipes) {
  const seen = new Set(); const out = [];
  realDinners().slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0))).forEach((c) => {
    if (out.length >= 3 || seen.has(c.recipeId)) return; const r = recipes.find((x) => x.id === c.recipeId); if (!r) return; seen.add(c.recipeId); out.push({ r, c });
  });
  return out;
}
function weekNo(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 53 + Math.ceil(((t - y0) / 864e5 + 1) / 7); }
function recipeOfWeek(recipes) {
  const done = new Set(realDinners().map((c) => c.recipeId));
  const untried = recipes.filter((r) => !done.has(r.id) && !r.custom).sort((a, b) => (a.id < b.id ? -1 : 1));
  return untried.length ? untried[weekNo() % untried.length] : null;
}
function leftoverLine(l) {
  const d = daysSince(l.date); const by = addDaysISO(l.date, 4); const left = 4 - d;
  const from = d === 0 ? 'from today' : d === 1 ? 'from yesterday' : 'from ' + dateOf(l.date).toLocaleDateString('en-CA', { weekday: 'long' });
  const eat = left > 1 ? `eat by ${dayWord(by)}` : left === 1 ? 'eat by tomorrow' : left === 0 ? '<b class="warnc">eat today</b>' : '<b class="badc">past 4 days — toss it</b>';
  return `${esc(l.title)} ${from} — ${eat}`;
}
function flashback() {
  const t = new Date(); const hits = [];
  for (let k = -3; k <= 3; k++) { const iso = isoOf(new Date(t.getFullYear() - 1, t.getMonth(), t.getDate() + k)); realDinners().forEach((c) => { if (c.date === iso) hits.push(c); }); }
  if (!hits.length) return null;
  const withPh = hits.map((c) => ({ c, ph: (state.photos[c.recipeId] || []).find((p) => p.date === c.date) })).sort((a, b) => !!b.ph - !!a.ph);
  return withPh[0];
}
// 2.0 #80: on our special days, what we cooked on the same day in past years (with the photo when there is one)
function specialToday(t = new Date()) {
  const md = (d) => `${d.getMonth()}-${d.getDate()}`; const out = [];
  const a = state.settings.anniversary; if (a) { const [, m, d] = a.split('-').map(Number); out.push(['our anniversary', (y) => new Date(y, m - 1, d)]); }
  [['valentines', 'Valentine’s Day'], ['easter', 'Easter'], ['thanksgiving', 'Thanksgiving']].forEach(([k, n]) => HOLIDAY_DAY[k] && out.push([n, HOLIDAY_DAY[k]]));
  out.push(['Christmas Eve', (y) => new Date(y, 11, 24)], ['Christmas Day', (y) => new Date(y, 11, 25)]);
  return out.find(([, f]) => md(f(t.getFullYear())) === md(t)) || null;
}
function specialMemory() {
  const sp = specialToday(); if (!sp) return null; const y0 = new Date().getFullYear(); const hits = [];
  for (let y = y0 - 1; y >= y0 - 10; y--) { const iso = isoOf(sp[1](y)); realDinners().filter((c) => c.date === iso).forEach((c) => hits.push({ c, ph: (state.photos[c.recipeId] || []).find((p) => p.date === c.date) })); }
  return hits.length ? { name: sp[0], hits: hits.slice(0, 3) } : null;
}
function specialCard(sm, dismiss) {
  return `<div class="flash special"><div class="fk">ON ${esc(sm.name.toUpperCase())}${dismiss ? '<button class="x" id="flashX" aria-label="Dismiss">×</button>' : ''}</div>
    ${sm.hits.map(({ c, ph }) => { const s = summary(c.recipeId); return `<a class="fbody" href="${s ? '#/r/' + s.id : '#/story'}">${ph ? `<img src="${ph.data}" alt="">` : s && s.image ? img(thumb(s.image), '') : '<i class="fph"></i>'}
      <div><b>${esc(c.title)}</b><span>${esc(String(dateOf(c.date).getFullYear()))}${c.by ? ' · ' + (c.by === 'Both' ? 'made together' : 'made by ' + esc(c.by)) : ''}</span></div></a>`; }).join('')}
    <em>The same again, or something new to remember this year by?</em></div>`;
}
function flashCard(fb, dismiss) {
  const c = fb.c; const s = summary(c.recipeId);
  return `<div class="flash"><div class="fk">ONE YEAR AGO${dismiss ? '<button class="x" id="flashX" aria-label="Dismiss">×</button>' : ''}</div>
    <a class="fbody" href="${s ? '#/r/' + s.id : '#/story'}">${fb.ph ? `<img src="${fb.ph.data}" alt="">` : s && s.image ? img(thumb(s.image), '') : ''}
      <div><b>${esc(c.title)}</b><span>${esc(dateOf(c.date).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))}${c.by ? ' · ' + (c.by === 'Both' ? 'made together' : 'made by ' + esc(c.by)) : ''}</span><em>Make it again for old times' sake?</em></div></a></div>`;
}
function annivSoon() {
  const a = state.settings.anniversary; if (!a) return null;
  const [y, m, d] = a.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0);
  let next = new Date(t.getFullYear(), m - 1, d); if (next < t) next = new Date(t.getFullYear() + 1, m - 1, d);
  const days = Math.round((next - t) / 864e5); if (days < 1 || days > 6) return null;
  const firsts = realDinners().slice().sort((p, q) => (p.date < q.date ? -1 : 1));
  const sug = (state.signature && summary(state.signature)) || (firsts[0] && summary(firsts[0].recipeId)) || visibleRecipes().find((r) => ((r.tags || {}).occasion || []).includes('date-night'));
  return { days, yrs: next.getFullYear() - y, key: String(next.getFullYear()), sug, sigWhy: state.signature && sug && sug.id === state.signature ? 'your signature dish' : firsts[0] && sug && sug.id === firsts[0].recipeId ? 'the first dinner you logged together' : 'a Date Night favourite' };
}
function dateNightInfo() {
  const dn = state.dateNight; if (!dn || !dn.date) return null;
  const days = -daysSince(dn.date); if (days < 0) return null;
  return { ...dn, days, s: dn.recipeId ? summary(dn.recipeId) : null };
}
function dnWords(dn) { return dn.days === 0 ? 'Date night is tonight' : dn.days === 1 ? 'Date night is tomorrow' : `Date night in ${dn.days} days`; }
function isOctober() { return new Date().getMonth() === 9; }

// ---------------------------------------------------------------- views: home (decluttered)
// update 6: typing in search no longer redraws the whole home screen (which recreated the input, refocused it and
// re-inserted every image: keyboard stutter + flashing). Keystrokes are debounced and only #homeBody is swapped;
// recipe cards already on screen are reused as-is (same markup = same node, image stays loaded).
const HOME_CARDS = new Map();
function swapHomeBody(html) {
  const w = $('#homeBody'); const t = document.createElement('template'); t.innerHTML = html; const fresh = [];
  t.content.querySelectorAll('a.rcard[href]').forEach((n) => { const key = n.getAttribute('href'); const src = n.outerHTML; const c = HOME_CARDS.get(key); if (c && c.src === src) n.replaceWith(c.node); else fresh.push([key, src, n]); });
  w.replaceChildren(t.content); fresh.forEach(([key, src, node]) => HOME_CARDS.set(key, { src, node })); markLoaded(w);
}
function viewHome(partial) {
  partial = partial === true && !!$('#homeBody') && !!$('#q');
  if (!partial) { setTop({ title: 'OUR KITCHEN', left: `<a class="iconbtn bookbtn" href="#/book/title" aria-label="Open our cookbook">${svg('book')}</a>` }); HOME_CARDS.clear(); syncPlanToTonight(); }
  const recipes = visibleRecipes(); const dinners = dinnerPool(recipes);
  ui.pick = ui.pick && dinners.find((r) => r.id === ui.pick) ? ui.pick : seasonalPick(ntFilter(dinners));
  const searching = ui.q || filterCount();
  let body = '';
  if (searching) {
    const res = sortRecipes(recipes.filter(matchesFilters));
    body = placeHitsHTML(ui.q) + `<div class="sec">${searchHeadHTML(res)}${/[+,]/.test(ui.q) ? `<p class="small muted" style="margin:-4px 0 10px">Recipes that use ${esc(ui.q.split(/\s*[+,]\s*/).filter(Boolean).join(' + '))}</p>` : ''}
      ${res.length > 1 ? sortChips() : ''}
      ${res.length ? searchResultsHTML(res) : `${emptyCard('plate', 'Nothing matches', 'Try fewer filters. More recipes are on the way.')}`}
      ${res.length > 1 ? '<button class="btn ghost block" id="spinRes" style="margin-top:14px">' + svg('dice') + 'Spin the wheel on these</button>' : ''}</div>`;
  } else {
    const favs = favOrder(recipes);
    const recent = state.recent.map((id) => recipes.find((r) => r.id === id)).filter(Boolean).slice(0, 8);
    const cats = INDEX.categories.filter((c) => c.slug !== XMAS).map((c) => ({ ...c, items: recipes.filter((r) => r.category === c.slug).sort((a, b) => a.num - b.num) })).filter((c) => c.slug !== HOLIDAY_CAT);
    const withRecipes = cats.filter((c) => c.items.length);
    // the Spice Rack is the blends' home on Home: while it shows, the Categories grid leaves Spice Blends out (it was there twice).
    // Hide the Spice Rack in Arrange Home and the tile comes back, so the chapter is always one tap away.
    const tiles = homeLayout().hide.has('spices') ? withRecipes : withRecipes.filter((c) => c.slug !== 'spice-blends');
    const pk = recipes.find((r) => r.id === ui.pick);
    const plan = tonightPlan();
    const lefts = Object.values(state.leftovers).sort((a, b) => (a.date < b.date ? -1 : 1));
    const nudge = cookAgainNudge(dinners);
    const lastMonth = lastMonthKey();
    const rc = new Date().getDate() <= 10 && !state.recapSeen[lastMonth] ? monthRecap(lastMonth) : null;
    const uu = useItUp(dinners);
    const turn = whoseTurn();
    const rcook = recentlyCooked(recipes);
    const row = recipeOfWeek(dinners);
    const sm = !state.flashSeen[todayISO()] ? specialMemory() : null; const fb = !sm && !state.flashSeen[todayISO()] ? flashback() : null;
    const an = annivSoon(); const showAn = an && !state.annivSeen[an.key];
    const ny = yearInReviewDue();
    const fcl = isFriday() ? fridgeClear(dinners) : null;
    const tmr = plannedFor(isoPlus(1)); const thaw = tmr ? thawLine(summary(tmr)) : '';
    // 2.0 #9: one headline (tonight's plan or the pick), then every other section in the order set in Arrange Home (#95)
    const secs = {
      cover: coverHTML(dinners), door: doorHTML(), strip: filmStripHTML(), moods: moodsHTML(), season: seasonHTML(), acura: acuraCornerHTML(),
      table: kitchenTable(recipes, favs),
      notes: quietNotes(`${holidaySticker()}
      ${showAn ? `<div class="annv"><div class="fk">${an.days === 1 ? 'TOMORROW' : `IN ${an.days} DAYS`} · ${an.yrs}-YEAR ANNIVERSARY<button class="x" id="anX" aria-label="Dismiss">×</button></div><p>${an.sug ? `How about <b>${esc(an.sug.title)}</b> — ${esc(an.sigWhy)}?` : 'Plan something special to cook together.'}</p>${an.sug ? `<div class="btnrow" style="margin-top:10px"><a class="btn sm ghost" href="#/r/${an.sug.id}">Open recipe</a><button class="btn sm gold" id="anPlan">Plan date night</button></div>` : ''}</div>` : ''}
      ${ourDishCard()}
      ${rc ? recapCard(rc, true) : ''}
      ${ny ? `<a class="nudge yr" href="#/year/${ny}"><span>${svg('star')}</span><span style="flex:1"><b>Our ${ny} in review</b> — every dinner, favourite and first, in one place.</span><span>${svg('chevR')}</span></a>` : ''}
      ${tmr && thaw ? `<button class="nudge prep" id="prepNudge"><span>${svg('thaw')}</span><span><b>Tomorrow: ${esc(summary(tmr).title)}</b> — ${esc(thaw)}.</span><span>${svg('chevR')}</span></button>` : ''}
      ${fcl && fcl.any ? `<button class="nudge use" id="fridayNudge"><span>${svg('pantry')}</span><span><b>Fridge-clear Friday:</b> ${esc([...fcl.lefts.map((l) => 'leftover ' + l.title), ...fcl.u.items.map((x) => x.p.name)].slice(0, 3).join(', '))}${fcl.u.picks.length ? ` — try ${esc(fcl.u.picks[0].r.title)}` : ''}.</span><span>${svg('chevR')}</span></button>` : ''}
      ${uu.soon.length && uu.picks.length ? `<a class="nudge use" href="#/r/${uu.picks[0].r.id}"><span>${svg('clock')}</span><span><b>Use it up:</b> ${esc(uu.soon[0].p.name)} ${uu.soon[0].d === 0 ? 'is due today' : uu.soon[0].d === 1 ? 'is due tomorrow' : `is due in ${uu.soon[0].d} days`} — try ${esc(uu.picks[0].r.title)}.</span></a>` : ''}
      ${lefts.length ? `<div class="sec"><div class="sec-title">In the fridge</div><ul class="cooked fridge">${lefts.map((l) => `<li><div><div class="t">${leftoverLine(l)}</div><div class="d">${l.portions} portion${l.portions === 1 ? '' : 's'} left</div></div><button class="btn sm ghost" data-ate="${l.id}">Ate one</button></li>`).join('')}</ul></div>` : ''}
      ${sm ? specialCard(sm, true) : fb ? flashCard(fb, true) : ''}
      ${nudge ? `<a class="nudge" href="#/r/${nudge.r.id}"><span>${svg('reset')}</span><span>It's been <b>${nudge.days} days</b> since ${esc(nudge.r.title)}. Cook it again?</span></a>` : ''}`),
      cats: `
      <div class="sec"><div class="sec-title">Categories</div>
        <div class="cats">${tiles.map((c, i) => `<a class="cat-tile r${(i % 4) + 1}" href="#/c/${c.slug}" style="background:${c.colour}">${img(c.tile, '')}
          <div class="lbl"><b>${esc(c.name)}</b><span>${catNoun(c, c.items.length)}</span></div></a>`).join('')}</div></div>`,
      spices: spiceSauceHTML(),
      favs: favShelfHTML(favs),
      cooked: latelyHTML(rcook.length ? `<div class="rcook">${rcook.map(({ r, c }) => `<div class="rc"><a href="#/r/${r.id}" class="rc-a"><div class="im">${r.image ? img(thumb(r.image), '') : placeholderArt(r)}</div><div class="rc-t"><b>${esc(r.title)}</b><small>${hat(c.by, 14)}${esc(dayWord(c.date))}</small></div></a><button class="btn sm ghost" data-again="${r.id}" aria-label="Cook ${esc(r.title)} again">${svg('play')}Again</button></div>`).join('')}</div>` : '', recent.length ? `<div class="hrow">${recent.map(miniCard).join('')}</div>` : ''),
      week: `
      ${row ? `<div class="sec"><div class="sec-title">Recipe of the week</div><a class="wkcard" href="#/r/${row.id}"><div class="im">${row.image ? img(thumb(row.image), '') : placeholderArt(row)}</div><div><small>Something new to try</small><b>${esc(row.title)}</b><span>${row.price} · ${row.total} min · ~${money(row.cost)}</span></div></a></div>` : ''}`,
      contents: `
      <details class="sec toc-fold"><summary class="sec-title">Contents<span class="act">${recipes.length} recipes</span></summary>
        ${withRecipes.map((c) => `<div class="toc-sec"><div class="sh"><span class="sq" style="background:${c.colour}"></span>${esc(c.name)}</div>
          ${c.items.map((r) => `<a href="#/r/${r.id}"><em>${pad2(r.num)}</em><span>${esc(r.title)}</span><i>${r.price}</i></a>`).join('')}</div>`).join('')}
        <p class="small muted" style="margin-top:10px">Christmas has its own tab from November 1 to December 31, and each holiday gets the same spot in its season; Acura’s treats live in her tab.</p>
      </details>`,
      library: `<a class="librow" href="#/library"><span class="lb-ic">${svg('book')}</span><span><b>Kitchen Library</b><small>Spices, sauces, safe temps, thawing and more</small></span>${svg('chevR')}</a>
      ${holidayRecipes().length ? `<a class="holrow" href="#/holidays"><span>Holiday recipes</span><small>${HOLIDAYS.filter(([k]) => holidayRecipes(k).length).map((h) => h[1]).join(' · ')}</small>${svg('chevR')}</a>` : ''}`,
    };
    const lay = homeLayout();
    body = `
      ${thanksCard()}${whatsNewCard()}${stripMoveCard()}${backupCard()}
      ${plan ? tonightCard(plan) : pk ? `<div class="sec pick"><div class="pick-k">${esc(pickKicker(pk))}</div>
        <a class="pick-card" href="#/r/${pk.id}"><div class="im">${pk.image ? img(pk.image, pk.title) : placeholderArt(pk)}</div>
          <div class="pc-body"><div class="t">${esc(pk.title)}</div><div class="m">${pk.price} · ${pk.total} min · ~${money(pk.cost)} · start by ${fmtTime(startTime(pk, null))}</div></div></a>
        <div class="pick-q"><span>${esc(turn)}'s pick tonight — sound good?</span><button class="turnbtn" id="turnBtn" aria-label="Switch whose turn">${svg('swap')}</button></div>
        <div class="btnrow"><button class="btn ghost" id="pickNo">${svg('thumbDown')}Not tonight</button><button class="btn gold" id="pickYes">${svg('thumbUp')}Let's make it</button></div></div>` : ''}
      <div class="quick"><button class="qt" id="randBtn">${svg('dice')}<span>Spin the wheel</span></button><button class="qt" id="canMake">${svg('pantry')}<span>What can we make?</span></button><button class="qt" id="ideasBtn">${svg('star')}<span>More ideas</span></button></div>
      ${lay.order.filter((k) => !lay.hide.has(k)).map((k) => secs[k]).join('')}
      ${lay.hide.has('spices') || !secs.spices ? `<div class="sec">${shelfNavHTML()}</div>` : ''}
      <div class="arrange"><button class="linkbtn" id="arrangeBtn">${svg('grip')}Arrange Home</button></div>`;
  }
  const fc = filterCount();
  const dn = dateNightInfo();
  const pump = isOctober() && state.settings.seasonal !== false;
  if (partial) swapHomeBody(body); else render(`<div class="home-head">
      <div class="kicker">${pump ? `<svg class="pump" viewBox="0 0 24 24" aria-hidden="true">${ICON.pumpkin}</svg>` : ''}Recipes we love<span class="rule"></span></div>
      <div class="lead greet" style="margin-top:6px">${esc(greeting())}<span class="wx" id="wxLine">${esc(wxLine())}</span></div>
      ${state.bookmark && /^#\/r\//.test(state.bookmark.h) ? '' : ribbonHTML()}
      ${dn && dn.days <= 14 ? `<a class="dnline" href="#/us">${svg('heart')}<span>${esc(dnWords(dn))}${dn.s ? ' — ' + esc(dn.s.title) : ''}</span></a>` : ''}
      <div class="searchrow"><label class="search">${svg('search')}<input id="q" type="search" placeholder="Search recipes or ingredients" value="${esc(ui.q)}" autocomplete="off" enterkeyhint="search"><button class="clear" id="qClear" aria-label="Clear search" ${ui.q ? '' : 'hidden'}>×</button></label>
        <button class="filterbtn ${fc ? 'on' : ''}" id="filterBtn" aria-label="Filters">${svg('filter')}${fc ? `<b>${fc}</b>` : ''}</button></div>
      <div class="qpad" id="qPad" hidden></div>
      ${fc ? `<div class="activefilters">${Object.entries(ui.filters).flatMap(([k, s]) => s.map((v) => `<button data-k="${k}" data-v="${esc(v)}">${esc(TAGLABEL[k + ':' + v])}</button>`)).join('')}</div>` : ''}
    </div><div class="wrap" id="homeBody" style="padding-top:0">${body}</div>`);
  const q = $('#q'); const qc = $('#qClear');
  // the input is never replaced while typing, so it keeps focus, caret and the keyboard; results follow ~120ms later
  q.oninput = () => {
    qc.hidden = !q.value; clearTimeout(viewHome.qT);
    viewHome.qT = setTimeout(() => { const v = q.value.trim(); if (v === ui.q) return; ui.q = v; viewHome(true); }, 120);
  };
  qc.onpointerdown = (e) => e.preventDefault(); // keep the keyboard steady
  qc.onclick = (e) => { e.preventDefault(); clearTimeout(viewHome.qT); ui.q = ''; q.value = ''; qc.hidden = true; viewHome(true); };
  bindQPad(q);
  $('#filterBtn').onclick = openFilters; bindLately();
  const redraw = () => viewHome();
  $('#clearAll') && ($('#clearAll').onclick = () => { ui.q = ''; ui.filters = {}; viewHome(); });
  bindSort(viewHome);
  $$('[data-sjump]').forEach((b) => (b.onclick = () => { const t = document.getElementById('sg-' + b.dataset.sjump); if (t) t.scrollIntoView({ block: 'start' }); }));
  $('#spinRes') && ($('#spinRes').onclick = openRandom);
  $('#pickYes') && ($('#pickYes').onclick = (e) => { const t = whoseTurn(); const pid = uid(); state.picks[pid] = { id: pid, recipeId: ui.pick, ok: true, date: todayISO(), by: t }; state.turn = other(t); setTonight(ui.pick, true); state.tonight.by = t; save(); toast(`✓ Tonight: ${summary(ui.pick).title}`); go('#/r/' + ui.pick); }); // update 10.5: straight to the recipe
  // update 11.0: Tonight's pick changes in place. The next pick is chosen and its photo decoded ahead of time, so a
  // swipe or Not tonight just slides the card and swaps text + an already-decoded photo: no Home redraw (that redraw
  // kept the tapped button anchored, which scrolled the page when the title wrapped differently) and no blank navy
  // card while a new photo loaded (the "blue flash"). The swipe locks to horizontal or vertical on the first 8px;
  // once horizontal it owns the gesture (preventDefault), so the page can't scroll during a sideways swipe.
  const pc = $('.sec.pick:not(.tonight) .pick-card');
  if (pc && $('#pickNo')) {
    const others = () => comfortNudge(ntFilter(dinners)).filter((r) => r.id !== ui.pick);
    const choose = () => { const o = others(); return o.length ? o[Math.floor(Math.random() * o.length)] : null; };
    let pre = null; // the next photo as a ready <img> element, swapped in whole (the visible one never shows blank)
    const preload = (r) => { pre = null; if (!r || !r.image) return Promise.resolve(); const im = new Image(); im.alt = r.title; im.className = 'ld'; im.src = r.image; pre = im;
      return new Promise((ok) => { const done = () => ok(); (im.decode ? im.decode() : Promise.reject()).then(done, () => (im.complete ? done() : (im.onload = im.onerror = done))); setTimeout(done, 1500); }); };
    let next = choose(); let ready = preload(next); let busy = false;
    const fill = (r) => {
      pc.href = '#/r/' + r.id; $('.t', pc).textContent = r.title;
      $('.m', pc).textContent = `${r.price} · ${r.total} min · ~${money(r.cost)} · start by ${fmtTime(startTime(r, null))}`;
      const k = $('.sec.pick .pick-k'); if (k) k.textContent = pickKicker(r);
      const box = $('.im', pc);
      const im = pre; const old = $('img', box);
      if (r.image && im) { const put = () => { if (ui.pick !== r.id) return; const cur = $('img', box); if (cur) cur.replaceWith(im); else { box.innerHTML = ''; box.appendChild(im); } };
        if (im.complete && im.naturalWidth) put(); else im.addEventListener('load', put, { once: true }); } // not loaded yet: the old photo stays until it is
      else if (!r.image || !old) box.innerHTML = r.image ? img(r.image, r.title) : placeholderArt(r);
    };
    const advance = (fromSwipe) => {
      if (busy) return; if (!next) { toast("It's the only recipe in the book so far — more are coming soon ♥"); pc.style.transform = ''; return; }
      busy = true; logPick(ui.pick, false); const was = ui.pick; const r = next; ui.pick = r.id; ntWhy(pc.closest('.sec'), was);
      pc.style.transition = 'transform .16s ease-in, opacity .16s ease-in'; pc.style.transform = 'translate3d(-48px,0,0)'; pc.style.opacity = '0';
      Promise.all([ready, new Promise((ok) => setTimeout(ok, 160))]).then(() => {
        fill(r); pc.style.transition = 'none'; pc.style.transform = 'translate3d(36px,0,0)';
        requestAnimationFrame(() => requestAnimationFrame(() => { pc.style.transition = 'transform .2s ease-out, opacity .2s ease-out'; pc.style.transform = ''; pc.style.opacity = ''; }));
        setTimeout(() => { pc.style.transition = ''; busy = false; }, 240);
        next = choose(); ready = preload(next);
      });
    };
    $('#pickNo').onclick = () => advance(false);
    let sx = 0, sy = 0, lock = '', swiped = false;
    pc.addEventListener('touchstart', (e) => { if (e.touches.length > 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; lock = ''; swiped = false; }, { passive: true });
    pc.addEventListener('touchmove', (e) => {
      const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!lock && Math.hypot(dx, dy) > 8) lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (lock !== 'x' || busy) return;
      e.preventDefault(); pc.style.transition = 'none'; pc.style.transform = `translate3d(${Math.max(Math.min(dx, 12), -80)}px,0,0)`;
    }, { passive: false });
    const end = (e) => {
      if (lock !== 'x') return; const dx = (e.changedTouches[0] || {}).clientX - sx; swiped = true;
      if (dx < -50 && !busy) advance(true); else { pc.style.transition = 'transform .18s ease-out'; pc.style.transform = ''; }
    };
    pc.addEventListener('touchend', end); pc.addEventListener('touchcancel', () => { if (lock === 'x') { pc.style.transition = 'transform .18s ease-out'; pc.style.transform = ''; } });
    pc.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); swiped = false; } });
  }
  $('#turnBtn') && ($('#turnBtn').onclick = () => { state.turn = other(whoseTurn()); save(); redraw(); });
  $('#ideasBtn') && ($('#ideasBtn').onclick = () => openIdeas());
  $('#prepNudge') && ($('#prepNudge').onclick = openPrepAhead);
  $('#fridayNudge') && ($('#fridayNudge').onclick = () => openIdeas('use'));
  $$('[data-tyseen]').forEach((b) => (b.onclick = () => { const t = state.thanks[b.dataset.tyseen]; if (t) t.seen = now(); save(); heartBurst(b); setTimeout(redraw, 450); }));
  $('#wnX') && ($('#wnX').onclick = $('#wnOk').onclick = () => { state.seenWhatsNew = WHATSNEW_ID; save(); redraw(); });
  $('#wnMore') && ($('#wnMore').onclick = () => { openWhatsNew(); });
  $('#bkNow') && ($('#bkNow').onclick = () => { exportBackup(); redraw(); });
  $('#stripGo') && ($('#stripGo').onclick = openStripMove); $('#stripLater') && ($('#stripLater').onclick = () => { state.settings.stripMoveHide = true; save(); redraw(); });
  $('#bkLater') && ($('#bkLater').onclick = () => { state.settings.backupSnooze = now() + DAYS(7); save(); redraw(); toast("I'll remind you next week"); });
  $('#recapX') && ($('#recapX').onclick = () => { state.recapSeen[lastMonthKey()] = now(); save(); redraw(); });
  $('#flashX') && ($('#flashX').onclick = (e) => { e.preventDefault(); state.flashSeen[todayISO()] = now(); save(); redraw(); });
  bindRibbon(); bindKitchenTable(); bindShelves($('#homeBody')); bindHome20(); bindHome2(); bindOurDishCard(redraw);
  $('#anX') && ($('#anX').onclick = () => { const a = annivSoon(); if (a) state.annivSeen[a.key] = now(); save(); redraw(); });
  $('#anPlan') && ($('#anPlan').onclick = () => { const a = annivSoon(); if (!a) return; const [, m, d] = state.settings.anniversary.split('-').map(Number); openDateNight({ date: isoOf(new Date(+a.key, m - 1, d)), recipeId: a.sug && a.sug.id }); });
  $('#tnCook') && ($('#tnCook').onclick = () => { ui.autoCook = tonightPlan().recipeId; go('#/r/' + ui.autoCook); });
  $('#tnTime') && ($('#tnTime').onclick = openEatAt);
  $('#tnPrep') && ($('#tnPrep').onclick = openPrepAhead);
  $('#tnChange') && ($('#tnChange').onclick = () => { const prev = state.tonight; state.tonight = null; save(); redraw(); toast('Plan cleared — pick another', 'Undo', () => { state.tonight = prev; save(); redraw(); }); });
  $('#tnClear') && ($('#tnClear').onclick = () => { state.tonight = null; save(); redraw(); });
  $('#tnDish') && ($('#tnDish').onclick = openCoinFlip);
  $('#randBtn') && ($('#randBtn').onclick = openRandom);
  $('#canMake') && ($('#canMake').onclick = openCanMake);
  $$('[data-again]').forEach((b) => (b.onclick = () => { ui.autoCook = b.dataset.again; go('#/r/' + b.dataset.again); }));
  $$('[data-ate]').forEach((b) => (b.onclick = () => { const l = state.leftovers[b.dataset.ate]; const bak = { ...l }; l.portions--; if (l.portions <= 0) delete state.leftovers[l.id]; save(); redraw(); toast(l.portions > 0 ? 'Enjoy lunch ♥' : 'All gone — nice!', 'Undo', () => { state.leftovers[bak.id] = bak; save(); redraw(); }); }));
  $$('.activefilters button').forEach((b) => (b.onclick = () => { ui.filters[b.dataset.k] = ui.filters[b.dataset.k].filter((v) => v !== b.dataset.v); viewHome(); }));
}

// ---------------------------------------------------------------- seasonal layer: snow Nov–Feb, Valentine's hearts, anniversary hearts (#30)
function isValentine() { const t = new Date(); return t.getMonth() === 1 && t.getDate() >= 7 && t.getDate() <= 15; }
function applySeason() {
  let layer = $('#season');
  const mo = new Date().getMonth();
  const hearts = (nearAnniversary() && state.settings.hearts !== false) || (isValentine() && state.settings.seasonal !== false);
  const snow = (mo >= 10 || mo <= 1) && state.settings.snow !== false;
  const kind = hearts ? 'hearts' : snow ? 'snow' : '';
  document.body.classList.toggle('valentine', isValentine() && state.settings.seasonal !== false);
  document.body.classList.toggle('october', mo === 9 && state.settings.seasonal !== false);
  if (!kind || reducedMotion()) { if (layer) layer.remove(); return; }
  if (layer && layer.dataset.kind === kind) return;
  if (layer) layer.remove();
  layer = document.createElement('div'); layer.id = 'season'; layer.dataset.kind = kind; layer.setAttribute('aria-hidden', 'true');
  const n = kind === 'hearts' ? 10 : 16;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    const size = kind === 'hearts' ? 9 + Math.random() * 5 : 3 + Math.random() * 3.5;
    e.style.cssText = `left:${(i / n) * 100 + Math.random() * (100 / n)}%;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;animation-duration:${(14 + Math.random() * 12).toFixed(1)}s,${(4 + Math.random() * 3).toFixed(1)}s;animation-delay:${(-Math.random() * 26).toFixed(1)}s,${(-Math.random() * 4).toFixed(1)}s;opacity:${(0.35 + Math.random() * 0.35).toFixed(2)}`;
    if (kind === 'hearts') e.innerHTML = `<svg viewBox="0 0 24 24">${ICON.heart}</svg>`;
    layer.appendChild(e);
  }
  document.body.appendChild(layer);
}

// ---------------------------------------------------------------- favourites by who (#46), nicknames (#58), signature (#55)
function favWho(id) { return state.favBy[id] || {}; }
function isCoupleFav(id) { const w = favWho(id); return !!(w.Corey && w.Faith); }
function toggleFav(id, el) {
  const me = state.profile.me;
  if (state.favourites[id]) {
    delete state.favourites[id];
    if (state.favBy[id]) { if (me) delete state.favBy[id][me]; if (!me || !Object.keys(state.favBy[id]).length) delete state.favBy[id]; }
    toast('Removed from favourites');
  } else {
    state.favourites[id] = now();
    if (me) state.favBy[id] = { ...(state.favBy[id] || {}), [me]: now() };
    if (el) heartBurst(el);
    toast(isCoupleFav(id) ? 'A favourite for both of you ♥♥' : 'Saved to favourites ♥');
  }
  save(); checkMilestones();
}
function toggleLove(id, who) {
  const w = { ...(state.favBy[id] || {}) };
  if (w[who]) delete w[who]; else w[who] = now();
  if (Object.keys(w).length) { state.favBy[id] = w; if (!state.favourites[id]) state.favourites[id] = now(); }
  else { delete state.favBy[id]; delete state.favourites[id]; }
  save(); checkMilestones();
}
function nickLine(id) { const n = state.nicknames[id]; return n ? `<p class="nick">aka “${esc(n)}”</p>` : ''; }
function openNickname(id, r) {
  openSheet(`<h2>Our name for it</h2><p class="sub">A nickname shows under the real name — “${esc(r.title)}” stays searchable.</p>
    <div class="field"><label for="nkIn">Nickname</label><input id="nkIn" maxlength="40" value="${esc(state.nicknames[id] || '')}" placeholder="e.g. Sunday Night Special" autocomplete="off"></div>
    <div class="foot"><button class="btn" id="nkDel">${state.nicknames[id] ? 'Remove' : 'Cancel'}</button><button class="btn primary" id="nkOk">Save</button></div>`, (b) => {
    $('#nkOk', b).onclick = () => { const v = $('#nkIn', b).value.trim(); if (v) state.nicknames[id] = v; else delete state.nicknames[id]; save(); closeSheet(); rerenderRecipe(id); };
    $('#nkDel', b).onclick = () => { delete state.nicknames[id]; save(); closeSheet(); rerenderRecipe(id); };
  });
}
function setSignature(id) {
  const prev = state.signature;
  state.signature = prev === id ? null : id; save(); checkMilestones();
  toast(state.signature ? 'Our signature dish ★' : 'Signature dish cleared', 'Undo', () => { state.signature = prev; save(); router(); });
}
function rerenderRecipe(id) { return viewRecipe(id); } // render() keeps the scroll position

// ---------------------------------------------------------------- recipe page extras: have-check (#32), we're out (#38), tap-to-use (#33)
const PANTRY_SKIP = /^(salt|black pepper|water|kosher salt)$/i;
function pantryNeeds(r) {
  const seen = {}; const out = [];
  r.groups.forEach((g) => g.items.forEach((it) => { if (!it.pantry || it.optional || PANTRY_SKIP.test(it.pantry.name)) return; const k = pantryKey(it.pantry.name); if (seen[k]) return; seen[k] = 1; out.push({ k, name: it.pantry.name, l: levelOf(k) }); }));
  return out;
}
function haveCard(r) {
  if (!Object.values(state.pantry).some((p) => p.level)) return '';
  const need = pantryNeeds(r); if (!need.length) return '';
  const miss = need.filter((x) => !x.l || x.l === 'out'); const low = need.filter((x) => x.l === 'low');
  const have = need.length - miss.length;
  return `<div class="havecard ${miss.length ? '' : 'ok'}"><div class="hv-n"><b>${have}</b><span>of ${need.length}</span></div>
    <div class="hv-t"><b>${miss.length ? `Missing ${miss.length}` : 'You have everything ♥'}</b><span>${miss.length ? esc(miss.slice(0, 5).map((x) => x.name).join(', ')) + (miss.length > 5 ? ` +${miss.length - 5}` : '') : low.length ? 'Running low: ' + esc(low.map((x) => x.name).join(', ')) : 'Based on Our Pantry'}</span></div>
    ${miss.length ? `<button class="btn sm plum" id="haveAdd">${svg('cart')}Add</button>` : ''}</div>`;
}
const outBtn = (it) => (it.pantry && !PANTRY_SKIP.test(it.pantry.name) ? `<button class="outbtn ${levelOf(pantryKey(it.pantry.name)) === 'out' ? 'on' : ''}" data-out="1" aria-label="We're out of ${esc(it.name)}" title="We're out">${svg('cart')}</button>` : '');
function weAreOut(it, r, f, btn) {
  const k = pantryKey(it.pantry.name); const prevP = state.pantry[k] ? { ...state.pantry[k] } : null; const prevG = JSON.stringify(state.grocery);
  state.pantry[k] = { ...(state.pantry[k] || { name: it.pantry.name, cat: it.pantry.cat }), name: it.pantry.name, cat: it.pantry.cat || 'other', level: 'out', at: now() };
  const amt = it.qty != null ? [{ q: Math.round(it.qty * f * 1000) / 1000, u: it.unit || null, from: r.title }] : null;
  const added = addGrocery(it.pantry.name, it.pantry.cat, k, r.title, amt); save();
  if (btn) { btn.classList.add('on'); const li = btn.closest('li'); const tx = li && $('.txt', li); if (tx && !$('.have', tx)) tx.insertAdjacentHTML('beforeend', '<span class="have out">Out</span>'); }
  toast(added ? `${it.pantry.name} → grocery list` : `${it.pantry.name} is already on the list`, 'Undo', () => { if (prevP) state.pantry[k] = prevP; else delete state.pantry[k]; state.grocery = JSON.parse(prevG); save(); rerenderRecipe(r.id); });
}
function useChips(r, st, id, f) {
  if (!st.uses || !st.uses.length) return '';
  const used = (ui.used && ui.used[id]) || {};
  return `<span class="uses">${st.uses.map((ref) => { const t = stepUses(r, { uses: [ref] }, f)[0]; return t ? `<button class="use ${used[ref] ? 'on' : ''}" data-use="${esc(ref)}" aria-label="Mark ${esc(t)} as used">${(() => { const it = itemAt(r, ref); return it ? itemIc(it) : ''; })()}${esc(t)}</button>` : ''; }).join('')}</span>`;
}
const LEVEL_DOWN = { lots: 'have', have: 'low', low: 'out' };
function useIngredient(r, id, ref, btn) {
  ui.used = ui.used || {}; const used = ui.used[id] || (ui.used[id] = {});
  const it = itemAt(r, ref); if (!it) return;
  if (used[ref]) { // un-mark: just the chip, pantry changes are undone with the toast
    delete used[ref]; $$(`[data-use="${CSS.escape(ref)}"]`).forEach((b) => b.classList.remove('on')); return;
  }
  used[ref] = 1; $$(`[data-use="${CSS.escape(ref)}"]`).forEach((b) => b.classList.add('on')); buzz(10);
  if (!it.pantry || PANTRY_SKIP.test(it.pantry.name)) return;
  const k = pantryKey(it.pantry.name); const cur = levelOf(k);
  if (!cur || cur === 'out') { if (!cur) toast(`Used ✓ — track ${it.pantry.name} in the Pantry to count it down`); return; }
  const prev = { ...state.pantry[k] }; const nx = LEVEL_DOWN[cur]; const gSnap = JSON.stringify(state.grocery);
  state.pantry[k] = { ...prev, level: nx, at: now() };
  let added = false;
  if (nx === 'out' && state.settings.autoRestock !== false) added = addGrocery(it.pantry.name, it.pantry.cat, k, r.title);
  save();
  const lab = { have: 'have some left', low: 'running low', out: 'out' };
  toast(`${it.pantry.name}: ${lab[nx]}${added ? ' · on the list' : ''}`, 'Undo', () => { state.pantry[k] = prev; state.grocery = JSON.parse(gSnap); delete used[ref]; save(); $$(`[data-use="${CSS.escape(ref)}"]`).forEach((b) => b.classList.remove('on')); });
}

// ---------------------------------------------------------------- cook for me (#44)
function cookForMe(r, id) {
  const me = state.profile.me; const you = me ? other(me) : null;
  const lines = [
    `${me ? me + ' is' : "I'm"} craving ${r.title} 🥺 Cook for me tonight? ♥`,
    `Pretty please? ${r.title} would make my whole day ♥`,
    `Hungry heart alert: ${r.title}. Cook it with me? I'll do the dishes 🧽♥`,
    `${you ? you + ', ' : ''}I've been thinking about ${r.title} all day… ♥`,
  ];
  const text = lines[Math.floor(Math.random() * lines.length)];
  const url = location.origin + location.pathname + '#/r/' + id;
  if (navigator.share) navigator.share({ title: 'Cook for me? ♥', text, url }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(() => toast(`Copied — paste it to ${you || 'your love'} ♥`)).catch(() => toast(text));
  else toast(text);
}

// ---------------------------------------------------------------- "More…" sheet on a recipe (keeps the page uncluttered)
function openRecipeMore(r, s, id) {
  const sig = state.signature === id; const pend = pendingTaste(id);
  openSheet(`<div class="cmhead">${s.image ? `<div class="im">${img(thumb(s.image), '')}</div>` : ''}<div><div class="num">${esc(recipeTag(s))}</div><b>${esc(r.title)}</b>${nickLine(id)}</div></div>
    <div class="menu">
      <button data-a="nick">${svg('edit')}<span>${state.nicknames[id] ? 'Change our nickname' : 'Give it our nickname'}</span></button>
      <button data-a="sig">${svg('star')}<span>${sig ? 'Remove as signature dish' : 'Make it our signature dish'}</span></button>
      <button data-a="ourdish">${svg('heart')}<span>${state.ourDish && state.ourDish.id === id ? 'Our dish — change the date' : 'Make it our dish'}</span></button>
      <button data-a="taste">${svg('thumbUp')}<span>${pend ? 'Taste test is on — reveal' : 'Taste test: guess hit or miss'}</span></button>
      ${cookedEntries(id).length ? `<button data-a="secret">${svg('eyeoff')}<span>Rate together in secret</span></button>` : ''}
      <button data-a="date">${svg('heart')}<span>Plan a date night with it</span></button>
      <button data-a="print">${svg('print')}<span>Print</span></button>
      ${r.custom ? `<button data-a="export">${svg('share')}<span>Export file</span></button>` : ''}
      <a href="#/add/${id}">${svg('edit')}<span>Edit recipe</span></a>
      <button data-a="hide">${svg('eyeoff')}<span>Hide meal</span></button>
      <button data-a="del" class="mdanger">${svg('trash')}<span>Delete meal</span></button></div>`, (b) => {
    $$('[data-a]', b).forEach((x) => (x.onclick = () => {
      const a = x.dataset.a;
      if (a === 'nick') openNickname(id, r);
      else if (a === 'sig') { closeSheet(); setSignature(id); rerenderRecipe(id); }
      else if (a === 'ourdish') openOurDish(id);
      else if (a === 'taste') openTasteTest(id);
      else if (a === 'secret') openSecretRate(id);
      else if (a === 'date') openDateNight({ recipeId: id });
      else if (a === 'print') { closeSheet(); setTimeout(printRecipe, 300); }
      else if (a === 'export') { closeSheet(); exportRecipeFile(r); }
      else if (a === 'hide') { closeSheet(); state.hidden[id] = now(); save(); go('#/'); toast('Hidden from your lists', 'Undo', () => { delete state.hidden[id]; save(); router(); }); }
      else if (a === 'del') askDeleteRecipe(id);
    }));
  });
}

// ---------------------------------------------------------------- rate it together (#23)
function heartsScore(id) {
  const es = cookedEntries(id).filter((c) => c.hearts && (c.hearts.Corey || c.hearts.Faith));
  if (!es.length) return null;
  const sum = { Corey: [], Faith: [] }; es.forEach((c) => ['Corey', 'Faith'].forEach((n) => { if (c.hearts[n]) sum[n].push(c.hearts[n]); }));
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const c = avg(sum.Corey), f = avg(sum.Faith); const both = [c, f].filter((x) => x != null);
  return { corey: c, faith: f, score: both.reduce((x, y) => x + y, 0) / both.length, n: es.length };
}
const r1 = (x) => (Math.round(x * 10) / 10).toString();
function heartsPicker(cur) {
  return `<div class="hearts2">${['Corey', 'Faith'].map((n) => `<div class="hp" data-hp="${n}">${hat(n, 18)}<b>${n}</b><div class="rate">${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-hv="${v}" class="${(cur[n] || 0) >= v ? 'on' : ''}" aria-label="${n}: ${v} of 5">${svg('heart')}</button>`).join('')}</div></div>`).join('')}</div>`;
}
function bindHearts(b, cur) {
  $$('[data-hp]', b).forEach((row) => $$('[data-hv]', row).forEach((x) => (x.onclick = () => { const n = row.dataset.hp; const v = +x.dataset.hv; cur[n] = cur[n] === v ? 0 : v; $$('[data-hv]', row).forEach((y) => y.classList.toggle('on', +y.dataset.hv <= cur[n])); })));
}

// ---------------------------------------------------------------- after cooking: confetti (#22), photo nudge (#36), sweet notes (#47)
const SWEET = [
  'Best sous-chef ever. ♥', 'That smelled like home.', 'Another dinner, another memory.', 'Cooked with love — you can taste it.',
  'Table for two, perfectly set.', 'Kitchen dance break earned. ♥', 'Proud of us, chef.', 'Good food, better company.',
];
function afterCooked(id, first) {
  useJars(id); // 2.0 #55
  if (first) { confetti(); playChime('marimba'); }
  const hasPhotoToday = (state.photos[id] || []).some((p) => p.date === todayISO());
  setTimeout(() => {
    if (first) toast('First time making it — a new memory ♥');
    else if (!hasPhotoToday && Math.random() < 0.5 && location.hash === '#/r/' + id) photoNudge(id);
    else if (ACURA && RECIPE_CACHE[id] && pupShare(RECIPE_CACHE[id], ACURA).yes.length && Math.random() < 0.5) toast(`Acura's share: a little plain ${pupShare(RECIPE_CACHE[id], ACURA).yes[0][0].split(' (')[0].toLowerCase()} — before seasoning ♥`);
    else if (Math.random() < 0.6) toast(SWEET[Math.floor(Math.random() * SWEET.length)]);
  }, 2900);
  if (first && !hasPhotoToday) setTimeout(() => { if (location.hash === '#/r/' + id && $('#sheetWrap').hidden) photoNudge(id); }, 6200);
}
function photoNudge(id) {
  const t = $('#toast');
  t.innerHTML = `Snap a photo for your story? <label class="tlink">Add photo<input type="file" accept="image/*" hidden></label>`;
  $('input', t).onchange = (e) => { t.classList.remove('show'); addPhoto(id, e.target.files[0]); };
  t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 6500);
}

// ---------------------------------------------------------------- photo viewer with love stamps (#54)
const STAMPS = [['heart', 'Love', '♥'], ['star', 'Star', '★'], ['kiss', "Chef's kiss", '']];
function stampHTML(ph, small) {
  const s = ph.stamps || []; if (!s.length) return '';
  return `<span class="stamps ${small ? 'sm' : ''}">${s.map((k) => `<i class="st st-${k}">${k === 'kiss' ? '<em>CHEF’S<br>KISS</em>' : k === 'star' ? '★' : '♥'}</i>`).join('')}</span>`;
}
function viewPhoto(id, pid) {
  const ph = (state.photos[id] || []).find((p) => p.id === pid); if (!ph) return;
  const draw = (b) => {
    b.innerHTML = `<div class="phview"><img src="${ph.data}" alt="">${stampHTML(ph)}</div><p class="sub" style="margin-top:8px">${esc(shortDate(ph.date))}</p>
      <div class="small muted" style="margin-top:12px">Love stamps</div>
      <div class="stamprow">${STAMPS.map(([k, n]) => `<button class="${(ph.stamps || []).includes(k) ? 'on' : ''}" data-st="${k}"><i class="st st-${k}">${k === 'kiss' ? '<em>CHEF’S<br>KISS</em>' : k === 'star' ? '★' : '♥'}</i><span>${n}</span></button>`).join('')}</div>
      <div class="foot"><button class="btn danger" id="phDel">Delete</button><button class="btn primary" data-close>Done</button></div>`;
    $$('[data-st]', b).forEach((x) => (x.onclick = () => { const k = x.dataset.st; const s = ph.stamps || []; ph.stamps = s.includes(k) ? s.filter((y) => y !== k) : s.concat(k); if (!ph.stamps.length) delete ph.stamps; save(); buzz(10);
      // in place: the photo itself is never re-inserted (no flicker), only the stamp overlay and this button change
      x.classList.toggle('on', (ph.stamps || []).includes(k)); const pv = $('.phview', b); const old = $('.stamps', pv); if (old) old.remove(); pv.insertAdjacentHTML('beforeend', stampHTML(ph));
      if (location.hash === '#/r/' + id) rerenderRecipe(id); }));
    $('#phDel', b).onclick = () => { closeSheet(); withUndo('Photo deleted', () => { state.photos[id] = state.photos[id].filter((p) => p.id !== pid); }, () => router()); };
  };
  openSheet('', draw);
}

// ---------------------------------------------------------------- bindings for the extras on the recipe page
function bindRecipeExtras(r, s, id, f, cost) {
  $('#haveAdd') && ($('#haveAdd').onclick = () => openMissing(r, s, f));
  $('#moreBtn').onclick = () => openRecipeMore(r, s, id);
  $('#cravBtn').onclick = () => cookForMe(r, id);
  $('#tonightBtn').onclick = () => { const t = tonightPlan(); if (t && t.recipeId === id) { state.tonight = null; save(); toast('Removed from tonight'); } else setTonight(id); rerenderRecipe(id); };
  $('#tasteChip') && ($('#tasteChip').onclick = () => openTasteTest(id));
  $$('[data-love]').forEach((b) => (b.onclick = () => { toggleLove(id, b.dataset.love); const on = !!favWho(id)[b.dataset.love]; b.classList.toggle('on', on); if (on) heartBurst(b); $('#favBtn').classList.toggle('on', !!state.favourites[id]); if (isCoupleFav(id) && on) toast('A favourite for both of you ♥♥'); }));
  $$('button.use').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); useIngredient(r, id, b.dataset.use, b); })); // onclick, not a listener: a patched redraw keeps the button
  if (ui.autoCook === id) { ui.autoCook = null; setTimeout(() => openCook(r, s, f), 120); }
}

// ---------------------------------------------------------------- grocery in No Frills aisle order (#13), swipe rows (#28), date mode (#57)
// update 7: a typical No Frills walk — produce at the door, bakery, deli & meat along the back, dairy, frozen, then the centre aisles
const AISLES = [['produce', 'Produce'], ['bakery', 'Bakery'], ['meat', 'Deli, Meat & Seafood'], ['dairy', 'Dairy & Eggs'], ['frozen', 'Frozen'], ['pantry', 'Pantry & Dry Goods'], ['canned', 'Canned'], ['spices', 'Spices'], ['other', 'Other']];
const AISLE_NAME = Object.fromEntries(AISLES);
function aisleOf(g) {
  if (g.aisle && AISLE_NAME[g.aisle]) return g.aisle;
  const n = (g.name || '').toLowerCase(); const c = g.cat || 'other';
  if (/frozen|ice cream/.test(n) || c === 'frozen') return 'frozen';
  if (c === 'meat') return 'meat';
  if (/\b(bread|buns?|rolls?|tortillas?|wraps?|bagels?|pitas?|naan|hoagie|baguette|croissants?|english muffins?)\b/.test(n)) return 'bakery';
  if (c === 'dairy' || /\b(eggs?|milk|cream|cheese|butter|yogu?rt|ricotta|provolone|mozzarella|cheddar|parmesan)\b/.test(n)) return 'dairy';
  if (c === 'produce') return 'produce';
  if (/canned|\bcans?\b|tomato paste|crushed tomato|diced tomato|tomato sauce|passata|\bbeans\b|chickpeas|broth|stock|coconut milk|pumpkin pur/.test(n)) return 'canned';
  if (c === 'spices' || /\bsalt\b|black pepper|peppercorn|powder|paprika|seasoning|cumin|oregano|thyme|cinnamon|nutmeg|bay lea|ground ginger|sesame seeds|chili powder|spice/.test(n)) return 'spices';
  if (['grains', 'sauces', 'baking'].includes(c)) return 'pantry';
  if (/rice|pasta|noodle|spaghetti|flour|sugar|oil|vinegar|sauce|honey|oats|peanut butter|cornstarch|baking/.test(n)) return 'pantry';
  return 'other';
}
// 2.0 #68: each meal on the list gets a little coloured ribbon, so we can see why something is there (and what to skip if a meal changes)
const RIB_COLS = ['#3E5A9E', '#7A4A96', '#C9A24A', '#4A3A8C', '#C9B8E8', '#222A5C'];
let RIB = {};
function ribbonMeals(items) {
  const titles = new Set(visibleRecipes().map((r) => r.title)); const out = [];
  items.filter((g) => !g.checked && g.from).forEach((g) => g.from.split(', ').forEach((f) => { if (titles.has(f) && !out.includes(f)) out.push(f); }));
  RIB = {}; out.slice(0, RIB_COLS.length).forEach((f, i) => { RIB[f] = RIB_COLS[i]; }); return out.slice(0, RIB_COLS.length);
}
const ribsHTML = (g) => { const r = (g.from || '').split(', ').filter((f) => RIB[f]); return r.length ? `<span class="ribs" aria-hidden="true">${r.map((f) => `<i style="--rb:${RIB[f]}"></i>`).join('')}</span>` : ''; };
function grocRow(g, gd) {
  const who = gd && gd.split && gd.split[g.id];
  return `<li data-g="${g.id}" class="swr ${g.checked ? 'done' : ''}"><div class="swb"><span>${svg('check')}${g.checked ? 'Untick' : 'Got it'}</span><span>Delete${svg('close')}</span></div>
    <div class="swf"><span class="box">${CHECK}</span><span class="txt">${ribsHTML(g)}<span class="gn">${foodIc(g.name, g.cat)}${esc(g.name)}</span>${priceSpark(g.key)}${g.amounts && g.amounts.length ? ` <span class="gamt">${esc(sumAmounts(g.amounts))}</span>` : ''}${g.from ? `<span class="from">for ${esc(g.from)}</span>` : ''}</span>
    ${gd ? `<button class="whobtn ${who ? 'on' : ''}" data-who="${g.id}" aria-label="Who grabs ${esc(g.name)}">${who ? hat(who, 18) : '<span class="nobody">who?</span>'}</button>` : `<button class="del" data-del="${g.id}" aria-label="Remove ${esc(g.name)}">×</button>`}</div></li>`;
}
function dateModeCard(items) {
  const gd = state.groceryDate; const mins = Math.max(0, Math.round((now() - gd.start) / 6e4));
  const got = items.filter((g) => g.checked && (g.checkedAt || 0) >= gd.start);
  let spent = 0, priced = 0; got.forEach((g) => { const p = priceOf(g.key); if (p) { spent += p.price; priced++; } });
  const left = items.filter((g) => !g.checked); const t = tripEstimate();
  const cnt = (n) => left.filter((g) => gd.split[g.id] === n).length;
  return `<div class="gdate"><div class="gd-k">${svg('heart')}GROCERY DATE · ${mins} MIN<button class="x" id="gdEnd" aria-label="Finish">Done</button></div>
    <div class="gd-row"><div><b>~${money(spent)}</b><span>in the cart${got.length ? ` · ${got.length} item${got.length === 1 ? '' : 's'}` : ''}</span></div><div><b>~${money(t.total)}</b><span>still to grab</span></div></div>
    <div class="gd-split"><span>${hat('Corey', 16)}Corey ${cnt('Corey')}</span><span>${hat('Faith', 16)}Faith ${cnt('Faith')}</span><button class="btn sm ghost" id="gdSplit">Split by aisle</button></div>
    <div class="segtext gd-view" style="grid-template-columns:repeat(3,1fr)">${['All', 'Corey', 'Faith'].map((n) => `<button data-gv="${n}" class="${(ui.gview || 'All') === n ? 'on' : ''}">${n === 'All' ? 'Everything' : n + "'s list"}</button>`).join('')}</div></div>`;
}
// 2.0 #69: snap the fridge before shopping; it sits at the top of this trip's list ("do we have milk?"). One photo (state.fridgePhoto), hidden after 4 days.
const frAgo = (t) => { const m = Math.round((now() - t) / 6e4), h = Math.round(m / 60), d = Math.round(m / 1440); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : h < 24 ? h + (h === 1 ? ' hour ago' : ' hours ago') : d === 1 ? 'yesterday' : d + ' days ago'; };
function fridgeHTML() {
  const f = state.fridgePhoto; const fresh = f && now() - f.at < 4 * 864e5;
  const pick = (t) => `<label class="linkbtn frpick">${svg('camera')}<span>${t}</span><input type="file" id="gFridge" accept="image/*" capture="environment" hidden></label>`;
  if (!fresh) return `<div class="frrow">${pick('Snap the fridge before you go')}</div>`;
  return `<figure class="fridge${ui.frBig ? ' big' : ''}"><button class="frimg" id="frBig" aria-label="${ui.frBig ? 'Make the fridge photo smaller' : 'Make the fridge photo bigger'}"><img src="${f.data}" alt="Our fridge before this trip"></button>
    <figcaption><span>Our fridge · ${esc(frAgo(f.at))}</span>${pick('Retake')}<button class="linkbtn" id="frDrop">Remove</button></figcaption></figure>`;
}
function bindFridge(redraw) {
  $('#gFridge') && ($('#gFridge').onchange = (e) => shrinkPhoto(e.target.files[0], 900, 0, 0.66).then((data) => { state.fridgePhoto = { data, at: now() }; save(); redraw(); }).catch(() => toast('Could not read that photo')));
  $('#frBig') && ($('#frBig').onclick = () => { ui.frBig = !ui.frBig; redraw(); });
  $('#frDrop') && ($('#frDrop').onclick = () => { const bak = state.fridgePhoto; delete state.fridgePhoto; save(); redraw(); toast('Fridge photo removed', 'Undo', () => { state.fridgePhoto = bak; save(); redraw(); }); });
}
function viewGrocery() {
  setTop({ title: 'GROCERY LIST' });
  const items = Object.values(state.grocery);
  const left = items.filter((g) => !g.checked).length;
  const done = items.length - left;
  const gd = state.groceryDate && state.groceryDate.on ? state.groceryDate : null;
  if (gd && !gd.split) gd.split = {};
  const gv = gd ? ui.gview || 'All' : 'All';
  const shown = items.filter((g) => gv === 'All' || gd.split[g.id] === gv);
  const meals = ribbonMeals(items);
  render(`<div class="wrap">
    <div class="kicker">${esc(storeName())} run<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">Grocery List</h1>
    <p class="lead hand">${left ? `${left} thing${left === 1 ? '' : 's'} to grab` : items.length ? 'All done — nice.' : 'Empty for now.'}</p>
    ${meals.length > 1 ? `<div class="riblegend">${meals.map((f) => `<span><i style="--rb:${RIB[f]}"></i>${esc(f)}</span>`).join('')}</div>` : ''}
    <div class="storebar"><label class="storesel">${svg('pin')}<select id="gStore" aria-label="Store">${STORES.map(([k, n]) => `<option value="${k}" ${k === curStore() ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <a class="chip" id="gFlyer" href="${flippLink(storeName())}" target="_blank" rel="noopener">${svg('tag')}Flyer</a><button class="chip" id="scanG">${svg('camera')}Receipt</button></div>
    <div class="addrow"><input id="gNew" placeholder="Add an item…" enterkeyhint="done" autocomplete="off"><button class="btn primary" id="gAdd" aria-label="Add">${svg('plus')}</button>
      <select id="gCat" aria-label="Aisle"><option value="">Aisle: auto</option>${AISLES.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></div>
    ${fridgeHTML()}
    ${gd ? dateModeCard(items) : (() => { const t = tripEstimate(); if (!(t.n && t.priced)) return ''; const dn = items.filter((g) => g.checked).length;
      const fine = `${t.priced === t.n ? 'All' : t.priced + ' of ' + t.n} items priced${t.here ? ` (${t.here} at ${esc(storeName())} prices we've paid)` : ''} · ${t.taxN ? `incl. ~${money(t.tax, true)} HST on ${t.taxN} taxable item${t.taxN === 1 ? '' : 's'}` : t.taxOpen ? '' : 'no HST on groceries'}${t.taxOpen ? `${t.taxN ? ' · ' : ''}+13% HST on ${t.taxOpen} unpriced taxable item${t.taxOpen === 1 ? '' : 's'}` : ''} · an estimate`;
      return `<div class="trip trip24"><span>Estimated trip</span><b>~${money(t.total + t.tax)}</b>
        <div class="tcells"><div><b>${items.length - dn}</b><small>to grab</small></div><div><b>${dn}</b><small>in the cart</small></div><div><b>${t.priced}</b><small>priced</small></div></div>
        ${dn ? `<span class="tprog" aria-label="${dn} of ${items.length} in the cart"><i style="transform:scaleX(${(dn / items.length).toFixed(3)})"></i></span>` : ''}<small class="tfine">${fine}</small></div>`; })()}
    <div class="gacts24 ${gd || ui.instore ? 'two' : ''}">${gd ? '' : `<button id="gdStart" ${left ? '' : 'disabled'}>${svg('heart')}<span>Shop together</span></button>`}<button class="${ui.instore ? 'on' : ''}" id="gStoreMode">${svg('cart')}<span>${ui.instore ? 'Done shopping' : 'In the store'}</span></button>
    ${gd || ui.instore ? '' : `<button id="wkBtn">${svg('calendar')}<span>Plan the week</span></button><button id="stBtn">${svg('plus')}<span>Staples</span></button>`}</div>
    ${items.length ? `<p class="small muted swhint">${ui.instore ? 'Tap to tick · hold for recipes and price' : `Swipe → to tick · ← to delete · hold for recipes and price${gd ? ' · tap the hat to say who grabs it' : ''}`}</p>` : ''}
    ${items.length ? `<div class="notepad">${(((state.settings.grocerySort || 'aisle') === 'aisle' ? AISLES : [['all', state.settings.grocerySort === 'recent' ? 'Newest first' : 'A to Z']]).map(([ak, an]) => {
      const rows = shown.filter((g) => !g.checked && (ak === 'all' || aisleOf(g) === ak)).sort((a, b) => (ak === 'all' && state.settings.grocerySort === 'recent' ? (b.at || 0) - (a.at || 0) : a.name.localeCompare(b.name)));
      if (!rows.length) return '';
      return `<div class="pgroup"><div class="gh">${aisleIc(ak === 'all' ? 'other' : ak)}${esc(an)}<span>${rows.length} left</span></div><ul class="checklist glist">${rows.map((g) => grocRow(g, gd)).join('')}</ul></div>`;
    }).join('') + (() => { const ck = shown.filter((g) => g.checked).sort((a, b) => (b.checkedAt || 0) - (a.checkedAt || 0)); return ck.length ? `<details class="pgroup gdone"><summary class="gh">${svg('checks')}<b>In the cart</b><span>${ck.length}</span></summary><ul class="checklist glist">${ck.map((g) => grocRow(g, gd)).join('')}</ul></details>` : ''; })()) || emptyCard('note', 'Nothing here', 'Nothing on this list yet — tap a hat on “Everything” to split it.', '', 'margin-top:14px')}</div>` : emptyCard('note', 'The list is empty', 'Add things above, tap “Add to grocery list” on a recipe, or “+ Grocery list” on anything running low in the Pantry.', '<a class="btn ghost sm" href="#/pantry">Open the Pantry</a>', 'margin-top:16px')}
    ${items.length ? `<div class="gsummary"><span>${done} checked</span><span style="display:flex;gap:8px"><button class="btn sm ghost" id="gClear" ${done ? '' : 'disabled style="opacity:.4"'}>Clear checked</button><button class="btn sm ghost" id="gAll">Clear all</button></span></div>
    <p class="small muted" style="margin-top:10px">Checking something off marks it “Have it” in the Pantry. ${{ az: 'Sorted A to Z', recent: 'Newest first' }[state.settings.grocerySort] || 'Sorted by aisle'}. Change it in Settings.</p>` : ''}
    ${ui.instore ? forgotCard() : dueCard()}${lowJarsCard()}
  </div>`);
  $('#view .wrap').classList.toggle('instore', !!ui.instore);
  const redraw = () => viewGrocery();
  const add = () => {
    const v = $('#gNew').value.trim(); if (!v) return;
    const a = $('#gCat').value;
    addGrocery(v, guessCat(v), pantryKey(v), '');
    if (a) { const g = Object.values(state.grocery).find((x) => x.key === pantryKey(v) && !x.checked); if (g) g.aisle = a; }
    save(); redraw(); $('#gNew').focus();
  };
  $('#gAdd').onclick = add; $('#gNew').onkeydown = (e) => { if (e.key === 'Enter') add(); };
  $('#wkBtn') && ($('#wkBtn').onclick = openWeekPlan);
  $('#stBtn') && ($('#stBtn').onclick = openStaples);
  const tick = (id, li) => {
    const g = state.grocery[id]; if (!g) return; g.checked = !g.checked; g.at = now();
    if (g.checked) { g.checkedAt = now(); g.checkedBy = state.profile.me || null; logBuy(g.key); } else { delete g.checkedAt; delete g.checkedBy; unlogBuy(g.key); }
    if (g.checked && !g.dog) { const p = state.pantry[g.key] || { name: g.name, cat: g.cat }; state.pantry[g.key] = { ...p, level: 'have', at: now() }; }
    save(); if (li) li.classList.toggle('done', g.checked);
    setTimeout(redraw, 260);
  };
  const del = (id) => { const g = state.grocery[id]; if (!g) return; delete state.grocery[id]; if (gd) delete gd.split[id]; save(); redraw(); toast(`Removed ${g.name}`, 'Undo', () => { state.grocery[g.id] = g; save(); redraw(); }); };
  $$('li[data-g]').forEach((li) => {
    longPress(li, () => openGroceryItem(li.dataset.g));
    li.onclick = (e) => { if (li.dataset.sw || li.dataset.lp || e.target.closest('.del,.whobtn')) return; tick(li.dataset.g, li); };
    swipeRow(li, (dir) => { if (dir > 0) tick(li.dataset.g, li); else del(li.dataset.g); });
  });
  $$('[data-del]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); del(b.dataset.del); }));
  $$('[data-who]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const id = b.dataset.who; const cur = gd.split[id]; const nx = !cur ? 'Corey' : cur === 'Corey' ? 'Faith' : null; if (nx) gd.split[id] = nx; else delete gd.split[id]; save(); redraw(); }));
  $('#gClear') && ($('#gClear').onclick = () => { const bak = { ...state.grocery }; Object.values(state.grocery).forEach((g) => { if (g.checked) delete state.grocery[g.id]; }); save(); redraw(); toast('Cleared checked items', 'Undo', () => { state.grocery = bak; save(); redraw(); }); });
  $('#gAll') && ($('#gAll').onclick = () => confirmSheet('Clear the whole list?', 'This removes every item, checked or not.', 'Clear all', () => withUndo('List cleared', () => { state.grocery = {}; }, viewGrocery), true));
  $('#scanG').onclick = openScan; bindFridge(redraw);
  $('#gStore').onchange = (e) => { state.settings.store = e.target.value; save(); redraw(); toast(`Shopping at ${storeName()}`); };
  $('#gStoreMode').onclick = () => { if (ui.instore) stopInstore(); else { ui.instore = true; storeLockOn(); } redraw(); };
  $$('[data-forgot]').forEach((b) => (b.onclick = () => { const x = forgotList()[+b.dataset.forgot]; if (!x) return; addGrocery(x.name, x.cat || guessCat(x.name), x.key, 'forgot'); save(); redraw(); toast(`${x.name} added`); }));
  $('#gdStart') && ($('#gdStart').onclick = () => { state.groceryDate = { on: true, start: now(), split: {} }; ui.gview = 'All'; save(); redraw(); toast('Grocery date ♥ — have fun, you two'); });
  $('#gdSplit') && ($('#gdSplit').onclick = () => {
    const lefts = items.filter((g) => !g.checked); const by = {}; lefts.forEach((g) => { const a = aisleOf(g); (by[a] = by[a] || []).push(g); });
    const tally = { Corey: 0, Faith: 0 };
    AISLES.forEach(([a]) => { const gs = by[a]; if (!gs) return; const who = tally.Corey <= tally.Faith ? 'Corey' : 'Faith'; gs.forEach((g) => { gd.split[g.id] = who; }); tally[who] += gs.length; });
    save(); redraw(); toast(`Split by aisle · Corey ${tally.Corey}, Faith ${tally.Faith}`);
  });
  $$('[data-gv]').forEach((b) => (b.onclick = () => { ui.gview = b.dataset.gv; redraw(); }));
  $('#gdEnd') && ($('#gdEnd').onclick = () => {
    const got = Object.values(state.grocery).filter((g) => g.checked && (g.checkedAt || 0) >= gd.start);
    let spent = 0; got.forEach((g) => { const p = priceOf(g.key); if (p) spent += p.price; });
    const mins = Math.max(1, Math.round((now() - gd.start) / 6e4)); const prev = state.groceryDate;
    state.groceryDate = { ...prev, on: false, end: now() }; save(); redraw();
    toast(`Grocery date done ♥ ${got.length} items · ~${money(spent)} · ${mins} min`, 'Undo', () => { state.groceryDate = prev; save(); redraw(); });
  });
}
// update 12.2: in-store mode keeps the screen awake while the list is open; leaving the tab or tapping Done lets it sleep
let storeLock = null;
async function storeLockOn() { try { if ('wakeLock' in navigator && !storeLock) { storeLock = await navigator.wakeLock.request('screen'); storeLock.addEventListener('release', () => { storeLock = null; }); } } catch (e) { storeLock = null; } }
function stopInstore() { ui.instore = false; if (storeLock) { storeLock.release().catch(() => {}); storeLock = null; } }
window.addEventListener('hashchange', () => { if (ui.instore && !/^#\/grocery/.test(location.hash)) stopInstore(); });
document.addEventListener('visibilitychange', () => { if (ui.instore && document.visibilityState === 'visible' && /^#\/grocery/.test(location.hash)) storeLockOn(); });
// "Forgot anything?": pantry items marked low or out, and staples, that aren't on the list yet
// 2.0 #72: restock rhythm: each tick on the list notes the day we bought it (state.buyLog[key] = [iso...]); after 3 buys
// we know roughly how often (milk weekly, rice monthly) and gently suggest it when it's usually due
function logBuy(key) { const l = state.buyLog || (state.buyLog = {}); const d = todayISO(); const a = l[key] || (l[key] = []); if (a[a.length - 1] !== d) a.push(d); if (a.length > 12) a.splice(0, a.length - 12); }
function unlogBuy(key) { const a = (state.buyLog || {})[key]; if (a && a[a.length - 1] === todayISO()) a.pop(); }
function buyRhythm(key) {
  const a = (state.buyLog || {})[key]; if (!a || a.length < 3) return null;
  const ds = a.map((d) => new Date(d + 'T12:00').getTime()); const gaps = ds.slice(1).map((d, i) => (d - ds[i]) / 864e5).filter((g) => g >= 2);
  if (gaps.length < 2) return null; const every = Math.round(gaps.reduce((x, y) => x + y, 0) / gaps.length);
  const since = daysSince(a[a.length - 1]);
  return { every, since, due: since >= Math.max(2, Math.round(every * 0.9)) };
}
const rhythmWord = (n) => (n <= 8 ? 'weekly' : n <= 16 ? 'every 2 weeks' : n <= 40 ? 'monthly' : `every ${Math.round(n / 7)} weeks`);
function forgotList() {
  const seen = new Set(Object.values(state.grocery).filter((g) => !g.checked || (g.checkedAt && new Date(g.checkedAt).toDateString() === new Date().toDateString()) || !buyRhythm(g.key)).map((g) => g.key)); const out = []; // anything on the list (a ticked staple that's due again counts as off it)
  Object.keys(state.buyLog || {}).forEach((key) => { const b = buyRhythm(key); const p = state.pantry[key]; if (b && b.due && !seen.has(key) && p && p.name && p.level !== 'lots') { seen.add(key); out.push({ key, name: p.name, cat: p.cat, why: 'due', every: b.every }); } });
  Object.entries(state.pantry).forEach(([key, p]) => { if ((p.level === 'low' || p.level === 'out') && !seen.has(key)) { seen.add(key); out.push({ key, name: p.name, cat: p.cat, why: p.level === 'out' ? 'out' : 'low' }); } });
  staplesList().forEach((x) => { const key = pantryKey(x.name); if (!seen.has(key) && levelOf(key) !== 'lots') { seen.add(key); out.push({ key, name: x.name, cat: x.cat, why: 'staple' }); } });
  return out.slice(0, 10);
}
// 2.0 #72: outside the store, only the staples that are usually due by now (they lead forgotList, so the indexes match)
function dueCard() {
  const l = forgotList().filter((x) => x.why === 'due'); if (!l.length) return '';
  return `<div class="sec forgot due"><div class="sec-title">Usually due about now</div><div class="chips">${l.map((x, i) => `<button class="chip" data-forgot="${i}">${svg('plus')}${esc(x.name)}<small>usually ${rhythmWord(x.every)}</small></button>`).join('')}</div></div>`;
}
function forgotCard() {
  const l = forgotList(); if (!l.length) return '';
  return `<div class="sec forgot"><div class="sec-title">Forgot anything?</div><div class="chips">${l.map((x, i) => `<button class="chip" data-forgot="${i}">${svg('plus')}${esc(x.name)}<small>${x.why === 'due' ? `usually ${rhythmWord(x.every)}` : x.why === 'staple' ? 'staple' : x.why === 'out' ? 'out' : 'low'}</small></button>`).join('')}</div></div>`;
}
// hold a grocery row: which recipes need it, what we paid for it here, and a Flipp search
function longPress(el, fn) {
  let t = null, x0 = 0, y0 = 0;
  const cancel = () => { clearTimeout(t); t = null; };
  el.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; delete el.dataset.lp; cancel(); t = setTimeout(() => { t = null; el.dataset.lp = '1'; buzz(15); fn(); setTimeout(() => { delete el.dataset.lp; }, 600); }, 520); }, { passive: true });
  el.addEventListener('touchmove', (e) => { if (t && (Math.abs(e.touches[0].clientX - x0) > 8 || Math.abs(e.touches[0].clientY - y0) > 8)) cancel(); }, { passive: true });
  el.addEventListener('touchend', cancel, { passive: true }); el.addEventListener('touchcancel', cancel, { passive: true });
  el.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!el.dataset.lp) fn(); });
}
function openGroceryItem(id) {
  const g = state.grocery[id]; if (!g) return;
  const base = (n) => String(n).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z ]/g, ' ').trim().replace(/\s+/g, ' ').replace(/(e?s)$/, '');
  const gb = base(g.name);
  const uses = visibleRecipes().filter((r) => (r.pantry || []).some((p) => pantryKey(p.name) === g.key || base(p.name) === gb));
  const here = (state.storePrices[curStore()] || {})[g.key]; const p = priceOf(g.key);
  const others = STORES.filter(([k]) => k !== curStore() && state.storePrices[k] && state.storePrices[k][g.key]).map(([k, n]) => `${esc(n)} ${money(state.storePrices[k][g.key].price, true)}`);
  openSheet(`<h2>${esc(g.name)}</h2><p class="sub">${uses.length ? `In ${uses.length} of our recipes` : 'Not in any of our recipes'}${g.from ? ` · added for ${esc(g.from)}` : ''}</p>
    ${uses.length ? `<ul class="cooked">${uses.map((r) => `<li><a href="#/r/${r.id}" data-close style="flex:1;color:inherit;text-decoration:none"><div class="t">${esc(r.title)}</div><div class="d">${esc(catOf(r.category).name)}</div></a></li>`).join('')}</ul>` : ''}
    <div class="setrow"><span class="l"><b>Price at ${esc(storeName())}</b><span>${here ? `We paid ${money(here.price, true)} · ${esc(shortDate(here.date))}` : p ? `No ${esc(storeName())} price yet · estimate ${money(p.price, true)}` : 'No price yet'}${others.length ? ` · ${others.join(' · ')}` : ''}</span></span><input class="numin" id="giPrice" type="number" inputmode="decimal" step="0.01" min="0" style="width:96px" placeholder="$" value="${here ? here.price : ''}"></div>
    <div class="foot"><a class="btn ghost" href="${flippLink(g.name)}" target="_blank" rel="noopener">${svg('tag')}Find on Flipp</a><button class="btn primary" id="giSave">Done</button></div>`, (b) => {
    $('#giSave', b).onclick = () => {
      const v = Math.round((parseFloat($('#giPrice', b).value) || 0) * 100) / 100;
      if (v > 0 && (!here || here.price !== v)) { rememberStorePrice(g.key, v, g.name, 'entry'); logPrice(g.key, v, g.name); state.prices[g.key] = { price: v, at: now(), date: todayISO(), src: 'entry', name: g.name }; save(); toast(`${g.name}: ${money(v, true)} at ${storeName()}`); }
      closeSheet(); viewGrocery();
    };
  });
}
function swipeRow(li, done) {
  const f = $('.swf', li); if (!f) return;
  let sx = null, sy = 0, dx = 0, on = false;
  li.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; on = false; if (sx < 26) sx = null; }, { passive: true });
  li.addEventListener('touchmove', (e) => {
    if (sx == null) return; const t = e.touches[0]; dx = t.clientX - sx; const dy = t.clientY - sy;
    if (!on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sx = null; return; } if (Math.abs(dx) > 12) { on = true; li.dataset.sw = '1'; } }
    if (on) { e.preventDefault(); f.style.transition = 'none'; f.style.transform = `translateX(${dx}px)`; li.classList.toggle('swr-l', dx < 0); li.classList.toggle('swr-go', Math.abs(dx) > 90); }
  }, { passive: false });
  li.addEventListener('touchend', () => {
    if (sx == null) return; sx = null;
    if (!on) return;
    const go = Math.abs(dx) > 90; f.style.transition = 'transform .2s ease';
    if (go && dx < 0) { f.style.transform = 'translateX(-110%)'; buzz(15); setTimeout(() => done(-1), 180); }
    else { f.style.transform = ''; if (go) { buzz(12); done(1); } }
    setTimeout(() => { delete li.dataset.sw; li.classList.remove('swr-l', 'swr-go'); }, 260);
  }, { passive: true });
}

// ---------------------------------------------------------------- streak (#19)
function weekStart(iso) { const d = dateOf(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoOf(d); }
function streakInfo() {
  const counts = {}; realDinners().forEach((c) => { const k = weekStart(c.date); counts[k] = (counts[k] || 0) + 1; });
  const wk = weekStart(todayISO()); const thisWeek = counts[wk] || 0;
  let cur = thisWeek >= 3 ? wk : addDaysISO(wk, -7); let streak = 0;
  while ((counts[cur] || 0) >= 3) { streak++; cur = addDaysISO(cur, -7); }
  let best = 0, run = 0; const weeks = Object.keys(counts).sort();
  if (weeks.length) { let w = weeks[0]; while (w <= wk) { if ((counts[w] || 0) >= 3) { run++; best = Math.max(best, run); } else run = 0; w = addDaysISO(w, 7); } }
  return { streak, thisWeek, best, toGo: Math.max(0, 3 - thisWeek) };
}
function streakHTML(si) {
  return `<div class="streak ${si.streak ? 'on' : ''}"><svg viewBox="0 0 24 24" class="flame" aria-hidden="true">${ICON.flame}</svg>
    <div><b>${si.streak ? `${si.streak}-week streak` : 'Start a streak'}</b><span>${si.toGo ? `${si.thisWeek} of 3 dinners this week — ${si.toGo} more to ${si.streak ? 'keep it going' : 'light the flame'}` : '3+ dinners this week ✓'}${si.best > si.streak ? ` · best ${si.best}` : ''}</span></div></div>`;
}

// ---------------------------------------------------------------- badges (#20) — extends the milestones (keys are add-only)
const MILESTONES = [
  ['d1', 'First dinner logged', (x) => x.n >= 1, 'pot'], ['d10', '10 dinners together', (x) => x.n >= 10, 'pot'], ['d25', '25 dinners together', (x) => x.n >= 25, 'pot'],
  ['d50', '50 dinners together', (x) => x.n >= 50, 'pot'], ['d100', '100 dinners together', (x) => x.n >= 100, 'pot'],
  ['r5', '5 different recipes tried', (x) => x.distinct >= 5, 'book'], ['rall', 'Cooked every recipe in the book', (x) => x.allBook, 'book'],
  ['p1', 'First photo memory', (x) => x.photos >= 1, 'camera'], ['p10', '10 photo memories', (x) => x.photos >= 10, 'camera'],
  ['c10', 'Corey cooked 10 dinners', (x) => x.corey >= 10, 'hat'], ['f10', 'Faith cooked 10 dinners', (x) => x.faith >= 10, 'hat'],
  ['b10', '10 dinners cooked together', (x) => x.both >= 10, 'users'], ['bud', 'A whole month inside the budget', (x) => x.budgetMonth, 'medal'],
  // update 3
  ['cats', 'Tried every category', (x) => x.allCats, 'star'], ['w3', '3-week cooking streak', (x) => x.bestStreak >= 3, 'flame'], ['w8', '8-week cooking streak', (x) => x.bestStreak >= 8, 'flame'],
  ['dn1', 'First date night in', (x) => x.dateNights >= 1, 'candle'], ['tt1', 'First taste test', (x) => x.taste >= 1, 'thumbUp'], ['cf3', '3 favourites you both love', (x) => x.coupleFavs >= 3, 'heart'],
  ['sig', 'Picked a signature dish', (x) => x.sig, 'star'], ['jar', 'Made a wish from the dessert jar', (x) => x.jarMade >= 1, 'jar'], ['ac1', "Acura's first batch of treats", (x) => x.acura >= 1, 'paw'],
  // update 7
  ['wk5', 'Planned five dinners ahead', (x) => x.planned >= 5, 'calendar'], ['ty1', 'First thank-you note', (x) => x.thanks >= 1, 'heart'],
  ['mm1', 'First mystery meal revealed', (x) => x.mystery, 'eyeoff'], ['pl3', 'Three places we love', (x) => x.places >= 3, 'star'],
  ['dm1', 'Our first date-in menu', (x) => x.menus >= 1, 'candle'], ['acp1', "First photo on Acura's wall", (x) => x.acPhotos >= 1, 'camera'],
];
function milestoneFacts() {
  const all = realDinners();
  const ids = new Set(all.map((c) => c.recipeId).filter((id) => id !== 'other'));
  const months = {}; Object.values(state.cooked).forEach((c) => { const k = c.date.slice(0, 7); months[k] = (months[k] || 0) + Number(c.amount || 0); });
  const cnt = (n) => all.filter((c) => c.by === n || c.by === 'Both').length;
  const cats = INDEX.categories.filter((c) => INDEX.recipes.some((r) => r.category === c.slug));
  return {
    n: all.length, distinct: ids.size, allBook: INDEX.recipes.length > 0 && INDEX.recipes.every((r) => ids.has(r.id)),
    photos: Object.values(state.photos).flat().length, corey: cnt('Corey'), faith: cnt('Faith'), both: all.filter((c) => c.by === 'Both').length,
    budgetMonth: Object.entries(months).some(([k, v]) => k < monthKey() && v > 0 && v <= state.settings.budgetMax && all.filter((c) => c.date.startsWith(k)).length >= 8),
    allCats: cats.length > 0 && cats.every((c) => all.some((d) => { const s = summary(d.recipeId); return s && s.category === c.slug; })),
    bestStreak: streakInfo().best,
    dateNights: all.filter((c) => { const s = summary(c.recipeId); return (s && ((s.tags || {}).occasion || []).includes('date-night')) || (state.dateNight && state.dateNight.date === c.date); }).length,
    taste: Object.values(state.tasteTests).filter((t) => t.result).length,
    coupleFavs: Object.keys(state.favBy).filter(isCoupleFav).length, sig: !!state.signature,
    jarMade: Object.values(state.dessertJar).filter((d) => d.made).length,
    acura: Object.keys((state.acura && state.acura.baked) || {}).length,
    planned: Object.keys(state.plan).length, thanks: Object.keys(state.thanks).length, mystery: !!(state.mystery && state.mystery.revealed),
    places: Object.keys(state.places).length, menus: Object.keys(state.dateMenus).length, acPhotos: Object.keys((state.acura && state.acura.photos) || {}).length,
  };
}
// ---------------------------------------------------------------- update 12.7: monthly cooking challenge (tied to Badges)
// One challenge a month, the same on both phones (picked by the month), measured only from what we already log. Finishing
// it earns a badge saved as milestones['ch-YYYY-MM'] (an added key in the existing milestones collection).
const prevMonthKey = (mk = monthKey()) => { const [y, m] = mk.split('-').map(Number); return monthKey(new Date(y, m - 2, 1)); };
const monthShort = (mk) => { const [y, m] = mk.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' }); };
const inMonth = (mk) => realDinners().filter((c) => c.date && c.date.startsWith(mk) && c.recipeId !== 'other');
const CHALLENGES = {
  home12: { title: '12 dinners at home', text: 'Cook 12 dinners at home this month', icon: 'pot', measure: (mk) => [inMonth(mk).length, 12] },
  both4: { title: 'Cook together 4 times', text: 'Make 4 dinners side by side (log them as Both)', icon: 'users', measure: (mk) => [inMonth(mk).filter((c) => c.by === 'Both').length, 4] },
  new3: { title: '3 new recipes', text: 'Try 3 recipes we’ve never cooked before', icon: 'book', measure: (mk) => { const before = new Set(realDinners().filter((c) => c.date < mk).map((c) => c.recipeId)); return [new Set(inMonth(mk).map((c) => c.recipeId).filter((id) => summary(id) && !before.has(id))).size, 3]; } },
  cats4: { title: '4 chapters', text: 'Cook from 4 different chapters of the book', icon: 'star', measure: (mk) => [new Set(inMonth(mk).map((c) => (summary(c.recipeId) || {}).category).filter(Boolean)).size, 4] },
  plan5: { title: 'Plan 5 dinners ahead', text: 'Plan 5 dinners this month with Plan the week or the calendar', icon: 'calendar', measure: (mk) => [Object.keys(state.plan).filter((d) => d.startsWith(mk)).length, 5] },
  soup2: { title: 'Two soup nights', text: 'Make 2 soup or stew dinners — it’s soup season', icon: 'bowl', measure: (mk) => [inMonth(mk).filter((c) => (summary(c.recipeId) || {}).category === 'comfort-soups').length, 2] },
};
const CHALLENGE_BY_MONTH = ['home12', 'both4', 'new3', 'cats4', 'plan5', 'both4', 'new3', 'cats4', 'plan5', 'soup2', 'soup2', 'both4'];
function challengeFor(mk = monthKey()) { return CHALLENGES[CHALLENGE_BY_MONTH[+mk.slice(5, 7) - 1]]; }
function challengeCard() {
  const mk = monthKey(); const c = challengeFor(mk); const [have, need] = c.measure(mk); const done = state.milestones['ch-' + mk];
  const left = new Date(+mk.slice(0, 4), +mk.slice(5, 7), 0).getDate() - new Date().getDate();
  return `<div class="card chal ${done ? 'done' : ''}"><div class="chk">${svg(c.icon)}${esc(new Date().toLocaleDateString('en-CA', { month: 'long' }).toUpperCase())} CHALLENGE</div>
    <h3>${esc(c.title)}</h3><p class="hand">${esc(c.text)}</p>
    <div class="chbar"><i style="width:${Math.min(100, (Math.min(have, need) / need) * 100)}%"></i></div>
    <div class="chfoot"><b>${Math.min(have, need)} of ${need}</b><span>${done ? 'Badge earned ♥' : left > 0 ? `${left} day${left === 1 ? '' : 's'} left` : 'Last day!'}</span></div>
    ${done ? `<span class="chstamp">${svg('medal')}Done</span>` : ''}</div>`;
}
function challengeBadges() {
  const got = Object.keys(state.milestones).filter((k) => /^ch-\d{4}-\d{2}$/.test(k)).sort();
  if (!got.length) return '';
  return `<div class="chbadges"><div class="small muted">Monthly challenges · ${got.length} earned</div><div class="badges">${got.map((k) => { const mk = k.slice(3); const c = challengeFor(mk); return `<div class="bdg on"><span class="bm"><svg viewBox="0 0 24 24">${ICON[c.icon] || ICON.medal}</svg></span><b>${esc(c.title)}</b><small>${esc(monthShort(mk))}</small></div>`; }).join('')}</div></div>`;
}
function badgeGrid() {
  // earned first (oldest first), then the locked ones; only the first 9 show until "Show all" (uncluttered)
  const got = MILESTONES.filter(([k]) => state.milestones[k]).length;
  const list = MILESTONES.filter(([k]) => state.milestones[k]).sort((a, b) => String(state.milestones[a[0]]).localeCompare(String(state.milestones[b[0]]))).concat(MILESTONES.filter(([k]) => !state.milestones[k]));
  const one = ([k, label, , ic]) => { const on = state.milestones[k]; return `<div class="bdg ${on ? 'on' : ''}" title="${esc(label)}"><span class="bm"><svg viewBox="0 0 24 24">${ICON[ic] || ICON.star}</svg></span><b>${esc(label)}</b>${on ? `<small>${esc(shortDate(on))}</small>` : ''}</div>`; };
  const first = list.slice(0, 9), rest = list.slice(9);
  return `<div class="sec"><div class="sec-title">Badges<span class="act">${got} of ${MILESTONES.length}</span></div><div class="badges">${first.map(one).join('')}</div>${rest.length ? `<details class="bmore"><summary>Show all ${MILESTONES.length} badges</summary><div class="badges">${rest.map(one).join('')}</div></details>` : ''}</div>`.replace(/<\/div>$/, challengeBadges() + '</div>');
}

// ---------------------------------------------------------------- coin flip: who's on dishes (#52)
function openCoinFlip() {
  let flipping = false;
  const tally = () => { const m = monthKey(); const t = { Corey: 0, Faith: 0 }; Object.values(state.dishes).forEach((d) => { if (d.date.startsWith(m)) t[d.who]++; }); return t; };
  const draw = (b, res) => {
    const t = tally();
    b.innerHTML = `<h2>Who's on dishes?</h2><p class="sub">Gold hat for Corey, lavender for Faith. The coin has spoken — no appeals.</p>
      <div class="coinwrap"><div class="coin ${res ? 'show-' + res.toLowerCase() : ''}" id="coin"><div class="cf c">${hat('Corey', 54)}<b>COREY</b></div><div class="cf f">${hat('Faith', 54)}<b>FAITH</b></div></div></div>
      <p class="coinres" id="coinRes">${res ? `<b>${res}</b> is on dishes tonight ♥` : '&nbsp;'}</p>
      <p class="small muted" style="text-align:center">This month · Corey ${t.Corey} · Faith ${t.Faith}</p>
      <div class="foot"><button class="btn" data-close>Close</button><button class="btn gold" id="flip">${res ? 'Best of three?' : 'Flip the coin'}</button></div>`;
    $('#flip', b).onclick = () => {
      if (flipping) return; flipping = true; actx();
      const who = Math.random() < 0.5 ? 'Corey' : 'Faith'; const c = $('#coin', b);
      c.className = 'coin'; void c.offsetWidth; c.classList.add(reducedMotion() ? 'show-' + who.toLowerCase() : 'flip-' + who.toLowerCase());
      if (state.settings.sounds) tone(2400, 0, 0.05, 0.05);
      setTimeout(() => { flipping = false; const id = uid(); state.dishes[id] = { id, date: todayISO(), who, at: now() }; save(); buzz(20); playChime('ding'); draw(b, who); }, reducedMotion() ? 50 : 1700);
    };
  };
  openSheet('', (b) => draw(b, null));
}

// ---------------------------------------------------------------- taste test (#53)
function pendingTaste(rid) { return Object.values(state.tasteTests).find((t) => t.recipeId === rid && !t.result) || null; }
function tasteScore() { const s = { Corey: 0, Faith: 0, n: 0 }; Object.values(state.tasteTests).forEach((t) => { if (!t.result) return; s.n++; ['Corey', 'Faith'].forEach((n) => { if (t.guesses[n] && t.guesses[n] === t.result) s[n]++; }); }); return s; }
function openTasteTest(rid) {
  const s = summary(rid); if (!s) return;
  const pend = pendingTaste(rid);
  if (pend) {
    openSheet(`<h2>Taste test · the verdict</h2><p class="sub">${esc(s.title)} — Corey guessed <b>${esc(pend.guesses.Corey || '—')}</b>, Faith guessed <b>${esc(pend.guesses.Faith || '—')}</b>. So… was it a hit?</p>
      <div class="btnrow" style="margin-top:16px"><button class="btn ghost" data-res="miss">${svg('thumbDown')}Miss</button><button class="btn gold" data-res="hit">${svg('thumbUp')}Hit!</button></div>
      <div class="foot"><button class="btn" id="ttCancel">Cancel the test</button><button class="btn" data-close>Later</button></div>`, (b) => {
      $$('[data-res]', b).forEach((x) => (x.onclick = () => { resolveTaste(pend, x.dataset.res); closeSheet(); }));
      $('#ttCancel', b).onclick = () => { delete state.tasteTests[pend.id]; save(); closeSheet(); router(); };
    });
    return;
  }
  const g = {};
  openSheet(`<h2>Taste test</h2><p class="sub">Before you cook ${esc(s.title)}: will it be a hit or a miss? Each make a guess — we'll keep score.</p>
    ${['Corey', 'Faith'].map((n) => `<div class="field"><label>${hat(n, 16)} ${n} says</label><div class="segtext" data-g="${n}" style="grid-template-columns:1fr 1fr"><button data-v="hit">Hit</button><button data-v="miss">Miss</button></div></div>`).join('')}
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="ttGo">Lock in our guesses</button></div>`, (b) => {
    $$('[data-g]', b).forEach((row) => $$('button', row).forEach((x) => (x.onclick = () => { g[row.dataset.g] = x.dataset.v; $$('button', row).forEach((y) => y.classList.toggle('on', y === x)); })));
    $('#ttGo', b).onclick = () => { if (!g.Corey && !g.Faith) { toast('Make a guess first'); return; } const id = uid(); state.tasteTests[id] = { id, recipeId: rid, date: todayISO(), guesses: { ...g }, result: null, at: now() }; save(); closeSheet(); toast('Guesses locked 🔒 — reveal after you taste it'); router(); };
  });
}
function resolveTaste(t, res) {
  t.result = res; t.resolvedAt = now(); save();
  const right = ['Corey', 'Faith'].filter((n) => t.guesses[n] === res);
  toast(right.length === 2 ? 'You both called it ♥' : right.length ? `${right[0]} called it! +1` : 'Neither of you saw that coming 😄');
  checkMilestones(); router();
}

// ---------------------------------------------------------------- dessert wish jar (#50)
function openDessertJar() {
  const draw = (b, pulled) => {
    const sh = $('.sheet'); const y = sh ? sh.scrollTop : 0; queueMicrotask(() => { if (sh && y) sh.scrollTop = y; });
    const items = Object.values(state.dessertJar).sort((x, y) => (x.made ? 1 : 0) - (y.made ? 1 : 0) || y.at - x.at);
    const open = items.filter((d) => !d.made);
    b.innerHTML = `<h2>Dessert wish jar</h2><p class="sub">Drop in sweet ideas. When you want a treat, pull one out at random.</p>
      <div class="addrow" style="grid-template-columns:1fr 46px"><input id="djIn" placeholder="e.g. Molten chocolate cake" maxlength="60" autocomplete="off" enterkeyhint="done"><button class="btn primary" id="djAdd" aria-label="Add">${svg('plus')}</button></div>
      ${pulled ? `<div class="jarpull"><small>FROM THE JAR</small><b>${esc(pulled.text)}</b><span>${pulled.by ? 'wished by ' + esc(pulled.by) : ''}</span><button class="btn sm gold" id="djMade">We made it ♥</button></div>` : ''}
      <ul class="cooked jarlist">${items.map((d) => `<li class="${d.made ? 'made' : ''}"><div><div class="t">${esc(d.text)}</div><div class="d">${d.made ? 'made ' + esc(shortDate(d.made)) : d.by ? 'from ' + esc(d.by) : ''}</div></div><button class="del" data-dj="${d.id}" aria-label="Remove">×</button></li>`).join('') || '<li><div class="d">The jar is empty — add the first wish.</div></li>'}</ul>
      <div class="foot"><button class="btn" data-close>Close</button><button class="btn gold" id="djPull" ${open.length ? '' : 'disabled style="opacity:.4"'}>${svg('jar')}Pull one out</button></div>`;
    const add = () => { const v = $('#djIn', b).value.trim(); if (!v) return; const id = uid(); state.dessertJar[id] = { id, text: v, by: state.profile.me || null, date: todayISO(), at: now() }; save(); draw(b); $('#djIn', b).focus(); };
    $('#djAdd', b).onclick = add; $('#djIn', b).onkeydown = (e) => { if (e.key === 'Enter') add(); };
    $('#djPull', b).onclick = () => { const o = Object.values(state.dessertJar).filter((d) => !d.made); if (!o.length) return; buzz(15); playChime('harp'); draw(b, o[Math.floor(Math.random() * o.length)]); };
    $('#djMade', b) && ($('#djMade', b).onclick = () => { state.dessertJar[pulled.id].made = todayISO(); save(); checkMilestones(); draw(b); toast('Sweet ♥'); });
    $$('[data-dj]', b).forEach((x) => (x.onclick = () => { const d = state.dessertJar[x.dataset.dj]; delete state.dessertJar[x.dataset.dj]; save(); draw(b); toast('Removed', 'Undo', () => { state.dessertJar[d.id] = d; save(); if (!$('#sheetWrap').hidden) draw(b); }); }));
  };
  openSheet('', (b) => draw(b));
}

// ---------------------------------------------------------------- kitchen playlist (#49)
function openPlaylist() {
  const mine = state.settings.playlist;
  const links = [
    ['Spotify · cooking playlists', 'https://open.spotify.com/search/cooking%20dinner%20playlist/playlists'],
    ['Spotify · cozy jazz for dinner', 'https://open.spotify.com/search/dinner%20jazz/playlists'],
    ['Apple Music · cooking playlists', 'https://music.apple.com/ca/search?term=cooking%20playlist'],
    ['Apple Music · dinner for two', 'https://music.apple.com/ca/search?term=romantic%20dinner'],
  ];
  openSheet(`<h2>Kitchen playlist</h2><p class="sub">Music while you cook — opens in Spotify or Apple Music.</p>
    <div class="menu">${mine ? `<a href="${esc(mine)}" target="_blank" rel="noopener">${svg('heart')}<span><b>Our playlist</b></span></a>` : ''}${links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${svg('music')}<span>${esc(n)}</span></a>`).join('')}</div>
    <div class="field"><label for="plIn">Our own playlist link</label><input id="plIn" type="url" inputmode="url" placeholder="Paste a Spotify or Apple Music link" value="${esc(mine || '')}" autocomplete="off"></div>
    <div class="foot"><button class="btn" data-close>Close</button><button class="btn primary" id="plSave">Save link</button></div>`, (b) => {
    $('#plSave', b).onclick = () => { const v = $('#plIn', b).value.trim(); if (v && !/^https?:\/\//i.test(v)) { toast('Paste a full link starting with https://'); return; } state.settings.playlist = v; save(); closeSheet(); toast(v ? 'Saved our playlist ♥' : 'Playlist link removed'); };
  });
}

// ---------------------------------------------------------------- date night planner + countdown (#51)
function openDateNight(pre = {}) {
  const dn = state.dateNight && -daysSince(state.dateNight.date) >= 0 ? state.dateNight : null;
  const cur = { date: pre.date || (dn && dn.date) || isoPlus(((6 - new Date().getDay()) + 7) % 7 || 7), time: (dn && dn.time) || '19:00', recipeId: pre.recipeId || (dn && dn.recipeId) || '', note: (dn && dn.note) || '' };
  const list = visibleRecipes().slice().sort((a, b) => (((b.tags || {}).occasion || []).includes('date-night') - ((a.tags || {}).occasion || []).includes('date-night')) || a.title.localeCompare(b.title));
  openSheet(`<h2>Date night in</h2><p class="sub">Pick the night and the dinner — Home will count down to it.</p>
    <div class="btnrow" style="margin-top:6px"><div class="field"><label for="dnD">Date</label><input id="dnD" type="date" value="${cur.date}" min="${todayISO()}"></div><div class="field"><label for="dnT">Time</label><input id="dnT" type="time" value="${cur.time}"></div></div>
    <div class="field"><label for="dnR">What we're cooking</label><select id="dnR"><option value="">Decide later</option>${list.map((r) => `<option value="${r.id}" ${r.id === cur.recipeId ? 'selected' : ''}>${esc(r.title)}${((r.tags || {}).occasion || []).includes('date-night') ? ' ♥' : ''}</option>`).join('')}</select></div>
    <div class="field"><label for="dnN">A little note (optional)</label><input id="dnN" maxlength="80" value="${esc(cur.note)}" placeholder="e.g. candles + our song" autocomplete="off"></div>
    <div class="foot"><button class="btn" id="dnDel">${dn ? 'Cancel date' : 'Close'}</button><button class="btn gold" id="dnOk">Save date night</button></div>`, (b) => {
    $('#dnOk', b).onclick = () => { const d = $('#dnD', b).value; if (!d) { toast('Pick a date'); return; } state.dateNight = { date: d, time: $('#dnT', b).value || '19:00', recipeId: $('#dnR', b).value || null, note: $('#dnN', b).value.trim(), by: state.profile.me || null, at: now() }; save(); closeSheet(); toast('Date night saved ♥'); router(); };
    $('#dnDel', b).onclick = () => { if (dn) { const prev = state.dateNight; state.dateNight = null; save(); closeSheet(); router(); toast('Date night cancelled', 'Undo', () => { state.dateNight = prev; save(); router(); }); } else closeSheet(); };
  });
}
function dateNightCard() {
  const dn = dateNightInfo();
  if (!dn) return `<button class="tooltile wide" id="dnPlan">${svg('candle')}<span><b>Plan a date night in</b><small>Pick a night and a dinner — we'll count down</small></span></button>`;
  const when = dateOf(dn.date).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
  return `<div class="dncard"><div class="dn-n"><b>${dn.days === 0 ? '♥' : dn.days}</b><span>${dn.days === 0 ? 'tonight' : dn.days === 1 ? 'day to go' : 'days to go'}</span></div>
    <div class="dn-t"><small>DATE NIGHT IN</small><b>${esc(when)}${dn.time ? ' · ' + fmtTime(eatTime({ eatAt: dn.time })) : ''}</b><span>${dn.s ? esc(dn.s.title) : 'Dinner to be decided'}${dn.note ? ' · ' + esc(dn.note) : ''}</span></div>
    <div class="dn-a">${dn.s ? `<a class="btn sm gold" href="#/r/${dn.s.id}">Recipe</a>` : ''}<button class="btn sm ghost" id="dnPlan">Edit</button></div></div>`;
}

// ---------------------------------------------------------------- signature dish (#55)
function openPickSignature() {
  const favs = Object.keys(state.favourites).map(summary).filter(Boolean);
  const cookedIds = [...new Set(realDinners().map((c) => c.recipeId))].map(summary).filter(Boolean).filter((r) => !state.favourites[r.id]);
  const list = favs.concat(cookedIds);
  openSheet(`<h2>Our signature dish</h2><p class="sub">The one you'd make to impress — it gets a special spot and a gold badge.</p>
    <div class="rlist" style="margin-top:10px">${list.map((x) => `<button class="rcard pick2" data-sig="${x.id}"><div class="im">${x.image ? img(thumb(x.image), x.title) : placeholderArt(x)}</div><div><div class="num">${esc(recipeTag(x))}${state.signature === x.id ? ' · ★ current' : ''}</div><div class="t">${esc(x.title)}</div></div></button>`).join('') || '<div class="empty" data-art="heart">Favourite or cook a few recipes first.</div>'}</div>
    <div class="foot"><button class="btn" data-close>Cancel</button>${state.signature ? '<button class="btn" id="sigClear">Clear</button>' : ''}</div>`, (b) => {
    $$('[data-sig]', b).forEach((x) => (x.onclick = () => { closeSheet(); state.signature = x.dataset.sig; save(); checkMilestones(); router(); toast('Our signature dish ★'); }));
    $('#sigClear', b) && ($('#sigClear', b).onclick = () => { closeSheet(); setSignature(state.signature); router(); });
  });
}

// ---------------------------------------------------------------- year in review (#59)
function yearInReviewDue() {
  const t = new Date(); const y = t.getMonth() === 11 ? t.getFullYear() : t.getMonth() === 0 && t.getDate() <= 15 ? t.getFullYear() - 1 : null;
  return y && realDinners().some((c) => c.date.startsWith(String(y))) ? y : null;
}
function yearStats(y) {
  const ys = String(y); const es = realDinners().filter((c) => c.date.startsWith(ys)).sort((a, b) => (a.date < b.date ? -1 : 1));
  const by = {}; es.forEach((c) => { by[c.recipeId] = (by[c.recipeId] || 0) + 1; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => ({ s: summary(id), title: (summary(id) || {}).title || (es.find((c) => c.recipeId === id) || {}).title, n }));
  const earlier = new Set(realDinners().filter((c) => c.date < ys).map((c) => c.recipeId));
  const fresh = new Set(es.filter((c) => !earlier.has(c.recipeId) && c.recipeId !== 'other').map((c) => c.recipeId)).size;
  const spent = Object.values(state.cooked).filter((c) => c.date.startsWith(ys)).reduce((a, c) => a + Number(c.amount || 0), 0);
  const saved = es.reduce((a, c) => a + Math.max(0, state.settings.takeoutCost - mealCost(c)), 0);
  const months = {}; es.forEach((c) => { const k = c.date.slice(0, 7); months[k] = (months[k] || 0) + 1; });
  const bestM = Object.entries(months).sort((a, b) => b[1] - a[1])[0];
  const photos = Object.entries(state.photos).flatMap(([rid, ps]) => ps.filter((p) => p.date.startsWith(ys)).map((p) => ({ ...p, rid })));
  const cnt = (n) => es.filter((c) => c.by === n || c.by === 'Both').length;
  const badges = MILESTONES.filter(([k]) => (state.milestones[k] || '').startsWith(ys)).map(([, l]) => l);
  const hearts = es.filter((c) => c.hearts).map((c) => ({ c, v: ((c.hearts.Corey || 0) + (c.hearts.Faith || 0)) / ((c.hearts.Corey ? 1 : 0) + (c.hearts.Faith ? 1 : 0) || 1) })).sort((a, b) => b.v - a.v)[0];
  return { y, n: es.length, distinct: Object.keys(by).length, top, fresh, spent, saved, bestM, photos, corey: cnt('Corey'), faith: cnt('Faith'), both: es.filter((c) => c.by === 'Both').length, first: es[0], badges, loved: hearts, dishes: Object.values(state.dishes).filter((d) => d.date.startsWith(ys)).length };
}
// 2.4 part 3: year in review opens on a "wrapped" hero card, a dinners-by-month chart, and chips for other years
function yearChips(y) {
  const ys = [...new Set(realDinners().map((c) => +c.date.slice(0, 4)))].sort(); if (!ys.includes(y)) ys.push(y);
  return ys.length > 1 ? `<div class="chips yrchips24">${ys.sort((a, b) => b - a).map((v) => `<a class="chip${v === y ? ' on' : ''}" href="#/year/${v}"${v === y ? ' aria-current="page"' : ''}>${v}</a>`).join('')}</div>` : '';
}
function yearMonths(y) {
  const m = Array(12).fill(0); realDinners().forEach((c) => { if (c.date.startsWith(y + '-')) m[+c.date.slice(5, 7) - 1]++; });
  const mx = Math.max(...m, 1); const L = 'JFMAMJJASOND';
  return `<div class="sec"><div class="sec-title">Month by month</div><div class="yrmon24" role="img" aria-label="Dinners by month: ${m.map((n, i) => `${new Date(2000, i, 1).toLocaleDateString('en-CA', { month: 'short' })} ${n}`).join(', ')}">${m.map((n, i) => `<a href="#/calendar/${y}-${pad2(i + 1)}" tabindex="-1" class="${n === mx && n ? 'top' : ''}"><em>${n || ''}</em><i style="height:${Math.round((n / mx) * 100)}%"></i><span>${L[i]}</span></a>`).join('')}</div></div>`;
}
function viewYear(yy) {
  const y = +yy || yearInReviewDue() || new Date().getFullYear();
  setTop({ title: 'YEAR IN REVIEW', back: '#/us' });
  const s = yearStats(y);
  render(`<div class="wrap yir"><div class="kicker">Corey ♥ Faith<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Our ${y}</h1>
    <p class="lead hand">${s.n ? `A year of cooking together, one dinner at a time.` : 'No dinners logged this year yet.'}</p>
    ${yearChips(y)}
    ${s.n ? `<div class="yrhero24"><div class="yh-k">${y} · wrapped</div><div class="yh-n"><b>${s.n}</b><span>dinners<br>made at home</span></div>
      <div class="yh-row"><div><b>${s.distinct}</b><span>different recipes</span></div><div><b>${s.fresh}</b><span>first-timers</span></div><div><b>${money(s.saved)}</b><span>saved vs takeout</span></div></div></div>
    ${yearMonths(y)}
    <div class="sec"><div class="sec-title">Most made</div><ol class="yrtop">${s.top.map((t, i) => `<li><span class="yn">${i + 1}</span>${t.s && t.s.image ? img(thumb(t.s.image), '') : '<i></i>'}<div><b>${esc(t.title)}</b><small>${t.n} time${t.n === 1 ? '' : 's'}</small></div></li>`).join('')}</ol></div>
    <div class="sec card yrfacts"><ul class="tips">
      ${s.first ? `<li>First dinner of the year: <b>${esc(s.first.title)}</b> on ${esc(shortDate(s.first.date))}.</li>` : ''}
      ${s.bestM ? `<li>Busiest kitchen month: <b>${esc(monthName(s.bestM[0]).split(' ')[0])}</b> with ${s.bestM[1]} dinners.</li>` : ''}
      ${s.corey || s.faith ? `<li>Corey cooked ${s.corey}, Faith cooked ${s.faith}${s.both ? ` — ${s.both} together` : ''}.</li>` : ''}
      ${s.loved ? `<li>Highest hearts: <b>${esc(s.loved.c.title)}</b> (${r1(s.loved.v)} ♥).</li>` : ''}
      <li>Spent about <b>${money(s.spent)}</b> on dinners at home.</li>
      ${s.dishes ? `<li>The coin decided dishes duty ${s.dishes} time${s.dishes === 1 ? '' : 's'}.</li>` : ''}
      ${s.badges.length ? `<li>Badges earned: ${esc(s.badges.join(' · '))}.</li>` : ''}</ul></div>
    <a class="nudge" href="#/calendar/${s.bestM ? s.bestM[0] : y + '-01'}"><span>${svg('calendar')}</span><span style="flex:1">See ${y} day by day on our calendar${s.bestM ? ` — starting with ${esc(monthName(s.bestM[0]).split(' ')[0])}` : ''}.</span><span>${svg('chevR')}</span></a>
    ${s.photos.length ? `<div class="sec"><div class="sec-title">Photo memories</div><div class="photos">${s.photos.slice(0, 12).map((p) => `<a class="ph" href="#/r/${p.rid}"><img src="${p.data}" alt="">${stampHTML(p, true)}<span>${esc(shortDate(p.date))}</span></a>`).join('')}</div></div>` : ''}
    <p class="lead" style="text-align:center;margin-top:26px">Here's to another year in our kitchen ♥</p>` : ''}</div>`);
}

// ---------------------------------------------------------------- views: Us — the couple hub (one place for everything "us")
// ---------------------------------------------------------------- update 12.3: our cooking calendar + .ics week plan
// Real dates. Cooked = state.cooked (every dinner logged), planned = state.plan / tonight. Read-only except the day sheet,
// which plans a dinner exactly like Plan the week does (same state.plan entry shape).
const WKD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
function planOn(iso) {
  if (iso >= todayISO()) return plannedFor(iso);
  const p = state.plan[iso]; return p && summary(p.recipeId) ? p.recipeId : null;
}
function cookedOn(iso) { return realDinners().filter((c) => c.date === iso).sort((a, b) => (a.at || 0) - (b.at || 0)); }
function calWeekStart(iso) { const d = dateOf(iso); d.setDate(d.getDate() - d.getDay()); return isoOf(d); } // Sunday-first, like a wall calendar
function calCell(iso, inMonth) {
  const c = cookedOn(iso); const p = c.length ? null : planOn(iso); const t = iso === todayISO();
  return `<button class="cday${inMonth ? '' : ' out'}${t ? ' today' : ''}${c.length ? ' cooked' : ''}${p ? ' planned' : ''}" data-day="${iso}" aria-label="${esc(shortDate(iso))}${c.length ? `, ${c.length} cooked` : ''}${p ? ', planned' : ''}"><span class="n">${+iso.slice(8)}</span><span class="dots">${c.length ? `<i class="dot"></i>${c.length > 1 ? '<i class="dot"></i>' : ''}` : p ? '<i class="ring"></i>' : ''}</span></button>`;
}
// 2.4 part 3: the month view gets a strip (cooked, planned, open nights left) and a list of the month's dinners under
// the grid, so the calendar reads at a glance without tapping every day
function calStrip(ym, days, cooked, planned) {
  const today = todayISO(); const left = Array.from({ length: days }, (_, i) => `${ym}-${pad2(i + 1)}`).filter((iso) => iso >= today).length;
  const open = Math.max(0, left - planned);
  return `<div class="calstrip24"><div><b>${cooked}</b><span>cooked</span></div><div><b>${planned}</b><span>planned</span></div>${left ? `<a href="#/planner"><b>${open}</b><span>open night${open === 1 ? '' : 's'} ›</span></a>` : `<div><b>${days}</b><span>days</span></div>`}</div>`;
}
function calMonthList(ym, days) {
  const today = todayISO(); const rows = [];
  for (let i = 1; i <= days; i++) { const iso = `${ym}-${pad2(i)}`; const c = cookedOn(iso);
    c.forEach((x) => rows.push({ iso, t: x.title || (summary(x.recipeId) || {}).title || 'Dinner', id: x.recipeId, k: 'c', by: x.by }));
    if (!c.length) { const p = planOn(iso); const ps = p && summary(p); if (ps && iso >= today) rows.push({ iso, t: ps.title, id: ps.id, k: 'p' }); } }
  return rows.length ? `<div class="sec"><div class="sec-title">This month's dinners</div><div class="calml24">${rows.map((r) => `<a href="${r.id && summary(r.id) ? `#/r/${r.id}` : '#/calendar'}" class="${r.k}"><span class="cl-d"><b>${+r.iso.slice(8)}</b>${esc(dateOf(r.iso).toLocaleDateString('en-CA', { weekday: 'short' }))}</span><span class="cl-t">${esc(r.t)}<small>${r.k === 'c' ? `cooked${r.by === 'Both' ? ' together' : r.by ? ' by ' + esc(r.by) : ''}` : 'planned'}</small></span><i aria-hidden="true"></i></a>`).join('')}</div></div>` : '';
}
function viewCalendar(arg) {
  setTop({ title: 'CALENDAR', back: '#/us' });
  const today = todayISO();
  const mode = ui.calMode === 'week' ? 'week' : 'month';
  let ym = arg && /^\d{4}-\d{2}$/.test(arg) ? arg : ui.calYm || today.slice(0, 7);
  ui.calYm = ym;
  const [Y, M] = ym.split('-').map(Number);
  const first = new Date(Y, M - 1, 1); const days = new Date(Y, M, 0).getDate();
  const monthDinners = realDinners().filter((c) => c.date.startsWith(ym));
  const monthPlans = Array.from({ length: days }, (_, i) => `${ym}-${pad2(i + 1)}`).filter((iso) => iso >= today && !cookedOn(iso).length && planOn(iso)).length;
  const ws = ui.calWeek || calWeekStart(today);
  const wdays = Array.from({ length: 7 }, (_, i) => addDaysISO(ws, i));
  let body;
  if (mode === 'month') {
    const start = new Date(Y, M - 1, 1 - first.getDay()); const cells = [];
    const weeks = Math.ceil((first.getDay() + days) / 7);
    for (let i = 0; i < weeks * 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(calCell(isoOf(d), d.getMonth() === M - 1)); }
    body = `<div class="calgrid" id="calSwipe"><div class="cwk">${WKD.map((w) => `<span>${w}</span>`).join('')}</div><div class="cdays">${cells.join('')}</div></div>
      <p class="small muted calkey"><i class="dot"></i>cooked <i class="ring"></i>planned · tap a day for details</p>${calMonthList(ym, days)}`;
  } else {
    body = `<div class="calweek" id="calSwipe">${wdays.map((iso) => {
      const c = cookedOn(iso); const p = planOn(iso); const ps = p && summary(p);
      return `<button class="cwrow${iso === today ? ' today' : ''}" data-day="${iso}"><span class="cwd"><b>${esc(dateOf(iso).toLocaleDateString('en-CA', { weekday: 'short' }))}</b>${+iso.slice(8)}</span>
        <span class="cwb">${c.map((x) => `<span class="cw-c">${hat(x.by, 14)}${esc(x.title || (summary(x.recipeId) || {}).title || 'Dinner')}</span>`).join('')}${!c.length && ps ? `<span class="cw-p">${esc(ps.title)}<small>${iso >= today ? `start by ${fmtTime(startOn(ps, iso))}` : 'planned'}</small></span>` : ''}${!c.length && !ps ? `<span class="cw-e">${iso >= today ? 'Nothing planned' : '—'}</span>` : ''}</span></button>`;
    }).join('')}</div>
      ${wdays.some((iso) => iso >= today && planOn(iso)) ? `<button class="btn ghost block" id="calIcs" style="margin-top:12px">${svg('calendar')}Add this week to my calendar</button>` : ''}`;
  }
  const title = mode === 'month' ? first.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }) : `${dateOf(wdays[0]).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })} – ${dateOf(wdays[6]).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}`;
  const onNow = mode === 'month' ? ym === today.slice(0, 7) : ws === calWeekStart(today);
  const yrN = realDinners().filter((c) => c.date.startsWith(String(Y))).length;
  render(`<div class="wrap cal"><div class="kicker">Our kitchen calendar<span class="rule"></span></div>
    <h1 class="h1" style="margin-top:6px">${esc(title)}</h1>
    <p class="lead hand">${mode === 'month' ? `${monthDinners.length ? `${monthDinners.length} dinner${monthDinners.length === 1 ? '' : 's'} cooked` : 'Nothing cooked yet'}${monthPlans ? ` · ${monthPlans} planned` : ''}` : 'This week, day by day'}</p>
    <div class="calnav"><button class="calbtn" id="calPrev" aria-label="Previous ${mode}">${svg('back')}</button>
      <div class="segtext calseg"><button data-cm="month" class="${mode === 'month' ? 'on' : ''}">Month</button><button data-cm="week" class="${mode === 'week' ? 'on' : ''}">Week</button></div>
      <button class="calbtn" id="calNext" aria-label="Next ${mode}">${svg('chevR')}</button></div>
    ${onNow ? '' : `<button class="chip caltoday" id="calToday">Back to today</button>`}
    ${mode === 'month' ? calStrip(ym, days, monthDinners.length, monthPlans) : ''}
    ${body}
    ${yrN ? `<a class="nudge yr" href="#/year/${Y}" style="margin-top:14px"><span>${svg('star')}</span><span style="flex:1"><b>Our ${Y} in review</b> — ${yrN} dinner${yrN === 1 ? '' : 's'} so far.</span><span>${svg('chevR')}</span></a>` : ''}
  </div>`);
  const shift = (n) => {
    if (mode === 'month') { const d = new Date(Y, M - 1 + n, 1); ui.calYm = d.getFullYear() + '-' + pad2(d.getMonth() + 1); }
    else ui.calWeek = addDaysISO(ws, 7 * n);
    calSlide = n; viewCalendar();
  };
  $('#calPrev').onclick = () => shift(-1); $('#calNext').onclick = () => shift(1);
  $('#calToday') && ($('#calToday').onclick = () => { ui.calYm = today.slice(0, 7); ui.calWeek = calWeekStart(today); viewCalendar(); });
  $$('[data-cm]').forEach((b) => (b.onclick = () => { ui.calMode = b.dataset.cm; if (b.dataset.cm === 'week' && !ui.calWeek) ui.calWeek = ym === today.slice(0, 7) ? calWeekStart(today) : calWeekStart(ym + '-01'); viewCalendar(); }));
  $$('[data-day]').forEach((b) => (b.onclick = () => openCalDay(b.dataset.day)));
  $('#calIcs') && ($('#calIcs').onclick = () => exportIcs(wdays.filter((iso) => iso >= today)));
  const sw = $('#calSwipe');
  if (calSlide) { sw.classList.add(calSlide > 0 ? 'slnext' : 'slprev'); calSlide = 0; }
  let x0 = null, y0 = 0, lock = null;
  sw.addEventListener('touchstart', (e) => { if (e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; lock = null; if (x0 < 26) x0 = null; }, { passive: true });
  sw.addEventListener('touchmove', (e) => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!lock && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (lock === 'x') e.preventDefault(); }, { passive: false });
  sw.addEventListener('touchend', (e) => { if (x0 == null || lock !== 'x') { x0 = null; return; } const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { sw.dataset.sw = '1'; shift(dx < 0 ? 1 : -1); } }, { passive: true });
}
let calSlide = 0;
function startOn(s, iso) { const [h, m] = (state.settings.dinnerAt || '18:30').split(':').map(Number); const d = dateOf(iso); d.setHours(h, m || 0, 0, 0); return new Date(d - ((s.total || 30) + 5) * 6e4); }
function openCalDay(iso) {
  const c = cookedOn(iso); const today = todayISO(); const p = planOn(iso);
  const recipes = visibleRecipes().slice().sort((a, b) => a.title.localeCompare(b.title));
  openSheet(`<h2>${esc(dateOf(iso).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }))}</h2><p class="sub">${iso === today ? 'Today' : iso > today ? 'Coming up' : c.length ? 'What we made' : 'Nothing logged this day'}</p>
    ${c.length ? `<ul class="cooked">${c.map((x) => { const s = summary(x.recipeId); return `<li>${s ? `<a href="#/r/${s.id}" data-close style="flex:1;color:inherit;text-decoration:none">` : '<div style="flex:1">'}<div class="t">${esc(x.title || (s && s.title) || 'Dinner')}</div><div class="d">${x.by ? hat(x.by, 14) + esc(x.by === 'Both' ? 'Both of us' : x.by) : ''}${x.amount ? ` · ${money(x.amount, true)}` : ''}</div>${s ? '</a>' : '</div>'}</li>`; }).join('')}</ul>` : ''}
    ${iso >= today ? `<div class="wkrow" style="margin-top:10px"><span>Dinner plan</span><select id="cdPlan" aria-label="Dinner plan"><option value="">—  nothing planned</option>${recipes.map((r) => `<option value="${r.id}" ${r.id === p ? 'selected' : ''}>${esc(r.title)}</option>`).join('')}</select></div>
      ${p ? `<p class="small muted" style="margin-top:6px">Start cooking by ${esc(fmtTime(startOn(summary(p), iso)))} for dinner at ${esc(fmtTime((() => { const [h, m] = (state.settings.dinnerAt || '18:30').split(':').map(Number); const d = dateOf(iso); d.setHours(h, m || 0); return d; })()))}.</p>` : ''}` : p && !c.length ? `<p class="small muted">Planned: ${esc(summary(p).title)}</p>` : ''}
    <div class="foot">${p && iso >= today ? `<a class="btn ghost" href="#/r/${p}" data-close>Open recipe</a>` : ''}<button class="btn primary" data-close>Done</button></div>`, (b) => {
    $('#cdPlan', b) && ($('#cdPlan', b).onchange = (e) => {
      const v = e.target.value;
      if (v) state.plan[iso] = { recipeId: v, by: state.profile.me || null, at: now(), ...(iso === today ? { synced: 1 } : {}) }; else delete state.plan[iso];
      if (iso === today) state.tonight = v ? { date: iso, recipeId: v, by: state.profile.me || null, eatAt: (state.tonight && state.tonight.date === iso && state.tonight.eatAt) || state.settings.dinnerAt || '18:30', at: now() } : null;
      save(); checkMilestones(); closeSheet(); viewCalendar(); toast(v ? `${summary(v).title} planned` : 'Plan cleared');
    });
  });
}
// .ics: one event per planned dinner, starting when cooking should start, with an alert then (and the evening before when
// something needs thawing). Floating local times, so the phone's own time zone applies.
function icsEsc(t) { return String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (m) => '\\' + m); }
function icsFold(line) { const out = []; let s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); } out.push(s); return out.join('\r\n'); }
const icsTime = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
function buildIcs(isos) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Our Kitchen//Corey and Faith//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Our Kitchen'];
  let n = 0;
  isos.forEach((iso) => {
    const id = planOn(iso); const s = id && summary(id); if (!s) return;
    const st = startOn(s, iso); const [h, m] = (state.settings.dinnerAt || '18:30').split(':').map(Number); const end = dateOf(iso); end.setHours(h, m || 0, 0, 0);
    const thaw = thawLine(s);
    L.push('BEGIN:VEVENT', `UID:${iso}-${id}@our-kitchen`, `DTSTAMP:${stamp}`, `DTSTART:${icsTime(st)}`, `DTEND:${icsTime(end)}`,
      `SUMMARY:${icsEsc('Start cooking: ' + s.title)}`,
      `DESCRIPTION:${icsEsc(`${s.total} min · dinner at ${fmtTime(end)}.${thaw ? ' First: ' + thaw.replace(' tonight', ' the night before') + '.' : ''}\nhttps://jolly-rancherz.github.io/our-kitchen/#/r/${id}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc('Time to start ' + s.title)}`, 'TRIGGER:PT0M', 'END:VALARM');
    if (thaw) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc('Tomorrow: ' + s.title + ' — ' + thaw)}`, 'TRIGGER:-PT20H', 'END:VALARM');
    L.push('END:VEVENT'); n++;
  });
  L.push('END:VCALENDAR');
  return { text: L.map(icsFold).join('\r\n') + '\r\n', n };
}
async function exportIcs(isos) {
  const { text, n } = buildIcs(isos);
  if (!n) { toast('Plan a dinner first'); return; }
  const name = `our-kitchen-${isos[0]}.ics`;
  const file = new File([text], name, { type: 'text/calendar' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Our Kitchen dinners' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast(`${n} dinner${n === 1 ? '' : 's'} ready for your calendar`);
}

// 2.4 part 2: Us opens on one hero card: our two hats, the days together and the anniversary countdown, with
// the four counts underneath (they used to be three separate blocks)
function usHero(a, all, favs, photos, hc) {
  let top;
  if (a) {
    const [y, m, d] = a.split('-').map(Number); const start = new Date(y, m - 1, d); const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = Math.floor((today - start) / 864e5);
    let next = new Date(today.getFullYear(), m - 1, d); if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d);
    const to = Math.round((next - today) / 864e5); const yrs = next.getFullYear() - y; const C = 2 * Math.PI * 22; const done = Math.max(0, Math.min(1, 1 - to / 365));
    top = `<div class="uh-row"><div class="uh-days"><span class="lbl">TOGETHER</span><b>${days.toLocaleString('en-CA')}</b><small>days</small></div>
      <div class="uh-ann"><svg viewBox="0 0 50 50" aria-hidden="true"><circle class="tr" cx="25" cy="25" r="22"/><circle class="fl" cx="25" cy="25" r="22" stroke-dasharray="${(C * done).toFixed(1)} ${C.toFixed(1)}"/></svg><span><b>${to}</b><small>${to === 1 ? 'day' : 'days'}</small></span></div></div>
      <p>${to === 0 ? `Happy ${yrs}-year anniversary! ♥ Make it a Date Night.` : `${to} day${to === 1 ? '' : 's'} until our ${yrs}-year anniversary.`}</p>`;
  } else top = `<p>Add our anniversary in <a href="#/settings" class="linkbtn">Settings</a> and this card will count the days together.</p>`;
  return `<div class="ushero"><div class="uh-hats">${hat('Corey', 30)}<span class="uh-heart">${svg('heart')}</span>${hat('Faith', 30)}</div>${top}
    <div class="uh-stats"><div><b>${all.length}</b><span>Dinners</span></div><div><b>${favs.length}</b><span>Loved</span></div><div><b>${photos.length}</b><span>Photos</span></div><div><b>${hc.Corey}<i>·</i>${hc.Faith}</b><span>Corey · Faith</span></div></div></div>`;
}
function viewUs() {
  setTop({ title: 'US' });
  const a = state.settings.anniversary;
  const all = realDinners();
  const favs = Object.keys(state.favourites).map(summary).filter(Boolean).sort((x, y) => isCoupleFav(y.id) - isCoupleFav(x.id));
  const photos = Object.entries(state.photos).flatMap(([rid, ps]) => ps.map((p) => ({ ...p, rid }))).sort((x, y) => (x.date < y.date ? 1 : -1));
  const si = streakInfo(); const ts = tasteScore(); const pend = Object.values(state.tasteTests).filter((t) => !t.result && summary(t.recipeId));
  const sig = state.signature && summary(state.signature);
  const sigN = sig ? all.filter((c) => c.recipeId === sig.id).length : 0;
  const fb = flashback(); const ny = yearInReviewDue();
  const rc = monthRecap(monthKey());
  const jarN = Object.values(state.dessertJar).filter((d) => !d.made).length;
  const dishT = (() => { const m = monthKey(); const t = { Corey: 0, Faith: 0 }; Object.values(state.dishes).forEach((d) => { if (d.date.startsWith(m)) t[d.who]++; }); return t; })();
  const hatsCount = { Corey: all.filter((c) => c.by === 'Corey' || c.by === 'Both').length, Faith: all.filter((c) => c.by === 'Faith' || c.by === 'Both').length };
  render(`<div class="wrap"><div class="kicker">Corey ♥ Faith<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Us</h1>
    <p class="lead hand">Every dinner, every memory, all in one place.</p>
    ${usHero(a, all, favs, photos, hatsCount)}
    <div class="sec">${streakHTML(si)}</div>
    <div class="sec">${dateNightCard()}</div>
    ${sig ? `<div class="sec"><div class="sec-title">Our signature dish</div><a class="sigcard" href="#/r/${sig.id}">${sig.image ? img(sig.image, sig.title) : placeholderArt(sig)}<div class="sg-b"><span class="sg-badge">★ SIGNATURE</span><b>${esc(sig.title)}</b><small>${sigN ? `Made ${sigN} time${sigN === 1 ? '' : 's'}` : 'Not made yet'}${state.nicknames[sig.id] ? ' · aka “' + esc(state.nicknames[sig.id]) + '”' : ''}</small></div></a><button class="linkbtn" id="sigPick">Change</button></div>` : ''}
    ${specialMemory() ? `<div class="sec">${specialCard(specialMemory(), false)}</div>` : fb ? `<div class="sec">${flashCard(fb, false)}</div>` : ''}
    ${ny ? `<a class="nudge yr" href="#/year/${ny}"><span>${svg('star')}</span><span style="flex:1"><b>Our ${ny} in review</b> — dinners, favourites and firsts.</span><span>${svg('chevR')}</span></a>` : ''}
    ${rc ? `<div class="sec">${recapCard(rc, false)}</div>` : ''}
    <div class="sec"><div class="sec-title">Plan &amp; remember</div><div class="tools us24">
      <a class="tooltile" href="#/calendar">${svg('calendar')}<span><b>Our calendar</b><small>${(() => { const n = realDinners().filter((c) => c.date.startsWith(monthKey())).length; return n ? `${n} dinner${n === 1 ? '' : 's'} this month` : 'Cooked and planned, by day'; })()}</small></span></a>
      <a class="tooltile" href="#/story">${svg('book')}<span><b>Our story</b><small>Every dinner, with photos</small></span></a>
      <a class="tooltile" href="#/menu">${svg('candle')}<span><b>Date-in menu</b><small>${esc(new Date().toLocaleDateString('en-CA', { month: 'long' }))}'s three courses</small></span></a>
      <a class="tooltile" href="#/places">${svg('star')}<span><b>Places we love</b><small>${Object.keys(state.places).length ? `${Object.keys(state.places).length} remembered` : 'Meals out to remember'}</small></span></a>
    </div></div>
    <div class="sec"><div class="sec-title">Games &amp; jars</div><div class="tools us24">
      <button class="tooltile" id="tFlip">${svg('coin')}<span><b>Who's on dishes?</b><small>${dishT.Corey + dishT.Faith ? `Corey ${dishT.Corey} · Faith ${dishT.Faith}` : 'Flip a coin'}</small></span></button>
      <button class="tooltile" id="tTaste">${svg('thumbUp')}<span><b>Taste test</b><small>${ts.n ? `Corey ${ts.Corey} · Faith ${ts.Faith}` : 'Guess hit or miss'}</small></span></button>
      <button class="tooltile" id="tJar">${svg('jar')}<span><b>Dessert jar</b><small>${jarN ? `${jarN} wish${jarN === 1 ? '' : 'es'} inside` : 'Add a sweet wish'}</small></span></button>
      <button class="tooltile" id="tMusic">${svg('music')}<span><b>Kitchen playlist</b><small>${state.settings.playlist ? 'Our playlist ♥' : 'Spotify · Apple Music'}</small></span></button>
      ${sig ? '' : `<button class="tooltile" id="sigPick2">${svg('star')}<span><b>Signature dish</b><small>Pick the one you're proudest of</small></span></button>`}
      <button class="tooltile" id="tMystery">${svg('eyeoff')}<span><b>Mystery meal</b><small>${state.mystery && !state.mystery.revealed ? `Clues waiting for ${esc(other(state.mystery.by))}` : 'Pick in secret, reveal later'}</small></span></button>
      <button class="tooltile" id="tThanks">${svg('heart')}<span><b>Thank-you jar</b><small>${Object.keys(state.thanks).length ? `${Object.keys(state.thanks).length} note${Object.keys(state.thanks).length === 1 ? '' : 's'} inside` : 'Thanks for dinner ♥'}</small></span></button>
    </div>${pend.length ? `<div class="pendtt">${pend.map((t) => `<button data-tt="${t.recipeId}">${svg('thumbUp')}<span>Taste test waiting: <b>${esc(summary(t.recipeId).title)}</b> — reveal</span></button>`).join('')}</div>` : ''}</div>
    ${challengeCard()}
    ${badgeGrid()}
    ${comfortHTML()}${tasteMapHTML()}${(() => { const l = passport(); const n = l.filter((x) => x.got).length; return l.length ? `<div class="sec"><a class="passlink" href="#/passport"><span class="pp">${svg('book')}</span><span><b>Our dinner passport</b><small>${n} of ${l.length} stamps</small></span>${svg('chevR')}</a></div>` : ''; })()}
    <div class="sec"><div class="sec-title">Our favourites</div>${favs.length ? `<div class="hrow">${favs.map((r) => `<a class="mini-card" href="#/r/${r.id}"><div class="im">${r.image ? img(thumb(r.image), r.title) : placeholderArt(r)}${isCoupleFav(r.id) ? `<i class="gh">${svg('heart')}</i>` : ''}</div><div class="t">${esc(r.title)}</div><div class="m">${isCoupleFav(r.id) ? 'Both of you ♥' : (() => { const w = Object.keys(favWho(r.id)); return w.length ? esc(w[0]) + '’s favourite' : r.price + ' · ' + r.total + ' min'; })()}</div></a>`).join('')}</div><p class="small muted" style="margin-top:6px">Gold heart = you both love it. Tap the hats under “Who loves it” on a recipe.</p>` : '<div class="empty" data-art="heart">Heart a recipe and it shows up here.</div>'}</div>
    <div class="sec"><div class="sec-title">Photo memories</div>${photos.length ? `<div class="photos">${photos.map((p) => `<a class="ph" href="#/r/${p.rid}"><img src="${p.data}" alt="">${stampHTML(p, true)}<span>${esc(shortDate(p.date))}</span></a>`).join('')}</div>` : emptyCard('note', 'No photos yet', 'Add a photo from any recipe page after you cook it.')}</div>
  </div>`);
  $('#tFlip').onclick = openCoinFlip; bindComfort();
  const UJ = ['Plan & remember', 'Games & jars', 'Badges', 'Our taste map', 'Our favourites', 'Photo memories'];
  pageJump($('#view .ushero'), $$('#view .sec').filter((g) => { const t = $('.sec-title', g); return t && t.parentNode === g && UJ.includes(((t.firstChild || {}).textContent || '').trim()); }), 'us', 'Jump to a part of Us');
  $('#tTaste').onclick = () => { const p = Object.values(state.tasteTests).find((t) => !t.result && summary(t.recipeId)); if (p) openTasteTest(p.recipeId); else openTastePick(); };
  $('#tJar').onclick = openDessertJar;
  $('#tMusic').onclick = openPlaylist;
  $('#tMystery').onclick = openMystery;
  $('#tThanks').onclick = openThanks;
  $$('#dnPlan').forEach((b) => (b.onclick = () => openDateNight()));
  $('#sigPick') && ($('#sigPick').onclick = openPickSignature);
  $('#sigPick2') && ($('#sigPick2').onclick = openPickSignature);
  $$('[data-tt]').forEach((b) => (b.onclick = () => openTasteTest(b.dataset.tt)));
}
function openTastePick() {
  const done = new Set(realDinners().map((c) => c.recipeId));
  const list = visibleRecipes().filter((r) => !done.has(r.id));
  const ts = tasteScore();
  openSheet(`<h2>Taste test</h2><p class="sub">Pick a recipe you haven't made yet. You each guess hit or miss, cook it, then reveal. ${ts.n ? `Score so far: Corey ${ts.Corey}, Faith ${ts.Faith} (${ts.n} test${ts.n === 1 ? '' : 's'}).` : ''}</p>
    <div class="rlist" style="margin-top:10px">${list.map((x) => `<button class="rcard pick2" data-tp="${x.id}"><div class="im">${x.image ? img(thumb(x.image), x.title) : placeholderArt(x)}</div><div><div class="num">${esc(recipeTag(x))}</div><div class="t">${esc(x.title)}</div><div class="meta"><b>${x.price}</b><span>${x.total} min</span></div></div></button>`).join('') || '<div class="empty">You have made every recipe — nice! New ones are added in batches.</div>'}</div>
    <div class="foot"><button class="btn" data-close>Close</button></div>`, (b) => {
    $$('[data-tp]', b).forEach((x) => (x.onclick = () => openTasteTest(x.dataset.tp)));
  });
}

// ================================================================ Acura's Kitchen — homemade dog treats (separate data: state.acura)
let ACURA = null;
async function loadAcura() { if (!ACURA) { try { ACURA = await (await fetch('recipes/acura/treats.json')).json(); } catch (e) { ACURA = null; } } return ACURA; }
const AC = () => state.acura || (state.acura = DEFAULT_STATE().acura);
const PAW = (cls = '') => `<svg viewBox="0 0 24 24" class="paw ${cls}" aria-hidden="true">${ICON.paw}</svg>`;
const BONE = (cls = '') => `<svg viewBox="0 0 24 24" class="bonei ${cls}" aria-hidden="true">${ICON.bone}</svg>`;
function acPattern() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const c1 = dark ? '#5E3B28' : '#CBA376', c2 = dark ? '#4E3121' : '#D8B88E';
  const bone = (x, y, r, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(1.1) translate(-12 -12)" fill="${c}" d="M6.5 9.2a2.3 2.3 0 1 0-2.9 2.8 2.3 2.3 0 1 0 2.9 2.8h11a2.3 2.3 0 1 0 2.9-2.8 2.3 2.3 0 1 0-2.9-2.8z"/>`;
  const paw = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.8) translate(-12 -12)" fill="${c}"><ellipse cx="12" cy="15.6" rx="4.4" ry="3.7"/><ellipse cx="6.3" cy="10.2" rx="1.8" ry="2.4"/><ellipse cx="9.7" cy="6.5" rx="1.8" ry="2.5"/><ellipse cx="14.3" cy="6.5" rx="1.8" ry="2.5"/><ellipse cx="17.7" cy="10.2" rx="1.8" ry="2.4"/></g>`;
  const svgT = `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="84" viewBox="0 0 132 84">${bone(22, 18, -28, c1)}${paw(70, 16, 18, c2)}${bone(110, 30, 34, c2)}${paw(36, 60, -20, c2)}${bone(88, 66, -12, c1)}${paw(124, 74, 30, c1)}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svgT)}")`;
}
function bowlArt() {
  return `<svg viewBox="0 0 132 78" class="bowl" aria-hidden="true">
    <g class="kib"><circle cx="46" cy="33" r="4"/><circle cx="57" cy="30" r="4"/><circle cx="68" cy="31" r="4"/><circle cx="79" cy="30" r="4"/><circle cx="88" cy="34" r="4"/><circle cx="52" cy="35" r="3.6"/><circle cx="74" cy="35" r="3.6"/></g>
    <path class="bn" transform="translate(66 21) rotate(-14) scale(2.1) translate(-12 -12)" d="M6.5 9.2a2.3 2.3 0 1 0-2.9 2.8 2.3 2.3 0 1 0 2.9 2.8h11a2.3 2.3 0 1 0 2.9-2.8 2.3 2.3 0 1 0-2.9-2.8z"/>
    <rect class="rim" x="20" y="36" width="92" height="8" rx="4"/>
    <path class="bw" d="M24 44h84l-9 26a4 4 0 0 1-3.8 2.7H36.8A4 4 0 0 1 33 70z"/>
    <text x="66" y="63" text-anchor="middle" class="bt">ACURA</text></svg>`;
}
function treatKcal(t) { const m = String(t.kcal || '').match(/(\d+)/); return m ? +m[1] : null; }
function dogKg() { const p = AC().profile || {}; const w = parseFloat(p.weight); if (!(w > 0)) return null; const kg = p.unit === 'lb' ? w * 0.4536 : w; return kg >= 0.5 && kg <= 100 ? kg : null; } // ignore typos like 2210 kg
function treatBudget() { const kg = dogKg(); if (!kg) return null; const rer = 70 * Math.pow(kg, 0.75); return { kg, daily: Math.round(rer * 1.6), treats: Math.round(rer * 1.6 * 0.1) }; }
function freshBatches(D) {
  return Object.values(AC().baked).map((b) => ({ b, t: D.treats.find((x) => x.id === b.treatId) })).filter((x) => x.t)
    .map((x) => ({ ...x, until: addDaysISO(x.b.date, x.t.keepDays || 7), left: (x.t.keepDays || 7) - daysSince(x.b.date) }))
    .filter((x) => x.left >= 0 && !x.b.gone).sort((a, b) => a.left - b.left);
}
const AC_CHIPS = [['all', 'All treats'], ['Crunchy', 'Crunchy'], ['soft', 'Soft & chewy'], ['No bake', 'No bake'], ['Training treat', 'Training'], ['favs', 'Favourites']];
function acMatch(t, k) { if (k === 'all') return true; if (k === 'favs') return !!AC().favs[t.id]; if (k === 'soft') return t.tags.some((x) => /soft|chewy/i.test(x)); if (k === 'Training treat') return t.tags.some((x) => /training|high value/i.test(x)); return t.tags.includes(k); }
function pupBirthday() {
  const b = (AC().profile || {}).birthday; if (!b) return null;
  const [, m, d] = b.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0);
  let next = new Date(t.getFullYear(), m - 1, d); if (next < t) next = new Date(t.getFullYear() + 1, m - 1, d);
  const days = Math.round((next - t) / 864e5); const age = next.getFullYear() - +b.slice(0, 4);
  return { days, age };
}

function ajCount(given, tb) {
  return `<div><b>${given}</b><span>${tb ? `treat${given === 1 ? '' : 's'} today · budget ~${tb.treats} kcal` : `treat${given === 1 ? '' : 's'} today`}</span></div><button class="btn sm ghost" id="acMinus" ${given ? '' : 'disabled'} aria-label="One less">−</button><button class="btn sm gold" id="acPlus">${PAW('sm')}Treat given</button>`;
}
// 2.4 part 2: Acura's page gets a stat strip with jump links, a treat of the week, and the treats as a photo grid
function acStatsHTML(D, bakedN) {
  const a = AC(); const fav = Object.keys(a.favs || {}).length; const ok = Object.keys(a.paws || {}).length;
  const cells = [['acJarSec', bakedN, 'batch' + (bakedN === 1 ? '' : 'es') + ' baked'], ['acTreats', D.treats.length, 'treats'], ['acTreats', fav, 'favourite' + (fav === 1 ? '' : 's')], ['acTreats', ok, 'she approves']];
  return `<div class="acst24">${cells.map(([id, n, l]) => `<button data-acj="${id}"><b>${n}</b><span>${l}</span></button>`).join('')}</div>
    <div class="acjump24" role="group" aria-label="Jump to">${[['acJarSec', 'Treat jar'], ['acTreats', 'Recipes'], ['acSafeSec', 'Safety'], ['acWallSec', 'Photos']].map(([id, n]) => `<button data-acj="${id}">${PAW('sm')}${n}</button>`).join('')}</div>`;
}
function acWeekHTML(D) {
  const a = AC(); const favs = D.treats.filter((t) => a.favs[t.id]); const pool = favs.length >= 3 ? favs : D.treats; if (!pool.length) return '';
  const wk = Math.floor((Date.now() - new Date(2026, 0, 5)) / 6048e5); const t = pool[((wk % pool.length) + pool.length) % pool.length];
  return `<a class="acwk24" href="#/acura/t/${t.id}"><div class="im">${img(thumb(t.image), t.title)}</div><div class="b"><span class="k">${PAW('sm')}Treat of the week</span><b>${esc(t.title)}</b><span class="m">${t.prep + (t.cook || 0)} min${t.chill ? ' + freeze' : ''} · ${esc(t.makes)}</span><span class="go">Let’s bake it ${svg('chevR')}</span></div></a>`;
}
function acListHTML(D, list, k) {
  const a = AC();
  return list.map((t) => { const n = Object.values(a.baked).filter((b) => b.treatId === t.id).length; const kc = treatKcal(t); return `<a class="ac-card" href="#/acura/t/${t.id}"><div class="im">${img(thumb(t.image), t.title)}${a.favs[t.id] ? `<i class="pf">${PAW()}</i>` : ''}${a.paws[t.id] ? '<i class="pa">Acura approves</i>' : ''}</div>
        <div class="ac-b"><b>${esc(t.title)}</b><span class="sub">${esc(t.subtitle)}</span><span class="meta">${t.prep + (t.cook || 0)} min${t.chill ? ' + freeze' : ''} · ${esc(t.makes)}${kc ? ` · ~${kc} kcal` : ''}</span>
        <span class="tagrow">${t.tags.slice(0, 2).map((x) => `<i>${esc(x)}</i>`).join('')}${n ? `<i class="bk">${PAW('sm')}baked ×${n}</i>` : ''}</span></div></a>`; }).join('') || `<div class="empty" data-art="acura">No treats here yet${k === 'favs' ? ' — tap the paw on a treat to save it' : ''}.</div>`;
}
async function viewAcura() {
  setTop({ title: 'ACURA’S KITCHEN', right: `<button class="iconbtn" id="acProf" aria-label="Acura's profile">${svg('paw')}</button>` });
  const D = await loadAcura();
  if (!D) { render('<div class="wrap"><div class="empty" data-art="acura">Couldn’t load Acura’s treats — check your connection and try again.</div></div>'); return; }
  const a = AC(); const k = ui.acChip || 'all';
  const list = acOrder(D.treats.filter((t) => acMatch(t, k)));
  const fresh = freshBatches(D); const tb = treatBudget(); const today = todayISO(); const given = (a.given || {})[today] || 0;
  const bd = pupBirthday();
  const bakedN = Object.keys(a.baked).length;
  render(`<div class="ac">
    <div class="ac-head"><div class="ac-band" style="background-image:${acPattern()}"></div>
      <div class="ac-plaque">${bowlArt()}<div class="ac-k">${PAW('sm')}Homemade · vet-safe${PAW('sm')}</div><h1 class="ac-h">Acura’s Kitchen</h1><p class="lead hand">Pawfect treats, made with love for our good pup</p></div></div>
    <div class="ac-words" style="background-image:${acPattern()}" aria-hidden="true"><span class="bone w1">Acura</span><span class="bone w2">Good pup</span><span class="bone w3">Treat time</span></div>
    <div class="wrap" style="padding-top:6px">
      ${bd && bd.days <= 14 ? `<a class="ac-bday" href="#/acura/birthday">${PAW()}<span>${bd.days === 0 ? `Happy birthday, Acura! ${bd.age > 0 ? bd.age + ' today' : ''} ♥ Bake something special.` : `Acura’s birthday is in ${bd.days} day${bd.days === 1 ? '' : 's'} — Pupsicles party?`}</span>${svg('chevR')}</a>` : ''}
      ${acStatsHTML(D, bakedN)}
      <div class="ac-jar" id="acJarSec"><div class="aj-k">${BONE('sm')}TREAT JAR</div>
        ${fresh.length ? `<ul>${fresh.map((x) => `<li><a href="#/acura/t/${x.t.id}"><b>${esc(x.t.title)}</b><span>baked ${esc(dayWord(x.b.date))} · ${x.left === 0 ? '<em class="warnc">use today</em>' : x.left === 1 ? 'good until tomorrow' : 'good until ' + esc(dayWord(x.until))}</span></a><button class="linkbtn" data-gone="${x.b.id}">All gone</button></li>`).join('')}</ul>` : `<p>The jar is empty — treat time? Pick a recipe below.</p>`}
        <div class="aj-count">${ajCount(given, tb)}</div>

        ${tb ? '' : `<button class="linkbtn" id="acProf2">Add Acura’s weight for a daily treat guide</button>`}</div>
      ${vetCardHTML()}
      <button class="btn ghost block acbatch" id="acBatch">${svg('oven')}Bake two at once</button>
      <div class="pupq"><div class="aj-k">${PAW('sm')}CAN ACURA EAT THIS?</div><label class="search">${svg('search')}<input id="pupQ" type="search" placeholder="e.g. carrots, grapes, cheese" autocomplete="off" enterkeyhint="search"></label><div id="pupRes" class="pupresults"></div></div>
      ${acWeekHTML(D)}
      <div class="bonechips" id="acTreats">${AC_CHIPS.map(([v, n]) => `<button class="bone ${k === v ? 'on' : ''}" data-ac="${v}">${v === 'favs' ? PAW('sm') : ''}${esc(n)}</button>`).join('')}</div>
      <div class="ac-list ac24">${acListHTML(D, list, k)}</div>
      <div class="bonediv">${BONE()}</div>
      <a class="ac-safe" id="acSafeSec" href="#/acura/safety"><div class="as-k">${svg('eyeoff')}NEVER FEED ACURA</div><p>${D.safety.never.slice(0, 6).map((n) => esc(n[0].split(' (')[0])).join(' · ')} <b>+${D.safety.never.length - 6} more</b></p><span class="as-go">Full safety guide &amp; treat calculator ${svg('chevR')}</span></a>
      <div class="sec"><div class="sec-title">${PAW('sm')}Good-pup snacks from our fridge</div><div class="snackchips">${D.safety.safeSnacks.map((x) => `<span>${esc(x)}</span>`).join('')}</div><p class="small muted" style="margin-top:8px">Plain, unseasoned, bite-sized — and still part of the 10% treat budget.</p></div>
      <div class="sec" id="acWallSec"><div class="sec-title">${PAW('sm')}Acura's photo wall</div><div id="acWall">${acuraWallHTML()}</div></div>
      <p class="ac-foot">${PAW('sm')} Treats stay under 10% of Acura’s daily calories · ask your vet about allergies ${PAW('sm')}</p>
      ${bakedN ? `<p class="small muted" style="text-align:center;margin-top:4px">${bakedN} batch${bakedN === 1 ? '' : 'es'} baked for Acura so far</p>` : ''}
    </div></div>`);
  const redraw = () => viewAcura();
  $$('[data-acj]').forEach((b) => (b.onclick = () => { const t = document.getElementById(b.dataset.acj); if (t) t.scrollIntoView({ block: 'start' }); }));
  $$('[data-ac]').forEach((b) => (b.onclick = () => { if (ui.acChip === b.dataset.ac || (!ui.acChip && b.dataset.ac === 'all')) return; ui.acChip = b.dataset.ac; $$('[data-ac]').forEach((x) => x.classList.toggle('on', x === b)); const l = $('.ac-list'); l.innerHTML = acListHTML(D, acOrder(D.treats.filter((t) => acMatch(t, ui.acChip))), ui.acChip); markLoaded(l); }));
  const bindCount = () => {
    const g0 = () => (a.given || (a.given = {}));
    const upd = () => { const c = $('.aj-count'); if (!c) return; c.innerHTML = ajCount(g0()[today] || 0, treatBudget()); bindCount(); };
    $('#acPlus').onclick = () => { const g = g0(); Object.keys(g).forEach((d) => { if (d < isoPlus(-30)) delete g[d]; }); g[today] = (g[today] || 0) + 1; save(); upd(); toast('Good pup! ♥'); };
    $('#acMinus').onclick = () => { const g = g0(); if (g[today]) { g[today]--; if (!g[today]) delete g[today]; save(); upd(); } };
  };
  bindCount();
  $('#acProf').onclick = openAcuraProfile; $('#acProf2') && ($('#acProf2').onclick = openAcuraProfile); $('#acVet') && ($('#acVet').onclick = openAcuraProfile); $('#acBatch').onclick = () => openBatchPlan(D);
  let pq; $('#pupQ').oninput = (e) => { clearTimeout(pq); pq = setTimeout(() => { const r = $('#pupRes'); r.innerHTML = pupSearchHTML(e.target.value, D); }, 120); };
  bindAcuraWall($('#acWall'));
  $$('[data-gone]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); const bt = a.baked[b.dataset.gone]; bt.gone = todayISO(); save(); redraw(); toast('Jar cleared — time for a new batch?', 'Undo', () => { delete bt.gone; save(); redraw(); }); }));
}

// ---------------------------------------------------------------- the 2.0 update: Acura's extras (#88, #86, #85)
// #88: a vet-notes card (weight, her food, allergies) on her page; a treat with a listed allergy gets a heads-up
function vetCardHTML() {
  const p = AC().profile || {}; const bd = pupBirthday();
  if (!p.weight && !p.food && !p.allergies) return `<button class="vetcard empty" id="acVet"><div class="aj-k">${PAW('sm')}VET NOTES</div><span>Add her weight, food and any allergies — the treat guide uses them.</span></button>`;
  return `<div class="vetcard"><div class="aj-k">${PAW('sm')}VET NOTES<button class="linkbtn" id="acVet">Edit</button></div><dl>
    ${p.weight ? `<dt>Weight</dt><dd>${esc(p.weight)} ${p.unit === 'lb' ? 'lb' : 'kg'}</dd>` : ''}${p.food ? `<dt>Food</dt><dd>${esc(p.food)}</dd>` : ''}${p.allergies ? `<dt>Allergies</dt><dd>${esc(p.allergies)}</dd>` : ''}</dl>
    ${p.birthday ? `<a class="linkbtn" href="#/acura/birthday">Her birthday page${bd ? ` · ${bd.days === 0 ? 'today!' : bd.days + ' day' + (bd.days === 1 ? '' : 's') + ' to go'}` : ''} ›</a>` : ''}</div>`;
}
function allergyHit(t) {
  const al = ((AC().profile || {}).allergies || '').toLowerCase(); if (!al) return null;
  const words = al.split(/[^a-z]+/).filter((w) => w.length > 3 && !['allergy', 'allergic', 'itchy', 'skin', 'vet', 'notes', 'with', 'from', 'only', 'none', 'treats'].includes(w));
  const names = t.groups.flatMap((g) => g.items.map((it) => (it.name || '').toLowerCase()));
  return words.find((w) => names.some((n) => n.includes(w))) || null;
}
function vetLine(t) {
  const p = AC().profile || {}; if (!p.allergies) return ''; const hit = allergyHit(t);
  return `<div class="ac-vet ${hit ? 'hot' : ''}">${PAW('sm')}<span>${hit ? `Heads up: this has <b>${esc(hit)}</b>, and her vet note says “${esc(p.allergies)}”.` : `Vet note: ${esc(p.allergies)}`}</span></div>`;
}
// #86: her birthday page — years with us, a special treat and her photos from the past year
async function viewAcuraBirthday() {
  setTop({ title: 'ACURA’S BIRTHDAY', back: '#/acura' });
  const D = await loadAcura(); const p = AC().profile || {}; const bd = pupBirthday();
  if (!p.birthday || !bd) { render(`<div class="wrap"><div class="empty" data-art="acura">Add Acura’s birthday or gotcha day in her profile and her birthday page appears here.</div><button class="btn primary block" id="acVet" style="margin-top:12px">Open her profile</button></div>`); $('#acVet').onclick = openAcuraProfile; return; }
  const born = dateOf(p.birthday); const t0 = new Date(); t0.setHours(0, 0, 0, 0); const days = Math.max(0, Math.round((t0 - born) / 864e5)); const yrs = Math.floor(days / 365.25);
  const yearAgo = isoOf(new Date(t0.getFullYear() - 1, t0.getMonth(), t0.getDate()));
  const ps = Object.values(AC().photos || {}).filter((x) => x.date >= yearAgo).sort((a, b) => (a.date < b.date ? -1 : 1));
  const cake = D && (D.treats.find((x) => x.id === 'birthday-pupcakes') || D.treats[0]);
  render(`<div class="ac"><div class="wrap acbd"><div class="kicker">${PAW('sm')}Good pup<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Acura’s birthday</h1>
    <div class="bdcount"><div><b>${yrs}</b><span>year${yrs === 1 ? '' : 's'} old</span></div><div><b>${days.toLocaleString('en-CA')}</b><span>days with us</span></div><div><b>${bd.days === 0 ? '♥' : bd.days}</b><span>${bd.days === 0 ? 'today!' : 'days to go'}</span></div></div>
    ${cake ? `<div class="sec"><div class="sec-title">${PAW('sm')}The birthday treat</div><a class="ac-card" href="#/acura/t/${cake.id}"><div class="im">${img(thumb(cake.image), cake.title)}</div><div class="ac-b"><b>${esc(cake.title)}</b><span class="sub">${esc(cake.subtitle)}</span></div></a></div>` : ''}
    <div class="sec"><div class="sec-title">${PAW('sm')}Her year in photos</div>${ps.length ? `<div class="photos">${ps.map((x) => `<div class="ph"><img src="${x.data}" alt="Acura on ${esc(x.date)}"><span>${esc(shortDate(x.date))}</span></div>`).join('')}</div>` : '<p class="small muted">Photos added to her wall this year show up here.</p>'}</div></div></div>`, 'acura-bday');
}
// #85: bake two treats the same day when they share an oven temperature, so one oven session makes a week of treats
const ovenOf = (t) => { const m = /(\d{3})\s*°C/.exec(t.steps.map((x) => (typeof x === 'string' ? x : x.text || '')).join(' ')); return m && t.cook ? +m[1] : null; };
function openBatchPlan(D) {
  const by = {}; D.treats.forEach((t) => { const o = ovenOf(t); if (o) (by[o] = by[o] || []).push(t); });
  const temps = Object.keys(by).filter((k) => by[k].length > 1).sort(); const pick = new Set();
  const draw = (b) => {
    const sel = [...pick].map((id) => D.treats.find((t) => t.id === id)); const temp = sel.length ? ovenOf(sel[0]) : null;
    const plan = sel.length === 2 ? (() => { const [x, y] = sel.sort((p, q) => q.cook - p.cook); const gap = x.cook - y.cook;
      return `<ol class="hm-tl"><li><b>0 min</b><span>Heat the oven to ${temp}°C and make both doughs</span></li><li><b>Start</b><span>${esc(x.title)} goes in (${x.cook} min)</span></li>${gap > 0 ? `<li><b>+${gap} min</b><span>${esc(y.title)} goes in on the other rack (${y.cook} min)</span></li>` : `<li><b>Start</b><span>${esc(y.title)} goes in on the other rack</span></li>`}<li><b>+${x.cook} min</b><span>Both come out together. Cool on a rack before the treat jar</span></li></ol>
        <p class="small">Makes ${esc(x.makes)} and ${esc(y.makes)}. Swap the trays halfway if one browns faster.</p>`; })() : '';
    b.innerHTML = `<h2>${PAW('sm')} Bake two at once</h2><p class="sub">Pick two treats that bake at the same temperature. One oven session, a week of treats.</p>
      ${temps.map((k) => `<div class="fgroup"><h4>${k}°C</h4>${by[k].map((t) => `<button class="hm-pick ${pick.has(t.id) ? 'on' : ''}" data-bp="${t.id}" ${temp && +k !== temp ? 'disabled' : ''}><span class="box">${CHECK}</span><span><b>${esc(t.title)}</b><small>${t.cook} min in the oven</small></span></button>`).join('')}</div>`).join('')}
      ${plan ? `<div class="fgroup"><h4>The plan</h4>${plan}</div>` : `<p class="small muted">${pick.size ? 'Pick one more.' : ''}</p>`}
      <div class="foot"><button class="btn primary" data-close>Done</button></div>`;
    $$('[data-bp]', b).forEach((x) => (x.onclick = () => { const id = x.dataset.bp; if (pick.has(id)) pick.delete(id); else { if (pick.size === 2) pick.delete([...pick][0]); pick.add(id); } const y = b.parentElement.scrollTop; draw(b); b.parentElement.scrollTop = y; }));
  };
  openSheet('<div></div>', (b) => draw(b));
}
async function viewTreat(id) {
  const D = await loadAcura(); const t = D && D.treats.find((x) => x.id === id);
  if (!t) { setTop({ title: 'ACURA’S KITCHEN', back: '#/acura' }); render('<div class="wrap"><div class="empty" data-art="acura">That treat could not be found.</div></div>'); return; }
  const a = AC(); const fav = !!a.favs[id]; const sid = 'acura-' + id; const ck = state.checks[sid] || { i: {}, s: {} };
  const lv = levelFor(sid, t); const tt = applyLevel(t, lv); const paw = !!a.paws[id]; // update 9: levels (dog-safe at every level), paw of approval
  setTop({ title: 'ACURA’S KITCHEN', back: '#/acura', right: `<button class="iconbtn fav pawfav ${fav ? 'on' : ''}" id="acFav" aria-label="Save to Acura's favourites">${svg('paw')}</button>` });
  const batches = Object.values(a.baked).filter((b) => b.treatId === id).sort((x, y) => (x.date < y.date ? 1 : -1));
  const kc = treatKcal(t); const tb = treatBudget();
  const fr = batches[0] && !batches[0].gone ? (t.keepDays || 7) - daysSince(batches[0].date) : -1;
  render(`<div class="ac">
  <div class="r-head"><div class="kicker">${PAW('sm')}Treat time<span class="rule"></span>${turnIndicator()}</div><h1 class="h1">${esc(t.title)}</h1><p class="lead">${esc(t.subtitle)}</p>
    <div class="bonechips static">${t.tags.map((x) => `<span class="bone sm">${esc(x)}</span>`).join('')}</div></div>
  <div class="hero"><div class="tile">${img(t.image, t.title)}</div><i class="acc a1"></i><i class="acc a2"></i><i class="acc a3"></i>${cookedStamp(batches.length, 'Baked')}</div>
  <div class="stats"><div class="stat"><b>${t.prep} min</b><span>Prep</span></div><div class="stat plum"><b>${t.cook ? t.cook + ' min' : '—'}</b><span>${t.chill ? 'Bake' : 'Bake'}</span></div><div class="stat peri"><b>${t.chill ? Math.round(t.chill / 60) + ' h' : (t.prep + (t.cook || 0)) + ' min'}</b><span>${t.chill ? 'Freeze' : 'Total'}</span></div></div>
  <div class="serves"><strong>Makes ${esc(t.makes)}</strong><span class="muted">${esc(t.kcal || '')}</span></div>
  <div class="wrap">
    <div class="ac-dogsafe">${PAW()}<div><b>Why it’s dog-safe</b><p>${esc(t.dogSafe)}</p></div></div>
    ${vetLine(tt)}
    ${tb && kc ? `<p class="small muted ac-budget">For Acura (${r1(tb.kg)} kg): about <b>${Math.max(1, Math.floor(tb.treats / kc))} a day</b> stays inside the 10% treat budget (~${tb.treats} kcal).</p>` : ''}
    ${batches.length ? '' : scratchCard(sid, t.funFact, true)}
    ${levelBar(t, sid, lv, true)}
    <div class="sec"><div class="sec-title">${PAW('sm')}What you need<button class="act" id="acReset">Reset</button></div>
      ${tt.groups.map((g) => `<div class="ing-group">${g.name ? `<div class="group-name">${esc(g.name)}</div>` : ''}<ul class="checklist pawlist">${g.items.map((it) => `<li data-i="${it.ref}" class="${ck.i[it.ref] ? 'done' : ''}${it.added ? ' lvadd' : ''}"><span class="box">${PAW()}</span><span class="txt">${ingLine(it, 1, false)}${whyHTML(it)}${it.warn ? `<span class="acwarn">${svg('eyeoff')}${esc(it.warn)}</span>` : ''}</span></li>`).join('')}</ul></div>`).join('')}
      <button class="btn ghost block" id="acList" style="margin-top:12px">${svg('cart')}Add to grocery list</button></div>
    <div class="sec"><div class="sec-title">${PAW('sm')}How to make it</div>
      <button class="btn primary block" id="acCook">${svg('play')}Step-by-step bake mode</button>
      <ul class="checklist steps pawsteps" style="margin-top:8px">${tt.steps.map((st, si) => `<li data-s="${si}" class="${ck.s[si] ? 'done' : ''}"><span class="stepnum paw-n">${PAW()}<span>${si + 1}</span></span><span class="txt"><strong>${esc(st.title)}.</strong> ${tx(st.text)}${st.lvNote ? `<em class="lvstep">${esc(st.lvNote)}</em>` : ''}${st.timer ? `<span class="tm">${svg('timer', 'style="width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2"')}${st.timer >= 120 ? Math.round(st.timer / 60) + ' h' : st.timer + ' min'}</span>` : ''}</span></li>`).join('')}</ul></div>
    <div class="sec row2"><div class="mini"><h3>STORAGE</h3><p>${esc(t.storage)}</p></div><div class="mini navy"><h3>GOOD PUP TIPS</h3><p>${t.tips.map(esc).join(' ')}</p></div></div>
    <div class="sec"><div class="sec-title">${PAW('sm')}Acura’s review</div><div class="card ours">
      <div class="rate-row"><span class="small muted">Paw of approval</span><button class="pawok ${paw ? 'on' : ''}" id="acPaw" aria-pressed="${paw}">${PAW()}<span>${paw ? 'Acura approves' : 'Did Acura love it?'}</span></button></div>
      <div class="rate-row"><span class="small muted">Tail wags</span><div class="rate pawrate" id="acRate">${[1, 2, 3, 4, 5].map((n) => `<button data-r="${n}" class="${(a.ratings[id] || 0) >= n ? 'on' : ''}" aria-label="${n} of 5">${svg('paw')}</button>`).join('')}</div></div>
      <textarea id="acNote" class="notes" placeholder="e.g. Acura loved these — cut them smaller next time.">${esc(a.notes[id] || '')}</textarea>
      ${batches.length ? `<p class="small muted" style="margin-top:8px">Baked ${batches.length} time${batches.length === 1 ? '' : 's'} · last ${esc(shortDate(batches[0].date))}${fr >= 0 ? ` · ${fr === 0 ? 'use today' : `fresh for ${fr} more day${fr === 1 ? '' : 's'}`}` : ''}</p>` : ''}</div></div>
    <div class="sec r-actions"><button class="btn gold block" id="cookedBtn">${PAW('sm')}We baked a batch</button>
      <p class="small muted" style="text-align:center;margin-top:6px">Adds it to the treat jar with a “good until” date. Not counted in the dinner budget.</p></div>
    <p class="small muted" style="margin-top:10px;font-style:italic">${esc(t.source)}</p>
    <div class="bonediv">${BONE()}</div>
  </div></div>`, 't/' + id);
  const s = { id: sid, title: t.title };
  const r = { ...tt, id: sid, servings: 1, tags: {}, steps: tt.steps.map((x) => ({ ...x })) };
  $('#acFav').onclick = (e) => { if (a.favs[id]) { delete a.favs[id]; toast('Removed from Acura’s favourites'); } else { a.favs[id] = now(); heartBurst(e.currentTarget); toast('Pawfect — saved ♥'); } save(); e.currentTarget.classList.toggle('on', !!a.favs[id]); };
  $$('.checklist li[data-i]').forEach((li) => (li.onclick = (e) => { if (e.target.closest('.whybtn')) { toggleWhy(li); return; } toggleCheck(sid, 'i', li.dataset.i, li); }));
  $$('.checklist li[data-s]').forEach((li) => (li.onclick = () => toggleCheck(sid, 's', li.dataset.s, li)));
  $('#acPaw').onclick = (e) => { if (a.paws[id]) delete a.paws[id]; else { a.paws[id] = now(); heartBurst(e.currentTarget); } save(); viewTreat(id); toast(a.paws[id] ? 'Paw of approval ♥ — it moves to the top of her list' : 'Approval removed'); };
  bindLevels(t, tt, s, sid, lv, 1, () => viewTreat(id)); bindScratch();
  $('#acReset').onclick = () => withUndo('Ticks reset', () => { delete state.checks[sid]; }, () => $$('.checklist li.done').forEach((li) => li.classList.remove('done')));
  $('#acCook').onclick = () => openCook(r, s, 1);
  $('#acList').onclick = () => {
    let n = 0; tt.groups.forEach((g) => g.items.forEach((it) => { if (/^water$/i.test(it.name)) return; const amt = it.qty != null ? [{ q: it.qty, u: it.unit || null, from: 'Acura' }] : null; if (addGrocery(it.name, guessCat(it.name), 'dog-' + pantryKey(it.name), 'Acura’s ' + t.title, amt)) n++; }));
    Object.values(state.grocery).forEach((g) => { if (g.key && g.key.startsWith('dog-')) g.dog = true; });
    save(); toast(n ? `Added ${n} item${n === 1 ? '' : 's'} for Acura` : 'Already on the list', n ? 'View' : null, () => go('#/grocery'));
  };
  $$('#acRate button').forEach((b) => (b.onclick = () => { const n = +b.dataset.r; a.ratings[id] = a.ratings[id] === n ? 0 : n; if (!a.ratings[id]) delete a.ratings[id]; save(); $$('#acRate button').forEach((x) => x.classList.toggle('on', +x.dataset.r <= (a.ratings[id] || 0))); if (a.ratings[id]) heartBurst(b); }));
  let nt; $('#acNote').oninput = (e) => { clearTimeout(nt); nt = setTimeout(() => { const v = e.target.value.trim(); if (v) a.notes[id] = v; else delete a.notes[id]; save(); }, 400); };
  $('#cookedBtn').onclick = (e) => {
    const first = !Object.keys(a.baked).length; const bid = uid();
    a.baked[bid] = { id: bid, treatId: id, date: todayISO(), by: state.profile.me || null, at: now() };
    delete state.checks[sid]; save(); checkMilestones();
    if (first) confetti(); heartBurst(e.currentTarget);
    toast(first ? "Acura's first batch! Good pup ♥" : `Treat jar topped up — good until ${dayWord(addDaysISO(todayISO(), t.keepDays || 7))}`, 'Undo', () => { delete a.baked[bid]; save(); router(); });
    setTimeout(() => viewTreat(id), 400);
  };
}

async function viewAcuraSafety() {
  setTop({ title: 'ACURA’S KITCHEN', back: '#/acura' });
  const D = await loadAcura(); if (!D) { render('<div class="wrap"><div class="empty">Couldn’t load the safety guide.</div></div>'); return; }
  const tb = treatBudget(); const p = AC().profile || {};
  render(`<div class="ac"><div class="wrap"><div class="kicker">${PAW('sm')}Keep Acura safe<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Safety guide</h1>
    <p class="lead hand">What never goes in the bowl, and how much is a good-pup amount.</p>
    <div class="ac-emerg">${svg('eyeoff')}<p>${esc(D.safety.emergency)}</p></div>
    <div class="sec"><div class="sec-title">Never feed</div><ul class="neverlist">${D.safety.never.map(([n, w]) => `<li><b>${esc(n)}</b><span>${esc(w)}</span></li>`).join('')}</ul></div>
    <div class="sec"><div class="sec-title">${PAW('sm')}Treat rules</div><ul class="pawbul">${D.safety.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="sec"><div class="sec-title">${PAW('sm')}Daily treat calculator</div><div class="card calc">
      <div class="btnrow"><div class="field" style="margin:0"><label for="cW">Acura’s weight</label><input id="cW" type="number" inputmode="decimal" min="0.5" max="100" step="0.1" value="${esc(p.weight || '')}" placeholder="e.g. 12"></div>
      <div class="field" style="margin:0"><label>Units</label><div class="segtext" id="cU" style="grid-template-columns:1fr 1fr"><button data-u="kg" class="${p.unit !== 'lb' ? 'on' : ''}">kg</button><button data-u="lb" class="${p.unit === 'lb' ? 'on' : ''}">lb</button></div></div></div>
      <div id="cOut" class="calcout">${tb ? calcOut(tb, D) : '<p class="small muted">Enter a weight to see a daily treat guide.</p>'}</div>
      <p class="small muted" style="margin-top:8px">Estimate for a typical adult, spayed/neutered dog (RER × 1.6). Puppies, seniors, very active or overweight dogs differ — ask your vet.</p></div></div>
    <p class="small muted" style="margin-top:14px;font-style:italic">Sources: ${esc(D.safety.source)}</p></div></div>`);
  const upd = () => { const w = $('#cW').value; const a = AC(); a.profile = { ...(a.profile || {}), weight: w }; save(); const t2 = treatBudget(); $('#cOut').innerHTML = t2 ? calcOut(t2, D) : `<p class="small muted">${w ? 'That weight looks off — try between 0.5 and 100 kg (1–220 lb).' : 'Enter a weight to see a daily treat guide.'}</p>`; };
  $('#cW').oninput = upd;
  $$('#cU button').forEach((b) => (b.onclick = () => { const a = AC(); a.profile = { ...(a.profile || {}), unit: b.dataset.u }; $$('#cU button').forEach((x) => x.classList.toggle('on', x === b)); upd(); }));
}
function calcOut(tb, D) {
  return `<div class="co-top"><div><b>~${tb.daily}</b><span>kcal a day total</span></div><div><b>~${tb.treats}</b><span>kcal of treats</span></div></div>
    <ul class="co-list">${D.treats.map((t) => { const k = treatKcal(t); return k ? `<li><span>${esc(t.title)}</span><b>${Math.max(1, Math.floor(tb.treats / k))} a day</b></li>` : ''; }).join('')}</ul>`;
}
function openAcuraProfile() {
  const p = AC().profile || {};
  openSheet(`<h2>${PAW('sm')} Acura’s profile</h2><p class="sub">Used for the treat calculator and a birthday reminder. Stays on this phone.</p>
    <div class="btnrow"><div class="field"><label for="apW">Weight</label><input id="apW" type="number" inputmode="decimal" min="0.5" max="100" step="0.1" value="${esc(p.weight || '')}" placeholder="e.g. 12"></div>
    <div class="field"><label>Units</label><div class="segtext" id="apU" style="grid-template-columns:1fr 1fr"><button data-u="kg" class="${p.unit !== 'lb' ? 'on' : ''}">kg</button><button data-u="lb" class="${p.unit === 'lb' ? 'on' : ''}">lb</button></div></div></div>
    <div class="field"><label for="apB">Birthday or gotcha day (optional)</label><input id="apB" type="date" value="${esc(p.birthday || '')}"></div>
    <div class="field"><label for="apA">Allergies or vet notes (optional)</label><input id="apA" maxlength="80" value="${esc(p.allergies || '')}" placeholder="e.g. no chicken — itchy skin" autocomplete="off"></div>
    <div class="field"><label for="apF">Her food (optional)</label><input id="apF" maxlength="60" value="${esc(p.food || '')}" placeholder="e.g. Acana Puppy, 1 cup twice a day" autocomplete="off"></div>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="apOk">Save</button></div>`, (b) => {
    let unit = p.unit || 'kg';
    $$('#apU button', b).forEach((x) => (x.onclick = () => { unit = x.dataset.u; $$('#apU button', b).forEach((y) => y.classList.toggle('on', y === x)); }));
    $('#apOk', b).onclick = () => { const a = AC(); a.profile = { ...(a.profile || {}), weight: $('#apW', b).value, unit, birthday: $('#apB', b).value || '', allergies: $('#apA', b).value.trim(), food: $('#apF', b).value.trim() }; save(); closeSheet(); toast('Saved — good pup ♥'); router(); };
  });
}

// ================================================================ update 7
// Everything here folds into existing places (no new bottom tabs). Saved data only ever gains keys (see DEFAULT_STATE).

// ---------------------------------------------------------------- #61 what can we make right now (pantry stock, any level)
const HAVE_LEVELS = ['lots', 'have', 'low'];
const ASSUMED = /^(salt|black pepper|water)$/i; // always in the house
function canMakeNow(r) {
  const req = (r.pantry || []).filter((p) => !ASSUMED.test(p.name));
  return req.length > 0 && req.every((p) => HAVE_LEVELS.includes(levelOf(pantryKey(p.name))));
}
TAGLABEL['ready:now'] = 'Ready to make now';

// ---------------------------------------------------------------- #64 price memory: every receipt price is kept, big jumps are flagged
const PRICE_JUMP = { ratio: 1.2, min: 0.5 }; // flag when a price is 20%+ and 50¢+ above the last receipt
function priceJump(key, price) {
  const prev = key && state.prices[key];
  return prev && price > 0 && price >= prev.price * PRICE_JUMP.ratio && price - prev.price >= PRICE_JUMP.min ? prev : null;
}
function logPrice(key, price, name) {
  const log = state.priceLog[key] || (state.priceLog[key] = []);
  const prev = state.prices[key];
  if (!log.length && prev) log.push({ price: prev.price, date: prev.date }); // remember the price we already had
  log.push({ price, date: todayISO(), name });
  if (log.length > 12) log.splice(0, log.length - 12);
}
function openPriceList() {
  const rows = Object.entries(state.prices).map(([k, p]) => {
    const log = state.priceLog[k] || []; const before = log.length > 1 ? log[log.length - 2].price : null;
    return { k, p, before, up: before != null && p.price >= before * PRICE_JUMP.ratio && p.price - before >= PRICE_JUMP.min };
  }).sort((a, b) => b.up - a.up || String(a.p.name || a.k).localeCompare(String(b.p.name || b.k)));
  openSheet(`<h2>Prices we've paid</h2><p class="sub">From your scanned receipts. A gold note means it went up a lot since last time.</p>
    <ul class="cooked prices">${rows.map((x) => `<li><div><div class="t">${esc(x.p.name || x.k)}</div><div class="d">${esc(shortDate(x.p.date))}${x.before != null ? ` · was ${money(x.before, true)}` : ''}${x.up ? ' <span class="upnote">up</span>' : ''}</div></div><span class="pr">${priceSpark(x.k)}<b>${money(x.p.price, true)}</b></span></li>`).join('')}</ul>
    <div class="foot"><button class="btn primary" data-close>Close</button></div>`);
}

// ---------------------------------------------------------------- #66 prep ahead for tonight's or tomorrow's planned dinner
const PREP_WORDS = /marinat|brine|overnight|soak|room temperature|soften|chill .*(hour|overnight)|rest .*hour/i;
function plannedFor(iso) {
  if (iso === todayISO()) { const t = tonightPlan(); if (t) return t.recipeId; }
  const p = state.plan[iso]; return p && summary(p.recipeId) && !state.hidden[p.recipeId] ? p.recipeId : null;
}
function thawLine(s) { // quick, synchronous: from the recipe summary
  const meat = (s.pantry || []).filter((p) => p.cat === 'meat' || /shrimp|salmon/i.test(p.name));
  return meat.length ? `thaw the ${meat.map((p) => p.name.replace(/\s*\(.*\)/, '').toLowerCase()).join(' & ')} in the fridge tonight if it's frozen` : '';
}
function prepItems(r) {
  const out = [];
  if (r.thaw && r.thaw.item) out.push(`Thaw the ${r.thaw.item} in the fridge — about ${r.thaw.hours} hours.`);
  else (r.groups || []).forEach((g) => g.items.forEach((it) => { if (it.pantry && (it.pantry.cat === 'meat' || /shrimp|salmon/i.test(it.pantry.name)) && /frozen|shrimp|salmon|chicken|beef|pork|steak/i.test(it.name)) out.push(`If the ${it.name} is frozen, move it to the fridge to thaw (about 24 hours).`); }));
  (r.steps || []).forEach((st, i) => { if (PREP_WORDS.test(st.text)) out.push(`Step ${i + 1} · ${st.title}: ${st.text.split(/(?<=\.)\s/)[0]}`); });
  (r.prepAhead || []).forEach((t) => out.push(t));
  return out;
}
async function openPrepAhead() {
  const days = [[todayISO(), 'Tonight'], [isoPlus(1), 'Tomorrow']].map(([iso, label]) => ({ iso, label, id: plannedFor(iso) })).filter((d) => d.id);
  const recipes = await Promise.all(days.map((d) => getRecipe(d.id)));
  openSheet(`<h2>Prep ahead</h2><p class="sub">What to thaw, marinate or get ready early for the dinners you've planned.</p>
    ${days.length ? days.map((d, i) => { const r = recipes[i]; const items = r ? prepItems(r) : []; return `<div class="card prepcard"><div class="pk">${esc(d.label.toUpperCase())}</div><a href="#/r/${d.id}" class="pt">${esc(summary(d.id).title)}</a>
      ${items.length ? `<ul class="tips">${items.map((t) => `<li>${tx(t)}</li>`).join('')}</ul>` : '<p class="small muted">Nothing to do ahead — just cook.</p>'}</div>`; }).join('')
      : '<div class="empty" data-art="note">Plan tonight\'s dinner or the week (Grocery → Plan the week) and the prep list shows up here.</div>'}
    <div class="foot"><button class="btn primary" data-close>Got it</button></div>`);
}

// ---------------------------------------------------------------- #67 weekly plan: several dinners, then one merged grocery list
function syncPlanToTonight() { // a dinner planned for today becomes tonight's plan once (clearing tonight then sticks)
  const p = state.plan[todayISO()];
  if (!p || p.synced || !summary(p.recipeId)) return;
  if (!state.tonight || state.tonight.date !== todayISO()) state.tonight = { date: todayISO(), recipeId: p.recipeId, by: p.by || null, eatAt: state.settings.dinnerAt || '18:30', at: now() };
  p.synced = 1; save();
}
function openWeekPlan() {
  const recipes = visibleRecipes().slice().sort((a, b) => a.title.localeCompare(b.title));
  const days = Array.from({ length: 7 }, (_, i) => isoPlus(i));
  const label = (iso, i) => (i === 0 ? 'Tonight' : i === 1 ? 'Tomorrow' : dateOf(iso).toLocaleDateString('en-CA', { weekday: 'long' }));
  const chosen = () => days.map((d) => plannedFor(d)).filter(Boolean);
  const planSel = (iso, i) => { const cur = plannedFor(iso) || ''; return `<div class="wkrow"><span>${esc(label(iso, i))}<small>${esc(shortDate(iso).replace(/^\w+, /, ''))}</small></span><select data-day="${iso}" aria-label="Dinner for ${esc(shortDate(iso))}"><option value="">—</option>${recipes.map((r) => `<option value="${r.id}" ${r.id === cur ? 'selected' : ''}>${esc(r.title)}</option>`).join('')}</select></div>`; };
  const drawPlan = (b) => {
    const n = chosen().length;
    b.innerHTML = `<h2>Plan the week</h2><p class="sub">Pick dinners for the next 7 days. Tonight's pick shows on Home; then add everything to the grocery list in one go.</p>
      <div class="wkplan">${days.map(planSel).join('')}</div>
      <button class="linkbtn" id="wkPrep" style="margin-top:6px">${svg('thaw')}Prep ahead for tonight &amp; tomorrow</button>
      <div class="wklinks"><button class="linkbtn" id="wkIcs" ${n ? '' : 'disabled style="opacity:.4"'}>${svg('calendar')}Add to my calendar</button><a class="linkbtn" href="#/calendar" data-close>${svg('star')}Open our calendar</a></div>
      <div class="foot"><button class="btn" data-close>Done</button><button class="btn primary" id="wkList" ${n ? '' : 'disabled style="opacity:.4"'}>Shopping list (${n})</button></div>`;
    $$('[data-day]', b).forEach((s) => (s.onchange = () => {
      const iso = s.dataset.day;
      if (s.value) state.plan[iso] = { recipeId: s.value, by: state.profile.me || null, at: now(), ...(iso === todayISO() ? { synced: 1 } : {}) }; else delete state.plan[iso];
      if (iso === todayISO()) state.tonight = s.value ? { date: iso, recipeId: s.value, by: state.profile.me || null, eatAt: (state.tonight && state.tonight.date === iso && state.tonight.eatAt) || state.settings.dinnerAt || '18:30', at: now() } : null;
      save(); checkMilestones();
      const k = chosen().length; const btn = $('#wkList', b); btn.textContent = `Shopping list (${k})`; btn.disabled = !k; btn.style.opacity = k ? '' : '.4';
      const ib = $('#wkIcs', b); ib.disabled = !k; ib.style.opacity = k ? '' : '.4';
    }));
    $('#wkPrep', b).onclick = openPrepAhead;
    $('#wkIcs', b).onclick = () => exportIcs(days);
    $('#wkList', b).onclick = () => drawList(b);
  };
  const drawList = async (b) => {
    const ids = chosen(); const full = (await Promise.all(ids.map(getRecipe))).filter(Boolean);
    const seen = {}; const rows = [];
    full.forEach((r) => { const f = (state.servings[r.id] || r.servings || 4) / (r.servings || 4); r.groups.forEach((g) => g.items.forEach((it) => {
      if (!it.pantry || ASSUMED.test(it.pantry.name)) return;
      const k = pantryKey(it.pantry.name); const amt = it.qty != null ? { q: Math.round(it.qty * f * 1000) / 1000, u: it.unit || null, from: r.title } : null;
      let row = seen[k];
      if (!row) { const l = levelOf(k); row = seen[k] = { k, name: it.pantry.name, cat: it.pantry.cat, l, amts: [], from: [], sel: !it.optional && !HAVE_LEVELS.slice(0, 2).includes(l) && !onList(k) }; rows.push(row); }
      if (amt) row.amts.push(amt); if (!row.from.includes(r.title)) row.from.push(r.title);
    })); });
    rows.sort((a, b2) => AISLES.findIndex(([x]) => x === aisleOf(a)) - AISLES.findIndex(([x]) => x === aisleOf(b2)) || a.name.localeCompare(b2.name));
    const count = () => rows.filter((x) => x.sel).length;
    b.innerHTML = `<h2>Shopping list for the week</h2><p class="sub">${full.length} dinner${full.length === 1 ? '' : 's'}, ingredients merged. Things marked “Have it” or “Have lots” in the Pantry start unticked.</p>
      <ul class="checklist">${rows.map((x, i) => `<li data-x="${i}" class="${x.sel ? 'done' : ''}"><span class="box">${CHECK}</span><span>${foodIc(x.name, x.cat)}${esc(x.name)}${x.amts.length ? ` <span class="amt small">${esc(sumAmounts(x.amts))}</span>` : ''}<span class="note small"> · ${x.from.length > 1 ? x.from.length + ' dinners' : esc(x.from[0])}${onList(x.k) ? ' · on the list' : x.l ? ' · ' + ({ lots: 'have lots', have: 'have it', low: 'low', out: 'out' }[x.l]) : ''}</span></span></li>`).join('')}</ul>
      <div class="foot"><button class="btn" id="wkBack">Back</button><button class="btn primary" id="wkAdd">Add ${count()} to the list</button></div>`;
    $$('li[data-x]', b).forEach((li) => (li.onclick = () => { const x = rows[li.dataset.x]; x.sel = !x.sel; li.classList.toggle('done', x.sel); $('#wkAdd', b).textContent = `Add ${count()} to the list`; }));
    $('#wkBack', b).onclick = () => drawPlan(b);
    $('#wkAdd', b).onclick = () => {
      let n = 0; rows.filter((x) => x.sel).forEach((x) => { if (addGrocery(x.name, x.cat, x.k, x.from.join(', '), x.amts)) n++; });
      save(); closeSheet(); if (location.hash === '#/grocery') viewGrocery();
      toast(n ? `Added ${n} item${n === 1 ? '' : 's'} for the week` : 'Everything was already on the list');
    };
    $('.sheet').scrollTop = 0;
  };
  openSheet('', drawPlan);
}

// ---------------------------------------------------------------- #68 substitutions that fit our food rules
Object.assign(SUBS, {
  'baking-soda': 'No swap for leavening — but for breading it can simply be left out.',
  'bay-leaves': 'Leave it out, or a pinch of dried thyme.',
  'beef-broth': 'Bouillon cube or powder + water (1 cube per 2 cups), or chicken broth.',
  'brown-sugar': 'White sugar + 1 tsp honey per ½ cup, or plain white sugar.',
  'coleslaw-mix': 'Shredded green cabbage + a grated carrot.',
  'egg-noodles-lo-mein': 'Spaghetti or linguine, cooked 1 minute less.',
  'frozen-corn': 'Canned corn, drained.',
  'granulated-sugar': 'Brown sugar, same amount (a little more caramel-y).',
  'ground-ginger': 'Leave it out, or ¼ tsp more garlic powder.',
  'hoagie-rolls': 'Sub buns, ciabatta or a crusty baguette.',
  'lasagna-noodles': 'Oven-ready noodles (add ½ cup extra sauce) or wide egg noodles.',
  lemons: 'Bottled lemon juice — 2 tbsp per lemon.',
  mayonnaise: 'Plain Greek yogurt.',
  'orange-juice': 'Juice of 2 oranges, or ⅓ cup frozen OJ concentrate + water.',
  oranges: '½ cup orange juice per orange.',
  'provolone-slices': 'Mozzarella or Monterey Jack slices.',
  'rice-vinegar': 'Apple cider vinegar with a pinch of sugar.',
  ricotta: 'Cottage cheese, blended smooth.',
  'sesame-seeds': 'Leave them off — they are just for crunch.',
  'shrimp-raw-frozen': 'Fresh shrimp, or bite-size chicken breast (cook through to 74°C / 165°F).',
  'stewing-beef': 'Chuck roast cut into 4 cm cubes.',
  'worcestershire-sauce': 'Soy sauce with a pinch of sugar and a splash of vinegar.',
});
// for ingredients without a pantry match (our own recipes) — all within the food rules: no mustard, olives or mushrooms, mild, dried herbs
const SUB_RULES = [
  [/buttermilk/i, '1 cup milk + 1 tbsp white vinegar or lemon juice; stir and let it sit 5 minutes.'],
  [/heavy cream|whipping cream/i, 'Half-and-half with 1 tbsp flour per cup, or evaporated milk.'],
  [/fresh (parsley|basil|thyme|oregano|rosemary|dill|cilantro)|parsley|basil|cilantro|rosemary|dill/i, 'Dried herbs: 1 tsp dried for every 1 tbsp fresh, added early so they soften.'],
  [/white wine|red wine|wine/i, 'Same amount of broth + 1 tsp vinegar.'],
  [/breadcrumbs/i, 'Crushed crackers or cornflakes.'],
  [/yogh?urt/i, 'Sour cream, same amount.'],
  [/cream cheese/i, 'Ricotta blended smooth, or mascarpone.'],
  [/shallot/i, 'A little yellow onion — about ⅓ of a small onion per shallot.'],
  [/green onion|scallion/i, 'A little finely diced yellow onion, or a pinch of onion powder.'],
  [/maple syrup/i, 'Honey or brown sugar, same amount.'],
  [/self[- ]raising flour/i, '1 cup flour + 1½ tsp baking powder + ¼ tsp salt.'],
];
function subFor(it) {
  const k = it.pantry ? pantryKey(it.pantry.name) : pantryKey(it.name);
  if (SUBS[k]) return SUBS[k];
  const rule = SUB_RULES.find(([rx]) => rx.test(it.name || '')); return rule ? rule[1] : null;
}

// ---------------------------------------------------------------- #69 quick-add staples (our own editable list)
const DEFAULT_STAPLES = [['Milk', 'dairy'], ['Eggs', 'dairy'], ['Bread', 'grains'], ['Butter', 'dairy'], ['Bananas', 'produce'], ['Apples', 'produce']];
const staplesList = () => (Array.isArray(state.staples) ? state.staples : DEFAULT_STAPLES.map(([name, cat]) => ({ name, cat })));
function openStaples() {
  let edit = false; let picks = null;
  const draw = (b) => {
    const list = staplesList();
    if (!picks || picks.length !== list.length) picks = list.map((s) => !onList(pantryKey(s.name)));
    const n = picks.filter(Boolean).length;
    b.innerHTML = `<h2>Our staples</h2><p class="sub">${edit ? 'Add or remove the things we buy every trip.' : 'The things we buy every trip — add them back in one tap.'}</p>
      ${edit ? `<ul class="cooked">${list.map((s, i) => `<li><div><div class="t">${esc(s.name)}</div></div><button class="del" data-sdel="${i}" aria-label="Remove ${esc(s.name)}">×</button></li>`).join('')}</ul>
        <div class="addrow"><input id="stNew" placeholder="Add a staple…" enterkeyhint="done" autocomplete="off"><button class="btn primary" id="stAdd" aria-label="Add">${svg('plus')}</button></div>`
      : list.length ? `<ul class="checklist">${list.map((s, i) => `<li data-st="${i}" class="${picks[i] ? 'done' : ''}"><span class="box">${CHECK}</span><span>${esc(s.name)}${onList(pantryKey(s.name)) ? '<span class="note small"> · already on the list</span>' : ''}</span></li>`).join('')}</ul>` : '<div class="empty" data-art="shelf">No staples yet — tap Edit to add some.</div>'}
      <div class="foot"><button class="btn" id="stEdit">${edit ? 'Done editing' : 'Edit'}</button>${edit ? '' : `<button class="btn primary" id="stGo" ${n ? '' : 'disabled style="opacity:.4"'}>Add ${n} to the list</button>`}</div>`;
    $('#stEdit', b).onclick = () => { edit = !edit; picks = null; draw(b); };
    $$('[data-st]', b).forEach((li) => (li.onclick = () => { const i = +li.dataset.st; picks[i] = !picks[i]; li.classList.toggle('done', picks[i]); const k = picks.filter(Boolean).length; const g = $('#stGo', b); g.textContent = `Add ${k} to the list`; g.disabled = !k; g.style.opacity = k ? '' : '.4'; }));
    $('#stGo', b) && ($('#stGo', b).onclick = () => { let k = 0; list.forEach((s, i) => { if (picks[i] && addGrocery(s.name, s.cat || guessCat(s.name), pantryKey(s.name), 'staples')) k++; }); save(); closeSheet(); viewGrocery(); toast(k ? `Added ${k} staple${k === 1 ? '' : 's'}` : 'Already on the list'); });
    const keep = (l) => { state.staples = l; save(); };
    $$('[data-sdel]', b).forEach((x) => (x.onclick = () => { const l = list.slice(); l.splice(+x.dataset.sdel, 1); keep(l); draw(b); }));
    const add = () => { const v = $('#stNew', b).value.trim(); if (!v) return; if (!list.some((s) => pantryKey(s.name) === pantryKey(v))) keep(list.concat({ name: v, cat: guessCat(v) })); draw(b); $('#stNew', b).focus(); };
    $('#stAdd', b) && ($('#stAdd', b).onclick = add); $('#stNew', b) && ($('#stNew', b).onkeydown = (e) => { if (e.key === 'Enter') add(); });
  };
  openSheet('', draw);
}

// ---------------------------------------------------------------- #70 recipe notes: who changed them and when (notes text stays in state.notes)
function noteMetaLine(id) {
  const m = state.noteMeta[id]; if (!m || !state.notes[id]) return '';
  return `${m.by ? esc(m.by) + ' · ' : ''}edited ${esc(dayWord(isoOf(new Date(m.at))))}`;
}

// ---------------------------------------------------------------- #71 #72 places we love + recreate a restaurant dish at home
const STOP = new Set(['the', 'and', 'with', 'a', 'an', 'of', 'in', 'on', 'our', 'their', 'style', 'special', 'house', 'famous', 'plate', 'dish', 'side', 'extra']);
const dishWords = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, ''));
function closestRecipe(dish) {
  const q = dishWords(dish); if (!q.length) return null;
  let best = null;
  visibleRecipes().forEach((r) => {
    const t = dishWords(r.title + ' ' + (r.subtitle || '')); const ing = dishWords((r.ingredients || []).join(' ') + ' ' + (r.pantry || []).map((p) => p.name).join(' '));
    const score = q.reduce((a, w) => a + (t.includes(w) ? 3 : 0) + (ing.includes(w) ? 1 : 0), 0);
    if (score >= 3 && (!best || score > best.score)) best = { r, score };
  });
  return best && best.r;
}
// 2.4 part 3: places get a head card (how many, how many we can cook at home, how long we've been going out),
// a date stamp on every card, and an empty page that shows how it works with a real match from our book
function placesHead(list) {
  const home = list.filter((p) => p.dish && closestRecipe(p.dish)).length; const first = list.map((p) => p.date).sort()[0];
  return `<div class="plhead24"><div><b>${list.length}</b><span>place${list.length === 1 ? '' : 's'}</span></div><div><b>${home}</b><span>we can make at home</span></div><div><b>${first ? first.slice(0, 4) : '—'}</b><span>since</span></div></div>`;
}
function placesEmpty() {
  const ex = closestRecipe('garlic butter steak with mashed potatoes');
  return `<div class="plempty24"><div class="pe-k">How it works</div><ol>
    <li><b>Where &amp; when</b><span>The restaurant and the night we went.</span></li>
    <li><b>What we had</b><span>The dish we still talk about.</span></li>
    <li><b>Make it at home</b><span>We find the closest recipe in our book.</span></li></ol>
    ${ex ? `<div class="pe-ex"><span class="pe-l">For example</span><div class="pe-row"><span class="pe-out">“Garlic butter steak with mashed potatoes”</span>${svg('chevR')}<a href="#/r/${ex.id}">${esc(ex.title)}</a></div></div>` : ''}</div>`;
}
function viewPlaces() {
  setTop({ title: 'PLACES WE LOVE', back: '#/us' });
  const list = Object.values(state.places).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.at - a.at));
  render(`<div class="wrap"><div class="kicker">Corey ♥ Faith<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Places we love</h1>
    <p class="lead hand">Memorable meals out — and the closest one we can make at home.</p>
    <button class="btn primary block" id="plAdd" style="margin-top:14px">${svg('plus')}Add a place</button>
    ${list.length ? placesHead(list) + `<div class="places pl24">${list.map((p) => { const m = p.dish ? closestRecipe(p.dish) : null; const d = new Date(p.date + 'T12:00'); return `<div class="card place" data-pl="${p.id}"><div class="pl-stamp" aria-hidden="true"><b>${d.getDate()}</b><span>${d.toLocaleDateString('en-CA', { month: 'short' })}</span><small>${d.getFullYear()}</small></div><div class="pl-main"><div class="pl-top"><b>${esc(p.name)}</b><button class="del" data-pldel="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></div>
      <div class="pl-d">${esc(longDate(p.date))}${p.by ? ' · ' + esc(p.by) : ''}</div>${p.dish ? `<p class="pl-dish">${esc(p.dish)}</p>` : ''}${p.note ? `<p class="pl-note">${esc(p.note)}</p>` : ''}
      ${p.dish ? m ? `<a class="pl-home" href="#/r/${m.id}">${svg('pot')}<span>Make it at home: <b>${esc(m.title)}</b></span>${svg('chevR')}</a>` : `<button class="linkbtn" data-plwish="${p.id}">${svg('star')}No close match yet — add “${esc(p.dish)}” to the wish list</button>` : ''}</div></div>`; }).join('')}</div>`
      : placesEmpty()}</div>`);
  $('#plAdd').onclick = openPlace;
  $$('[data-pldel]').forEach((b) => (b.onclick = () => withUndo('Place removed', () => { delete state.places[b.dataset.pldel]; }, viewPlaces)));
  $$('[data-plwish]').forEach((b) => (b.onclick = () => { const p = state.places[b.dataset.plwish]; const id = uid(); state.wish[id] = { id, text: p.dish, by: state.profile.me, date: todayISO(), at: now() }; save(); b.outerHTML = '<p class="small muted">On the wish list ♥</p>'; }));
}
function openPlace() {
  openSheet(`<h2>Add a place</h2><p class="sub">A restaurant night worth remembering.</p>
    <div class="field"><label for="plName">Where</label><input id="plName" placeholder="e.g. The Keg, Joe Kool's" autocomplete="off"></div>
    <div class="field"><label for="plDate">When</label><input id="plDate" type="date" value="${todayISO()}"></div>
    <div class="field"><label for="plDish">What we had <span class="muted small">(we'll find the closest home recipe)</span></label><input id="plDish" placeholder="e.g. Garlic butter steak with mashed potatoes" autocomplete="off"></div>
    <div class="field"><label for="plNote">A note</label><input id="plNote" placeholder="e.g. Our first date ♥" autocomplete="off"></div>
    <p class="small muted" id="plMatch">&nbsp;</p>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn primary" id="plSave">Save</button></div>`, (b) => {
    const match = () => { const m = closestRecipe($('#plDish', b).value); $('#plMatch', b).innerHTML = m ? `Closest at home: <b>${esc(m.title)}</b>` : '&nbsp;'; };
    let mt; $('#plDish', b).oninput = () => { clearTimeout(mt); mt = setTimeout(match, 150); };
    $('#plSave', b).onclick = () => {
      const name = $('#plName', b).value.trim(); if (!name) { toast('Add the place name'); return; }
      const id = uid(); state.places[id] = { id, name, date: $('#plDate', b).value || todayISO(), dish: $('#plDish', b).value.trim(), note: $('#plNote', b).value.trim(), by: state.profile.me || null, at: now() };
      save(); closeSheet(); checkMilestones(); viewPlaces(); toast('Saved to places we love ♥');
    };
  });
}

// ---------------------------------------------------------------- #73 mystery meal (one phone: pick in secret, hand it over, reveal)
function openMystery() {
  const m = state.mystery && !state.mystery.revealed && summary(state.mystery.recipeId) ? state.mystery : null;
  const me = state.profile.me || 'Corey';
  const pickStep = (b) => {
    const list = dayShuffle(dinnerPool(visibleRecipes()), 7);
    b.innerHTML = `<h2>Mystery meal</h2><p class="sub">${esc(me)}, pick tonight's dinner in secret. ${esc(other(me))} will only see the ingredients until the reveal.</p>
      <div class="mylist">${list.map((r) => `<button data-my="${r.id}"><b>${esc(r.title)}</b><small>${r.price} · ${r.total} min</small></button>`).join('')}</div>
      <div class="foot"><button class="btn" data-close>Cancel</button></div>`;
    $$('[data-my]', b).forEach((x) => (x.onclick = () => { state.mystery = { recipeId: x.dataset.my, by: me, at: now(), revealed: null }; save(); handStep(b, state.mystery); }));
  };
  const handStep = (b, mm) => {
    b.innerHTML = `<div class="myhand">${svg('eyeoff')}<h2>Shh — it's picked</h2><p class="sub">Hand the phone to ${esc(other(mm.by))}. No peeking at the recipe!</p></div>
      <div class="foot"><button class="btn" id="myRe">Pick again</button><button class="btn gold" id="myClues">I'm ${esc(other(mm.by))} — show the clues</button></div>`;
    $('#myRe', b).onclick = () => pickStep(b); $('#myClues', b).onclick = () => clueStep(b, mm);
  };
  const clueStep = async (b, mm) => {
    const r = await getRecipe(mm.recipeId); if (!r) return;
    const names = [...new Set(r.groups.flatMap((g) => g.items.map((it) => (it.pantry ? it.pantry.name : it.name).replace(/\s*\(.*\)/, ''))))].filter((n) => !ASSUMED.test(n));
    b.innerHTML = `<h2>Your clues</h2><p class="sub">${esc(mm.by)} picked something with…</p>
      <div class="clues">${dayShuffle(names, 3).map((n) => `<span>${esc(n)}</span>`).join('')}</div>
      <p class="small muted" style="text-align:center;margin-top:12px">About ${r.prep + r.cook} minutes. Any guesses?</p>
      <div class="foot"><button class="btn" data-close>Later</button><button class="btn gold" id="myShow">Reveal ♥</button></div>`;
    $('#myShow', b).onclick = () => revealStep(b, mm);
  };
  const revealStep = (b, mm) => {
    const s = summary(mm.recipeId); mm.revealed = todayISO(); save(); checkMilestones(); confetti();
    b.innerHTML = `<div class="myreveal"><div class="im">${s.image ? img(s.image, s.title) : placeholderArt(s)}</div><div class="kicker" style="justify-content:center">TONIGHT'S MYSTERY MEAL</div><h2>${esc(s.title)}</h2><p class="sub">Picked by ${esc(mm.by)} ♥</p></div>
      <div class="foot"><a class="btn" href="#/r/${s.id}">Open recipe</a><button class="btn gold" id="myPlan">Make it tonight</button></div>`;
    $('#myPlan', b).onclick = () => { closeSheet(); setTonight(s.id); };
  };
  openSheet('', (b) => (m ? handStep(b, m) : pickStep(b)));
}

// ---------------------------------------------------------------- #74 thank-you jar: a note shown next time the app opens as the other person
function openThanks() {
  const me = state.profile.me; let from = me || 'Corey';
  const past = Object.values(state.thanks).sort((a, b) => b.at - a.at);
  openSheet(`<h2>Thanks for dinner</h2><p class="sub">Leave a note in the jar. It pops up the next time the app is opened as ${esc(other(from))}.</p>
    ${me ? '' : `<div class="field"><label>From</label><div class="segtext" id="tyFrom" style="grid-template-columns:1fr 1fr">${['Corey', 'Faith'].map((n) => `<button data-f="${n}" class="${from === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>`}
    <div class="chips" style="margin-top:6px">${['Thanks for dinner ♥', 'That was delicious', 'Best chef in Ontario', 'I love cooking with you'].map((t) => `<button class="chip" data-ty="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="field"><textarea id="tyTx" class="notes" placeholder="Write something sweet…" maxlength="280"></textarea></div>
    ${past.length ? `<details class="tyjar"><summary>In the jar (${past.length})</summary><ul class="cooked">${past.slice(0, 20).map((t) => `<li><div><div class="t">${esc(t.text)}</div><div class="d">${esc(t.from)} → ${esc(t.to)} · ${esc(shortDate(t.date))}${t.seen ? ' · read ♥' : ''}</div></div></li>`).join('')}</ul></details>` : ''}
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="tySave">Put it in the jar</button></div>`, (b) => {
    $$('#tyFrom button', b).forEach((x) => (x.onclick = () => { from = x.dataset.f; $$('#tyFrom button', b).forEach((y) => y.classList.toggle('on', y === x)); $('.sub', b).textContent = `Leave a note in the jar. It pops up the next time the app is opened as ${other(from)}.`; }));
    $$('[data-ty]', b).forEach((c) => (c.onclick = () => { $('#tyTx', b).value = c.dataset.ty; }));
    $('#tySave', b).onclick = () => {
      const text = $('#tyTx', b).value.trim(); if (!text) { toast('Write a little note first'); return; }
      const id = uid(); state.thanks[id] = { id, from, to: other(from), text, date: todayISO(), at: now(), seen: null };
      save(); closeSheet(); checkMilestones(); toast(`In the jar — ${other(from)} will see it next time ♥`);
    };
  });
}
function thanksCard() {
  const me = state.profile.me; if (!me) return '';
  const t = Object.values(state.thanks).filter((x) => x.to === me && !x.seen).sort((a, b) => a.at - b.at)[0];
  return t ? `<div class="tycard"><div class="ty-k">${svg('heart')}A NOTE FROM ${esc(t.from.toUpperCase())}</div><p>${esc(t.text)}</p><button class="btn sm gold" data-tyseen="${t.id}">Aw ♥</button></div>` : '';
}

// ---------------------------------------------------------------- #75 monthly date-in menu (three courses from our book)
const EASY_DESSERTS = ['Chocolate-dipped strawberries', 'Warm brownies with vanilla ice cream', 'Apple crisp with oats and cinnamon', 'Vanilla ice cream with honey and berries', 'Shortbread and hot chocolate'];
function makeMenu(pick) { // pick(list, course) → one item from the list
  const recipes = visibleRecipes();
  const starters = recipes.filter((r) => r.category === 'comfort-soups' && /soup/i.test(r.title)); // a light bowl, not a stew
  const mains = recipes.filter((r) => ((r.tags || {}).occasion || []).includes('date-night'));
  const jar = Object.values(state.dessertJar).filter((d) => !d.made);
  return { starter: (pick(starters, 1) || {}).id || null, main: (pick(mains.length ? mains : recipes, 2) || {}).id || null, dessert: jar.length ? pick(jar, 3).text : pick(EASY_DESSERTS, 4) };
}
function menuFor(key) { // the month's own menu until we choose another
  if (state.dateMenus[key]) return state.dateMenus[key];
  const seed = Number(key.replace('-', ''));
  return makeMenu((l, k) => (l.length ? l[(seed * 31 + k * 17) % l.length] : null));
}
// 2.4 part 3: under the menu card, the evening as a timeline (when to start each course for our usual dinner time)
// and the menus of past months, so a good one can be made again
function menuEvening(st, mn, dessert) {
  if (!mn) return '';
  const eat = eatTime(null); const mainStart = new Date(eat - ((mn.total || 45) + 5) * 6e4);
  const rows = [[mainStart, `Start ${mn.title}`, 'The main takes the longest, so it goes first.']];
  if (st) rows.push([new Date(Math.max(+mainStart, eat - ((st.total || 30) + 15) * 6e4)), `Start ${st.title}`, 'Soup first, while the main finishes.']);
  rows.push([new Date(eat - 15 * 6e4), 'Set the table', 'Candles, the good plates, music on.']);
  rows.push([eat, 'Dinner for two ♥', '']);
  rows.push([new Date(+eat + 60 * 6e4), dessert ? String(dessert) : 'Something sweet', 'After a little pause.']);
  rows.sort((a, b) => a[0] - b[0]);
  return `<div class="sec"><div class="sec-title">The evening</div><ol class="mnev24">${rows.map(([t, n, d]) => `<li><span><b>${esc(fmtTime(t))}</b><em>${esc(n)}</em>${d ? `<small>${esc(d)}</small>` : ''}</span></li>`).join('')}</ol>
    <p class="small muted" style="margin-top:6px">Timed for dinner at ${esc(fmtTime(eat))}. Change it in Settings.</p></div>`;
}
function menuPast(key) {
  const past = Object.entries(state.dateMenus || {}).filter(([k, v]) => k !== key && v && v.main && summary(v.main)).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 6);
  return past.length ? `<div class="sec"><div class="sec-title">Menus we've had</div><div class="mnpast24">${past.map(([k, v]) => `<a href="#/r/${v.main}"><span>${esc(monthName(k))}</span><b>${esc(summary(v.main).title)}</b>${v.starter && summary(v.starter) ? `<small>with ${esc(summary(v.starter).title)}</small>` : ''}</a>`).join('')}</div></div>` : '';
}
function viewMenu() {
  setTop({ title: 'DATE-IN MENU', back: '#/us' });
  const key = monthKey(); const m = menuFor(key); const st = m.starter && summary(m.starter); const mn = m.main && summary(m.main);
  const course = (k, s, text) => `<div class="course"><div class="ck">${k}</div>${s ? `<a href="#/r/${s.id}" class="cn">${esc(s.title)}</a>` : `<div class="cn">${esc(text || '—')}</div>`}</div>`;
  render(`<div class="wrap"><div class="menucard" id="menuCard"><div class="mc-in">
      <div class="mc-k">CHEZ NOUS · ${esc(monthName(key).toUpperCase())}</div><h1>Dinner for Two</h1><div class="mc-names">Corey <span>♥</span> Faith</div>
      <div class="mc-rule"></div>${course('TO START', st, st ? '' : 'A little soup')}<div class="mc-dot">✦</div>${course('THE MAIN', mn)}<div class="mc-dot">✦</div>${course('SOMETHING SWEET', null, m.dessert)}
      <div class="mc-rule"></div><div class="mc-foot">Our Kitchen · made at home with love</div></div></div>
    <p class="small muted" style="text-align:center;margin-top:10px">Screenshot it to send — a new menu each month.</p>
    <div class="btnrow" style="margin-top:12px"><button class="btn ghost" id="mnShuffle">${svg('dice')}Another menu</button><button class="btn gold" id="mnPlan" ${mn ? '' : 'disabled'}>${svg('heart')}Plan the date</button></div>
    ${menuEvening(st, mn, m.dessert)}${menuPast(key)}</div>`);
  const keep = (menu) => { state.dateMenus[key] = { ...menu, at: now() }; save(); checkMilestones(); };
  $('#mnShuffle').onclick = () => { keep(makeMenu((l) => (l.length ? l[Math.floor(Math.random() * l.length)] : null))); viewMenu(); };
  $('#mnPlan').onclick = () => { if (!state.dateMenus[key]) keep(m); openDateNight({ recipeId: m.main }); };
}

// ---------------------------------------------------------------- #76 keepsake cookbook (print / save as PDF)
async function viewKeepsake() {
  setTop({ title: 'OUR COOKBOOK', back: '#/story', right: `<button class="iconbtn" id="ksPrint" aria-label="Print or save as PDF">${svg('print')}</button>` });
  const ids = [...new Set(realDinners().sort((a, b) => (a.date < b.date ? -1 : 1)).map((c) => c.recipeId))].filter((id) => summary(id));
  const rs = (await Promise.all(ids.map(getRecipe))).filter(Boolean);
  if (location.hash !== '#/keepsake') return;
  const firstOf = (id) => realDinners().filter((c) => c.recipeId === id).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  render(`<div class="keepsake"><div class="ks-cover"><div class="ks-k">A KEEPSAKE COOKBOOK</div><h1>Our Kitchen</h1><div class="ks-names">Corey <span>♥</span> Faith</div>
      <p>${rs.length} recipe${rs.length === 1 ? '' : 's'} we've cooked together · ${esc(longDate(todayISO()))}</p>
      <button class="btn gold" id="ksPrint2">${svg('print')}Print or save as PDF</button>
      <p class="small muted ks-hint">On iPhone: Share → Print, then pinch out on the preview to save it as a PDF.</p></div>
    ${rs.length ? rs.map((r) => { const f = firstOf(r.id); const n = cookedEntries(r.id).length; const phs = (state.photos[r.id] || []).slice(0, 2); const love = state.loveNotes[r.id]; return `<article class="ks-recipe">
      <div class="ks-rk">${esc(recipeLabel(summary(r.id)))}</div><h2>${esc(r.title)}</h2>
      <p class="ks-meta">First made ${esc(longDate(f.date))}${f.by ? (f.by === 'Both' ? ' together' : ' by ' + esc(f.by)) : ''} · cooked ${n} time${n === 1 ? '' : 's'}${state.ratings[r.id] ? ' · ' + '♥'.repeat(state.ratings[r.id]) : ''}</p>
      ${phs.length ? `<div class="ks-photos">${phs.map((p) => `<figure><img src="${p.data}" alt="">${(p.stamps || []).length ? `<span class="ks-stamps">${p.stamps.map((k) => `<i>${k === 'kiss' ? 'CHEF’S KISS' : k === 'star' ? '★' : '♥'}</i>`).join('')}</span>` : ''}<figcaption>${esc(shortDate(p.date))}</figcaption></figure>`).join('')}</div>` : ''}
      ${love ? `<p class="ks-love">“${esc(love.text)}”${love.by ? ` — ${esc(love.by)}` : ''}</p>` : ''}
      ${state.notes[r.id] ? `<p class="ks-notes"><b>Our notes:</b> ${esc(state.notes[r.id])}</p>` : ''}
      <div class="ks-cols"><div><h3>Ingredients</h3>${r.groups.map((g) => `${g.name ? `<h4>${esc(g.name)}</h4>` : ''}<ul>${g.items.map((it) => `<li>${ingLine(it, 1, false)}</li>`).join('')}</ul>`).join('')}</div>
      <div><h3>Method</h3><ol>${r.steps.map((st) => `<li><b>${esc(st.title)}.</b> ${tx(st.text)}</li>`).join('')}</ol></div></div></article>`; }).join('')
      : '<div class="empty">Mark dinners as cooked and they become pages in our cookbook.</div>'}</div>`);
  const pr = () => { document.body.classList.add('printing-keepsake'); setTimeout(() => { try { window.print(); } catch (e) {} }, 60); };
  $('#ksPrint').onclick = pr; $('#ksPrint2').onclick = pr;
}
window.addEventListener('afterprint', () => document.body.classList.remove('printing-keepsake'));

// ---------------------------------------------------------------- #77 rate together in secret (scores go into the cooked entry, like the open rating)
function openSecretRate(id) {
  const entry = cookedEntries(id)[0];
  if (!entry) { toast('Mark it as cooked first, then rate it together'); return; }
  const first = state.profile.me || 'Corey'; const second = other(first); const score = {};
  const pickStep = (b, who, next) => {
    b.innerHTML = `<h2>${esc(who)}, rate it</h2><p class="sub">${esc(summary(id).title)} · ${esc(shortDate(entry.date))}. ${who === first ? `${esc(second)} can't see this.` : `${esc(first)} already rated — no peeking.`}</p>
      <div class="rate big" id="srRate">${[1, 2, 3, 4, 5].map((n) => `<button data-sr="${n}" aria-label="${n} of 5">${svg('heart')}</button>`).join('')}</div>
      <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="srNext" disabled style="opacity:.4">${who === first ? `Hide &amp; pass to ${esc(second)}` : 'Reveal both ♥'}</button></div>`;
    $$('[data-sr]', b).forEach((x) => (x.onclick = () => { score[who] = +x.dataset.sr; $$('[data-sr]', b).forEach((y) => y.classList.toggle('on', +y.dataset.sr <= score[who])); const n = $('#srNext', b); n.disabled = false; n.style.opacity = ''; }));
    $('#srNext', b).onclick = next;
  };
  const passStep = (b) => {
    b.innerHTML = `<div class="myhand">${svg('eyeoff')}<h2>Hidden ✓</h2><p class="sub">Hand the phone to ${esc(second)}.</p></div>
      <div class="foot"><button class="btn gold" id="srGo">I'm ${esc(second)}</button></div>`;
    $('#srGo', b).onclick = () => pickStep(b, second, () => revealStep(b));
  };
  const revealStep = (b) => {
    entry.hearts = { ...(entry.hearts || {}), ...score }; save(); checkMilestones();
    const same = score.Corey === score.Faith;
    b.innerHTML = `<h2>The verdict</h2><div class="srboth">${['Corey', 'Faith'].map((n) => `<div class="srb">${hat(n, 26)}<b>${n}</b><div class="rate">${[1, 2, 3, 4, 5].map((v) => `<span class="${score[n] >= v ? 'on' : ''}">${svg('heart')}</span>`).join('')}</div></div>`).join('')}</div>
      <p class="sub" style="text-align:center">${same ? 'Same score — great minds ♥' : Math.abs(score.Corey - score.Faith) >= 2 ? 'Ooh, a difference of opinion!' : 'Close!'}</p>
      <div class="foot"><button class="btn primary" data-close>Lovely</button></div>`;
    heartBurst($('.srboth', b));
    if (location.hash === '#/r/' + id) rerenderRecipe(id);
  };
  openSheet('', (b) => pickStep(b, first, () => passStep(b)));
}

// ---------------------------------------------------------------- #81 #82 can Acura eat this? (safety foods in recipes/acura/treats.json)
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function pupVerdict(name, D) {
  const n = ' ' + String(name).toLowerCase().replace(/[^a-z0-9 -]+/g, ' ') + ' ';
  const hits = [];
  (D.safety.foods || []).forEach((f) => f[3].split(',').forEach((kw) => {
    const m = n.match(new RegExp(`[ -]${reEsc(kw)}s?(?=[ -])`));
    if (m) hits.push({ f, len: m[0].length, s: m.index, e: m.index + m[0].length });
  }));
  // a keyword inside a longer match doesn't count ("butter" in "peanut butter", "potato" in "sweet potato")
  const kept = hits.filter((h) => !hits.some((o) => o.len > h.len && o.s <= h.s && o.e >= h.e));
  if (!kept.length) return null;
  const bad = kept.find((h) => h.f[1] === 'no'); // anything unsafe in the name wins ("chicken broth" → broth)
  return (bad || kept.sort((x, y) => y.len - x.len)[0]).f;
}
const VERDICT = { yes: 'Yes', limit: 'A little', no: 'No' };
function pupSearchHTML(q, D) {
  const t = q.trim().toLowerCase(); if (!t) return '';
  const list = (D.safety.foods || []).filter((f) => f[0].toLowerCase().includes(t) || f[3].split(',').some((k) => k.startsWith(t) || t.includes(k)));
  return list.length ? list.slice(0, 6).map((f) => `<div class="pupres ${f[1]}"><span class="pv">${VERDICT[f[1]]}</span><div><b>${esc(f[0])}</b>${f[2] ? `<small>${esc(f[2])}</small>` : ''}</div></div>`).join('')
    : `<p class="small muted">Not in our guide. When in doubt, don't — and ask the vet.</p>`;
}
function pupShare(r, D) {
  const yes = new Map(), no = new Map();
  r.groups.forEach((g) => g.items.forEach((it) => { const f = pupVerdict(it.pantry ? it.pantry.name : it.name, D); if (!f) return; (f[1] === 'no' ? no : yes).set(f[0], f); }));
  return { yes: [...yes.values()], no: [...no.values()] };
}
function pupShareHTML(r, D) {
  const p = pupShare(r, D); if (!p.yes.length) return '<p class="small muted">Nothing in this one is a good pup snack — stick to her treats tonight.</p>';
  return `<ul class="pupshare">${p.yes.map((f) => `<li><span class="pv ${f[1]}">${VERDICT[f[1]]}</span>${esc(f[0])}<small>${esc(f[2])}</small></li>`).join('')}</ul>
    <p class="small muted">Set her bit aside <b>before</b> any seasoning, butter or sauce goes on${p.no.length ? ` — and keep ${esc(p.no.map((f) => f[0].split(/,| &/)[0].toLowerCase()).slice(0, 3).join(', '))} away from her` : ''}. Still part of her 10% treat budget.</p>`;
}

// ---------------------------------------------------------------- #83 Acura's photo wall (dated treat photos)
function addAcuraPhoto(file, after) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => {
    // 640px (smaller than recipe photos): the wall shows small tiles and 30 photos must fit in phone storage
    const k = Math.min(1, 640 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const ps = AC().photos; if (Object.keys(ps).length >= 30) { toast('30 photos max on the wall — remove one first'); return; }
    const id = uid(); ps[id] = { id, data: c.toDataURL('image/jpeg', 0.72), date: todayISO(), at: now() }; save(); checkMilestones(); after(); toast('On the wall — good pup ♥');
  }; im.onerror = () => toast("Couldn't read that photo"); im.src = rd.result; };
  rd.readAsDataURL(file);
}
function acuraWallHTML() {
  const ps = Object.values(AC().photos).sort((a, b) => (a.date < b.date ? 1 : -1) || b.at - a.at);
  return `<div class="photos acwall">${ps.map((p) => `<button class="ph" data-acph="${p.id}"><img src="${p.data}" alt="Acura on ${esc(p.date)}"><span>${esc(shortDate(p.date))}</span></button>`).join('')}
    <label class="ph add">${svg('camera')}<span>Add photo</span><input type="file" id="acPhIn" accept="image/*" hidden></label></div>`;
}
function bindAcuraWall(root) {
  const redraw = () => { const w = $('#acWall'); if (!w) return; w.innerHTML = acuraWallHTML(); markLoaded(w); bindAcuraWall(w); };
  $('#acPhIn', root).onchange = (e) => addAcuraPhoto(e.target.files[0], redraw);
  $$('[data-acph]', root).forEach((b) => (b.onclick = () => {
    const p = AC().photos[b.dataset.acph];
    openSheet(`<div class="acphoto"><img src="${p.data}" alt=""></div><p class="sub" style="text-align:center">${esc(longDate(p.date))}</p>
      <div class="foot"><button class="btn danger" id="acDel">Remove</button><button class="btn primary" data-close>Close</button></div>`, (s) => {
      $('#acDel', s).onclick = () => { closeSheet(); withUndo('Photo removed', () => { delete AC().photos[p.id]; }, redraw); };
    });
  }));
}

// ---------------------------------------------------------------- #85 fridge-clear Friday (Fridays on Home, any time in Ideas)
const isFriday = () => new Date().getDay() === 5;
function fridgeClear(recipes) {
  const u = useItUp(recipes); const lefts = Object.values(state.leftovers).filter((l) => l.portions > 0);
  return { u, lefts, any: u.items.length > 0 || lefts.length > 0 };
}

// ---------------------------------------------------------------- #87 in season in Ontario (what No Frills has local and cheaper)
const SEASON = [ // month 0..11 → local produce (Foodland Ontario availability, storage crops in winter); no mushrooms, few peppers
  ['apples', 'potatoes', 'carrots', 'onions', 'cabbage', 'squash', 'sweet potatoes', 'parsnips', 'greenhouse cucumbers'],
  ['apples', 'potatoes', 'carrots', 'onions', 'cabbage', 'squash', 'sweet potatoes', 'parsnips', 'greenhouse tomatoes'],
  ['apples', 'potatoes', 'carrots', 'onions', 'cabbage', 'parsnips', 'greenhouse lettuce', 'greenhouse tomatoes'],
  ['apples', 'potatoes', 'carrots', 'onions', 'greenhouse lettuce', 'greenhouse cucumbers', 'greenhouse tomatoes'],
  ['asparagus', 'rhubarb', 'spinach', 'lettuce', 'green onions', 'radishes', 'potatoes', 'greenhouse tomatoes'],
  ['strawberries', 'asparagus', 'peas', 'lettuce', 'spinach', 'zucchini', 'green onions', 'rhubarb'],
  ['blueberries', 'cherries', 'green beans', 'peas', 'zucchini', 'cucumbers', 'broccoli', 'carrots', 'new potatoes', 'corn'],
  ['corn', 'tomatoes', 'peaches', 'blueberries', 'green beans', 'zucchini', 'broccoli', 'cauliflower', 'carrots', 'potatoes', 'cucumbers'],
  ['apples', 'pears', 'corn', 'tomatoes', 'squash', 'broccoli', 'cauliflower', 'carrots', 'potatoes', 'green beans'],
  ['apples', 'pears', 'squash', 'pumpkin', 'potatoes', 'sweet potatoes', 'carrots', 'broccoli', 'cauliflower', 'cabbage', 'brussels sprouts'],
  ['apples', 'pears', 'squash', 'potatoes', 'sweet potatoes', 'carrots', 'cabbage', 'brussels sprouts', 'onions', 'parsnips'],
  ['apples', 'squash', 'potatoes', 'carrots', 'cabbage', 'onions', 'parsnips', 'sweet potatoes'],
];
function seasonPicks(recipes) {
  const items = SEASON[new Date().getMonth()];
  const keys = items.filter((x) => x !== 'onions').map((x) => x.replace(/^(greenhouse|new) /, '').replace(/(es|s)$/, ''));
  const picks = recipes.map((r) => ({ r, uses: keys.filter((k) => (r.pantry || []).some((p) => p.cat === 'produce' && p.name.toLowerCase().includes(k))) }))
    .filter((x) => x.uses.length).sort((a, b) => b.uses.length - a.uses.length).slice(0, 4);
  return { items, picks };
}

// ---------------------------------------------------------------- #88 surprise me, with limits (time, budget, mood → one pick)
function surprisePool(recipes, lim) {
  const T = (r, k, v) => ((r.tags || {})[k] || []).includes(v);
  const { pool } = spinPool(); const ok = new Set(pool.map((r) => r.id));
  return recipes.filter((r) => ok.has(r.id) || !pool.length)
    .filter((r) => !lim.time || r.total <= lim.time)
    .filter((r) => !lim.price || r.price === lim.price)
    .filter((r) => !lim.mood || (lim.mood === 'cozy' ? r.category === 'comfort-soups' || T(r, 'occasion', 'comfort-night') : lim.mood === 'fancy' ? T(r, 'occasion', 'date-night') || r.price === '$$$' : lim.mood === 'takeout' ? r.category === 'takeout-at-home' || T(r, 'occasion', 'takeout-night') : T(r, 'occasion', 'weeknight') || r.total <= 30));
}

// ---------------------------------------------------------------- router: tabs, direction-aware transitions, per-tab scroll memory (#5, #15)
const TAB_ROOTS = { '#/': 'recipes', '#/pantry': 'pantry', '#/grocery': 'grocery', '#/budget': 'budget', '#/us': 'us', '#/acura': 'acura', '#/christmas': 'christmas', '#/holiday': 'holiday', '#/summer': 'summer' };
function tabOf(h) {
  if (/^#\/(pantry|freezer)/.test(h)) return 'pantry';
  if (h.startsWith('#/grocery')) return 'grocery';
  if (h.startsWith('#/budget')) return 'budget';
  if (/^#\/(us|story|year|places|menu|keepsake|calendar|passport)/.test(h)) return 'us';
  if (h.startsWith('#/acura') || h === '#/book/c/acura' || h.startsWith('#/book/t/')) return 'acura';
  if (h === '#/christmas' || h === '#/c/christmas' || h.startsWith('#/r/christmas-')) return xmasOn() ? 'christmas' : 'recipes'; // update 12.7
  if (h === '#/holiday') return holidayTabKey() ? 'holiday' : 'recipes'; // update 14.0
  if (h === '#/summer') return summerOn() ? 'summer' : 'recipes'; // 2.0 #94
  if (h.startsWith('#/r/' + HOLIDAY_CAT + '-')) { const r = summary(h.slice(4)); return r && holidayTabKey() && holidayOf(r) === holidayTabKey() ? 'holiday' : 'recipes'; }
  if (h.startsWith('#/settings')) return '';
  return 'recipes';
}
const scrollMem = {}; const navStack = []; let routing = 0;
// ================================================================ update 9 (Nov 2026) — recipe levels, page turns, small keepsakes
// ---------------------------------------------------------------- #89 Basic / Classic / Fancy, #95 cost by level
// Classic is the recipe exactly as written. Basic and Fancy live in each recipe file under `levels` and only list what
// changes (drop / swap / add items, step notes, extra steps, cost lines). applyLevel() returns a copy; every item keeps
// its original 'group-item' ref (added items get refs after the last group), so ticks, step chips, pantry links and the
// grocery list all keep working on any level and saved ticks never move.
const RLEVELS = [['basic', 'Basic'], ['classic', 'Classic'], ['fancy', 'Fancy']]; // recipe levels (LEVELS is pantry stock)
const LEVEL_NAME = Object.fromEntries(RLEVELS);
// built-in recipes and Acura's treats have levels; our own recipes and edited copies use their own ingredient list
const hasLevels = (r) => !!(r && r.levels && !r.custom && (!r.edited || r.refs)); // edits from update 9.3 on keep refs, so levels still apply
function itemAt(r, ref) {
  const key = String(ref).split('=')[0];
  if (r.byRef) return r.byRef[key] || null;
  const [gi, ii] = key.split('-').map(Number); return (r.groups[gi] && r.groups[gi].items[ii]) || null;
}
function applyLevel(r, lv) {
  const on = hasLevels(r);
  const sp = on && lv !== 'classic' ? r.levels[lv] || {} : {};
  const drop = new Set(sp.drop || []); const swap = sp.swap || {}; const why = (on && r.why) || {}; const byRef = {};
  const keep = (it, ref, extra) => { const c = { ...it, ...(swap[ref] || {}), ref, why: why[ref] || null, ...extra }; byRef[ref] = c; return c; };
  // an edited item keeps its original ref (it.ref); a level's extras number on from the recipe file's groups
  const nG = r.baseGroups != null ? r.baseGroups : r.groups.length;
  const groups = r.groups.map((g, gi) => ({ ...g, items: g.items.map((it, ii) => { const ref = it.ref || gi + '-' + ii; return drop.has(ref) ? null : keep(it, ref); }).filter(Boolean) })).filter((g) => g.items.length)
    .concat((sp.add || []).map((g, k) => ({ name: g.group, items: g.items.map((it, n) => keep(it, (nG + k) + '-' + n, { added: true })) })));
  const notes = sp.stepNotes || {};
  const steps = r.steps.map((st, i) => { const n = notes[st.sref != null ? st.sref : i]; return n ? { ...st, lvNote: n } : st; }).concat((sp.addSteps || []).map((st) => ({ ...st, added: true })));
  return { ...r, groups, steps, byRef, lvl: on ? lv : null };
}
function levelCost(r, lv) {
  if (r.levelCost) return { lines: [], total: r.levelCost[lv] || r.levelCost.classic, mine: 0 }; // Acura: one price per batch
  const adj = adjustedCost(r);
  const flat = r.custom || (r.edited && (r.costEdited || !r.refs)); // our own total, not live receipt prices
  const base = flat ? r.cost.breakdown.map((l) => [l[0], l[1], l[2], false]) : adj.lines;
  const sp = hasLevels(r) && lv !== 'classic' ? r.levels[lv] : null;
  let total = flat ? r.cost.total : adj.total; const lines = base.slice();
  if (sp) {
    // a dropped line matches a breakdown key or a word in its label; the first match is removed
    (sp.costDrop || []).forEach((term) => { const t = term.toLowerCase(); const k = lines.findIndex(([n, , key]) => key === term || n.toLowerCase().includes(t)); if (k >= 0) { total -= lines[k][1]; lines.splice(k, 1); } });
    (sp.costAdd || []).forEach(([n, v, key]) => { lines.push([n, v, key, false, true]); total += v; });
  }
  return { lines, total: Math.max(0, Math.round(total * 100) / 100), mine: adj.mine };
}
// #94 level memory + #93 Fancy night: a Fancy night recipe (or tonight's plan marked Fancy night) opens on Fancy;
// otherwise the last level used; a level tapped this session wins until the app is closed.
function isFancyNight(id) { const t = tonightPlan(); return !!state.fancyNight[id] || !!(t && t.recipeId === id && t.fancy); }
function levelFor(id, r) {
  if (!hasLevels(r)) return 'classic';
  if (ui.lv && ui.lv[id]) return ui.lv[id];
  return isFancyNight(id) ? 'fancy' : state.levels[id] || (r.levels && r.levels[state.settings.defLevel] ? state.settings.defLevel : 'classic');
}
// named apart from the pantry's setLevel(key, name, cat, level): one function name per job (update 9.2 — the
// update 9 recipe version had the same name, and being declared later it replaced the pantry one, so the pantry's
// Lots / Have / Low / Out buttons did nothing)
function setRecipeLevel(id, k) { (ui.lv || (ui.lv = {}))[id] = k; if (k === 'classic') delete state.levels[id]; else state.levels[id] = k; save(); }
// #30: each level is a card with its price and a few words on what changes
function lvShort(r, k, treat) {
  if (k === 'classic') return 'As written';
  const n = ((r.levels || {})[k] || {}).note || ''; const first = n.split(/[;.]/)[0].trim();
  return first; // wraps in full (never cut short with an ellipsis)
}
function levelBar(r, id, lv, treat) {
  if (!hasLevels(r)) return '';
  const sp = lv === 'classic' ? null : r.levels[lv]; const note = (state.levelNotes[id] || {})[lv];
  return `<div class="lvwrap"><div class="lvbar" role="radiogroup" aria-label="Recipe level">${RLEVELS.map(([k, n]) => { const c = levelCost(r, k).total; return `<button role="radio" aria-checked="${k === lv}" data-lv="${k}" class="${k === lv ? 'on' : ''}"><b>${n}</b><i>${esc(lvShort(r, k, treat))}</i><span>${priceTier(c)} · ~${money(tierDollars(c))}</span></button>`; }).join('')}</div>
    <p class="lvnote">${esc(sp ? sp.note : treat ? 'The treat as written.' : 'The recipe as written.')}</p>
    <div class="lvacts">${treat ? '' : `<button class="linkbtn" id="lvGot">${svg('pantry')}Make it with what I've got</button>`}<button class="linkbtn" id="lvHow">${svg('edit')}How was ${LEVEL_NAME[lv]}?</button></div>
    ${note ? `<p class="lvhow">“${esc(note.text)}”${note.by ? ` <span>— ${esc(note.by)}, ${esc(shortDate(isoOf(new Date(note.at))))}</span>` : ''}</p>` : ''}</div>`;
}
function bindLevels(r0, r, s, id, lv, f, redraw = () => rerenderRecipe(id)) {
  $$('.lvbar [data-lv]').forEach((b) => (b.onclick = () => { if (b.dataset.lv !== lv) { setRecipeLevel(id, b.dataset.lv); redraw(); } }));
  $('#lvGot') && ($('#lvGot').onclick = () => makeWithWhatIveGot(r0, s, id, f, redraw));
  $('#lvHow') && ($('#lvHow').onclick = () => openLevelNote(id, lv, redraw));
  $('#fnChip') && ($('#fnChip').onclick = () => toggleFancyNight(id, redraw));
}
function openLevelNote(id, lv, redraw) {
  const cur = (state.levelNotes[id] || {})[lv];
  openSheet(`<h2>How was ${LEVEL_NAME[lv]}?</h2><p class="sub">A quick note for next time you make this level.</p>
    <textarea id="lnTx" class="notes" placeholder="e.g. Fancy was worth it — do the pickled onions again.">${esc(cur ? cur.text : '')}</textarea>
    <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="lnSave">Save note</button></div>`, (b) => {
    $('#lnSave', b).onclick = () => {
      const v = $('#lnTx', b).value.trim(); const all = state.levelNotes[id] || (state.levelNotes[id] = {});
      if (v) all[lv] = { text: v, by: state.profile.me || null, at: now() }; else { delete all[lv]; if (!Object.keys(all).length) delete state.levelNotes[id]; }
      save(); closeSheet(); redraw(); toast(v ? 'Saved ♥' : 'Note cleared');
    };
  });
}
function toggleFancyNight(id, redraw) {
  const on = !isFancyNight(id); const t = tonightPlan();
  if (on) state.fancyNight[id] = now(); else delete state.fancyNight[id];
  if (t && t.recipeId === id) { if (on) t.fancy = true; else delete t.fancy; }
  if (ui.lv) delete ui.lv[id];
  save(); redraw(); toast(on ? 'Fancy night ✦ — it opens on Fancy, with plating tips' : 'Back to an everyday night');
}
function platingCard(r, lv, fn) {
  const tips = lv === 'fancy' && hasLevels(r) && r.levels.fancy.plating;
  return tips && tips.length ? `<div class="sec card plating"><h3>${fn ? 'FANCY NIGHT · ' : ''}PLATING</h3><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '';
}

// ---------------------------------------------------------------- #91 make it with what I've got
// Picks the highest level the pantry fully covers. Salt, pepper and water are assumed; optional items never count, and a
// missing seasoning with a backup plan (#90) doesn't block a level.
function levelGaps(r, lv) {
  const seen = {}; const out = [];
  applyLevel(r, lv).groups.forEach((g) => g.items.forEach((it) => {
    if (!it.pantry || it.optional || ASSUMED.test(it.pantry.name)) return;
    const k = pantryKey(it.pantry.name); if (seen[k]) return; seen[k] = 1;
    if (!HAVE_LEVELS.includes(levelOf(k)) && !SPICE_BACKUP[it.pantry.name]) out.push(it.pantry.name);
  }));
  return out;
}
function makeWithWhatIveGot(r, s, id, f, redraw) {
  if (!Object.values(state.pantry).some((p) => p.level)) { toast('Mark what you have in the Pantry tab and this picks the level for you'); return; }
  const fit = ['fancy', 'classic', 'basic'].find((k) => !levelGaps(r, k).length);
  if (!fit) { const g = levelGaps(r, 'basic'); toast(`Even Basic needs ${g.slice(0, 3).join(', ')}${g.length > 3 ? ` +${g.length - 3}` : ''}`, 'Add', () => openMissing(applyLevel(r, 'basic'), s, f)); return; }
  setRecipeLevel(id, fit); redraw(); toast(`You've got everything for ${LEVEL_NAME[fit]} ♥`);
}

// ---------------------------------------------------------------- #90 spice backup plan, #92 why-it-matters notes
// Shown under a seasoning when the pantry says it's out (or, once the pantry is tracked, not marked as on hand).
// Dried herbs only, nothing spicy, no mustard.
const SPICE_BACKUP = {
  'Chili powder (mild)': '1 tsp paprika + ¼ tsp cumin + ¼ tsp garlic powder for each tsp',
  'Ground cumin': 'skip it — a little extra chili powder covers it',
  'Paprika': "skip it — it's mostly colour",
  'Garlic powder': '1 small fresh clove, minced, for each ½ tsp',
  'Onion powder': 'skip it, or grate in a spoonful of fresh onion',
  'Dried oregano': 'use Italian seasoning, same amount',
  'Dried thyme': 'use Italian seasoning, same amount',
  'Italian seasoning (dried)': 'half dried oregano, half dried thyme',
  'Bay leaves': 'skip them — add a pinch of dried thyme',
  'Ground ginger': "skip it — it's still good, just less warm",
  'Ground nutmeg': "skip it — you won't miss much",
  'Sesame seeds': "skip them — they're only for the finish",
  'Black pepper': 'skip it and add at the table later',
};
function backupHTML(it) {
  const tip = it.pantry && SPICE_BACKUP[it.pantry.name]; if (!tip) return '';
  const l = levelOf(pantryKey(it.pantry.name)); const tracked = Object.values(state.pantry).some((p) => p.level);
  return l === 'out' || (tracked && !HAVE_LEVELS.includes(l)) ? `<span class="bkup">${svg('swap')}No ${esc(it.pantry.name.toLowerCase())}? ${esc(tip)}.</span>` : '';
}
const whyHTML = (it) => (it.why ? `<button class="whybtn" aria-label="Why ${esc(it.name)} matters" aria-expanded="false">i</button><span class="whyx" hidden>${esc(it.why)}</span>` : '');
function toggleWhy(li) { const b = $('.whybtn', li); const x = $('.whyx', li); if (!b || !x) return; x.hidden = !x.hidden; b.setAttribute('aria-expanded', String(!x.hidden)); b.classList.toggle('on', !x.hidden); }

// ---------------------------------------------------------------- #98 'Cooked ♥' ink stamp
const cookedStamp = (n, word = 'Cooked') => (n ? `<i class="stamp" aria-label="${word} ${n} time${n === 1 ? '' : 's'}"><span>${word} ♥</span><b>${n}×</b></i>` : '');

// ---------------------------------------------------------------- #96 swipe between recipes with a page turn
// Swipe left = next, right = previous, within the same category in numbered order (Acura: treat order). The page follows
// the finger as a subtle 3D turn on its spine (transform only, so WebKit keeps it on the GPU), then the new page settles in.
// Never starts in the left 28px (the iOS swipe-back edge), on a horizontal scroller, a slider, the level switch or a field,
// only once the move is clearly sideways, and never while a sheet, cook mode or a timer alarm is up.
const TURN_EDGE = 28;
const NO_TURN = '.bk-env,.bk-rib,.pick-card,.scratch,input,textarea,select,.chips,.plan,.lvbar,.photos,.hrow,.portion,.bonechips,.favtiles,.rcook,.snackchips,.dishes,table';
let PT = null;
function turnList() {
  const h = location.hash; let m;
  if (h.startsWith('#/book/')) { const list = bookPages(); const i = list.indexOf(h); return i >= 0 ? { list, idx: i, book: true } : null; } // the book: one run, cover to back
  if ((m = h.match(/^#\/r\/(.+)$/))) {
    const s = summary(m[1]); if (!s) return null;
    const list = chapterList(s.category);
    return list.includes(h) ? { list, idx: list.indexOf(h) } : null;
  }
  if ((m = h.match(/^#\/acura\/t\/(.+)$/)) && ACURA) { const list = acOrder(ACURA.treats).map((t) => '#/acura/t/' + t.id); return list.includes(h) ? { list, idx: list.indexOf(h) } : null; }
  return null;
}
// a category's recipes in book order: the in-app swipe stops at the ends of a category; the book (bookPages) runs on
function chapterList(cat) { return visibleRecipes().filter((r) => r.category === cat).sort((a, b) => a.num - b.num).map((r) => '#/r/' + r.id); }
function turnIndicator() { const L = turnList(); if (!L) return ''; if (L.book) return `<span class="nofm">page ${L.idx + 1}</span>`; return L.list.length > 1 ? `<span class="nofm">${L.idx + 1} of ${L.list.length}</span>` : ''; }
const turnable = () => !!turnList() && $('#sheetWrap').hidden && $('#cook').hidden && !ALARM;
const turnTransform = (dir, k) => `perspective(1600px) rotateY(${(dir > 0 ? -1 : 1) * k * 88}deg)`;
function turnBegin(dir) {
  const v = $('#view');
  v.style.overflowY = 'hidden'; v.style.transition = 'none'; v.style.willChange = 'transform';
  v.style.transformOrigin = dir > 0 ? 'left center' : 'right center';
  // update 10: the page darkens toward its lifting edge as it turns (a shade layer that only changes opacity)
  let c = $('#view > .curl'); if (!c) { c = document.createElement('i'); c.className = 'curl'; v.appendChild(c); }
  c.classList.toggle('back', dir < 0); c.style.top = v.scrollTop + 'px'; c.style.height = v.clientHeight + 'px'; c.style.opacity = '0'; c.style.transition = 'none';
  document.body.classList.add('turning');
}
function curlTo(k, ms) { const c = $('#view > .curl'); if (!c) return; c.style.transition = ms ? `opacity ${ms}ms linear` : 'none'; c.style.opacity = String(Math.min(1, k * 1.15)); }
function turnClean() {
  const v = $('#view');
  ['overflowY', 'transition', 'willChange', 'transform', 'transformOrigin'].forEach((p) => { v.style[p] = ''; });
  const c = $('#view > .curl'); if (c) c.remove();
  document.body.classList.remove('turning');
}
function turnOut(dir, k, then) {
  const v = $('#view'); const ms = Math.round(110 + 120 * (1 - Math.min(1, k))); // 230ms from rest; the further the finger went, the less is left
  v.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.75,.95)`;
  requestAnimationFrame(() => { v.style.transform = turnTransform(dir, 1); curlTo(1, ms); });
  setTimeout(then, ms);
}
function turnBack() {
  const v = $('#view'); v.style.transition = 'transform 220ms cubic-bezier(.2,.8,.2,1)'; v.style.transform = turnTransform(1, 0); curlTo(0, 200);
  setTimeout(turnClean, 230);
}
// called by the router once the new page has rendered: the turned page is gone, the new one settles in (150ms)
function turnIn() {
  turnClean(); if (reducedMotion()) return;
  const v = $('#view'); v.classList.remove('vin-fwd', 'vin-back', 'vin-tab', 'vin-turn'); void v.offsetWidth; v.classList.add('vin-turn');
  clearTimeout(animateView.t); animateView.t = setTimeout(() => v.classList.remove('vin-turn'), 140);
}
// turn the current page and open `hash` (a finished swipe); reduced motion just opens it
function turnTo(hash, dir, k) {
  if (reducedMotion()) { turnClean(); ui.flip = dir; location.replace(hash); return; }
  if (!document.body.classList.contains('turning')) turnBegin(dir);
  if (location.hash.startsWith('#/book')) bookSound('turn');
  turnOut(dir, k, () => { ui.flip = dir; location.replace(hash); }); // replace: a turn is a sideways step, not a new level of Back
}
function initPageTurn() {
  const v = $('#view');
  v.addEventListener('touchstart', (e) => {
    PT = null;
    if (e.touches.length !== 1 || !turnable()) return;
    const t = e.touches[0];
    if (t.clientX < TURN_EDGE || e.target.closest(NO_TURN)) return;
    PT = { x0: t.clientX, y0: t.clientY, t0: performance.now(), lock: null, dx: 0 };
  }, { passive: true });
  v.addEventListener('touchmove', (e) => {
    if (!PT) return;
    const t = e.touches[0]; const dx = t.clientX - PT.x0; const dy = t.clientY - PT.y0;
    if (!PT.lock) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.4) { PT = null; return; } // a scroll — leave it to the browser
      const L = turnList(); PT.lock = true; PT.dir = dx < 0 ? 1 : -1; PT.to = L && L.list[L.idx + PT.dir];
      if (!reducedMotion()) turnBegin(PT.dir);
    }
    if (e.cancelable) e.preventDefault();
    PT.dx = dx; PT.t1 = performance.now();
    if (reducedMotion()) return;
    const k = Math.max(0, Math.min(1, (-PT.dir * dx) / v.clientWidth));
    const kk = PT.to ? k : Math.min(0.05, k * 0.15); // first/last page: a hint of give
    v.style.transform = turnTransform(PT.dir, kk); curlTo(kk);
  }, { passive: false });
  const end = (cancel) => {
    const p = PT; PT = null; if (!p || !p.lock) return;
    const k = Math.max(0, (-p.dir * p.dx) / v.clientWidth); const vel = (-p.dir * p.dx) / Math.max(1, p.t1 - p.t0);
    if (!cancel && p.to && (k > 0.28 || (k > 0.08 && vel > 0.45))) turnTo(p.to, p.dir, k);
    else if (!cancel && !p.to && p.dir === 1 && location.hash === '#/book/back' && (k > 0.2 || vel > 0.45)) { turnBack(); closeBook(); } // turning past the last page closes the book
    else if (!reducedMotion()) turnBack();
  };
  v.addEventListener('touchend', () => end(false));
  v.addEventListener('touchcancel', () => end(true));
}

// ---------------------------------------------------------------- update 10: our cookbook
// Cover (the welcome design), title page (the splash), About, Contents, then every category in the order of Home's
// tiles — a chapter plate and its recipes — then Acura's chapter and a back page, turned continuously. Recipe and
// treat pages are the app's own pages, shown full-screen as book pages.
function bookCats() { const rs = visibleRecipes(); return INDEX.categories.filter((c) => c.slug !== HOLIDAY_CAT && rs.some((r) => r.category === c.slug)); } // 14.0: holidays aren't a chapter
function bookPages() {
  const p = ['#/book/title', '#/book/dedication', '#/book/about', '#/book/contents'];
  bookCats().forEach((c) => { p.push('#/book/c/' + c.slug); p.push(...chapterList(c.slug).map((h) => '#/book/' + h.slice(2))); });
  if (ACURA) { p.push('#/book/c/acura'); p.push(...acOrder(ACURA.treats).map((t) => '#/book/t/' + t.id)); }
  p.push('#/book/firsts', '#/book/together', '#/book/back'); return p;
}
// update 10.3: each chapter of the book has its own ink accent (divider, page tab, ornaments); Acura's are warm browns
const BOOK_ACC = { christmas: '#9E2B35', breakfast: '#C08A2E', 'spice-blends': '#A0522D', chicken: '#B8892B', 'pasta-italian': '#B0573A', 'beef-turkey': '#9A6236', 'steak-pork': '#8A3A34', seafood: '#5B7C9C', 'takeout-at-home': '#4F8274', 'comfort-soups': '#768A58', acura: '#7A4E2E' };
const bookAcc = (slug, i) => BOOK_ACC[slug] || BOOK_ACC[Object.keys(BOOK_ACC).find((k) => slug && slug.startsWith(k.split('-')[0]))] || ['#B8892B', '#B0573A', '#5B7C9C', '#768A58', '#9A6236', '#4F8274', '#8A3A34'][(i || 0) % 7];
// update 10.3: handwritten margin notes on a recipe page, read from what we've already saved (read-only): times cooked
// and when, our heart rating, who loves it, our love note and our tweaks. Corey writes in navy ink, Faith in plum.
const inkOf = (who) => (who === 'Faith' ? 'plum' : who === 'Corey' ? 'navy' : 'sepia');
function bookMargin(id) {
  const out = []; const done = Object.values(state.cooked || {}).filter((e) => e && e.recipeId === id && e.date).sort((a, b) => (a.date < b.date ? 1 : -1));
  if (done.length) out.push(`<p class="hw sepia">cooked ${done.length}× · last ${esc(shortDate(done[0].date))}</p>`);
  const rt = +state.ratings[id] || 0; const fb = Object.keys((state.favBy || {})[id] || {});
  if (rt || fb.length) out.push(`<p class="hw plum">${rt ? '♥'.repeat(rt) + ' ' : ''}${fb.length ? esc(fb.join(' & ')) + (fb.length > 1 ? ' both love this' : ' loves this') : ''}</p>`);
  const ln = (state.loveNotes || {})[id]; if (ln && ln.text) out.push(`<p class="hw ${inkOf(ln.by)}">“${esc(ln.text)}”${ln.by ? ` — ${esc(ln.by)}` : ''}</p>`);
  const nt = (state.notes || {})[id]; if (nt) out.push(`<p class="hw ${inkOf(((state.noteMeta || {})[id] || {}).by)}">${esc(nt)}</p>`);
  return out.length ? `<aside class="bk-note">${out.join('')}</aside>` : '';
}
// a tally of five strokes per group, like marks on the inside cover
const tally = (n) => '<span class="tally">' + '<i class="t5"></i>'.repeat(Math.floor(n / 5)) + '<i class="t1"></i>'.repeat(n % 5) + '</span>';
// update 10.4: book bookmarks — state.bookBookmarks: page key ('r/chicken-01', 'c/seafood', 'about'…) -> ts (added key; kept
// by page, not number, so they survive pages moving). A fabric ribbon hangs from each page's top edge; tap it to mark.
const bkMarks = () => Object.entries(state.bookBookmarks || {}).sort((a, b) => b[1] - a[1]).map(([k]) => k).filter((k) => bookPages().includes('#/book/' + k));
function bkTitleOf(k) {
  let m; if ((m = k.match(/^r\/(.+)$/))) return (summary(m[1]) || {}).title || 'Recipe';
  if ((m = k.match(/^t\/(.+)$/))) return ((ACURA && ACURA.treats.find((t) => t.id === m[1])) || {}).title || 'Treat';
  if ((m = k.match(/^c\/(.+)$/))) return m[1] === 'acura' ? 'Acura’s Kitchen' : catOf(m[1]).name;
  return { title: 'Title page', dedication: 'Dedication', about: 'About this book', contents: 'Contents', together: 'Cooked together', back: 'The end' }[k] || k;
}
function bindBookRibbon(part) {
  const b = $('#bkRib'); if (!b) return;
  b.onclick = (e) => {
    e.stopPropagation();
    if (b.dataset.pull) { const k = bkMarks()[0]; if (k) go('#/book/' + k); return; }
    const on = !state.bookBookmarks[part]; if (on) state.bookBookmarks[part] = now(); else delete state.bookBookmarks[part];
    save(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Remove bookmark' : 'Bookmark this page');
  };
}
const HEART_SVG = '<svg class="splash-heart" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>';
// ---------------------------------------------------------------- update 12.4: the book's last touches
// Closing: the back cover swings shut over the last page on a spine hinge (left edge), its shadow falls across the page,
// it settles with a small give, then the app comes back. Reduced motion just closes.
function closeBook() {
  if (reducedMotion() || $('.bk-shut')) { go('#/'); return; }
  const w = document.createElement('div'); w.className = 'bk-shut'; w.setAttribute('aria-hidden', 'true');
  w.innerHTML = '<i class="bk-shade"></i><div class="bk-cv"><div class="bk-cvin"><span class="bk-cvh">' + HEART_SVG + '</span></div></div>';
  document.body.appendChild(w); bookSound('close');
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('go')));
  setTimeout(() => w.classList.add('settle'), 820);
  setTimeout(() => { go('#/'); w.classList.add('out'); setTimeout(() => w.remove(), 320); }, 1180);
}
// page sounds: a soft paper rustle (filtered noise) on each turn, and a low book thump on close. Off unless turned on
// with the little speaker in the book's corner (settings.bookSound, an added field).
let bookAC = null;
function bookSound(kind) {
  if (!state.settings.bookSound) return;
  try {
    bookAC = bookAC || new (window.AudioContext || window.webkitAudioContext)(); const ac = bookAC; if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime; const len = kind === 'close' ? 0.32 : 0.26;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * (kind === 'close' ? Math.exp(-x * 9) : Math.sin(Math.PI * x) ** 1.6 * (0.6 + 0.4 * Math.random())); }
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = kind === 'close' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'close' ? 380 : 2600; f.Q.value = kind === 'close' ? 0.7 : 0.6;
    const g = ac.createGain(); g.gain.setValueAtTime(kind === 'close' ? 0.55 : 0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t); src.stop(t + len + 0.02);
  } catch (e) {}
}
// corner controls inside the book: sound and the night-reading lamp, beside the close ×
(() => {
  const mk = (id, label) => { const b = document.createElement('button'); b.id = id; b.className = 'bkctl'; b.setAttribute('aria-label', label); document.body.appendChild(b); return b; };
  const snd = mk('bookSnd', 'Page sounds'); const lamp = mk('bookLamp', 'Reading lamp');
  const glow = document.createElement('div'); glow.id = 'bkLampGlow'; glow.setAttribute('aria-hidden', 'true'); document.body.appendChild(glow);
  const draw = () => {
    snd.innerHTML = svg(state.settings.bookSound ? 'speaker' : 'mute'); snd.setAttribute('aria-pressed', !!state.settings.bookSound);
    lamp.innerHTML = svg('lamp'); lamp.setAttribute('aria-pressed', !!state.settings.bookLamp); lamp.classList.toggle('on', !!state.settings.bookLamp);
    document.body.classList.toggle('bklamp', !!state.settings.bookLamp);
  };
  snd.onclick = () => { state.settings.bookSound = !state.settings.bookSound; save(); draw(); if (state.settings.bookSound) bookSound('turn'); toast(state.settings.bookSound ? 'Page sounds on' : 'Page sounds off'); };
  lamp.onclick = () => { state.settings.bookLamp = !state.settings.bookLamp; save(); draw(); };
  window.bookCtlDraw = draw; setTimeout(draw, 0);
})();
// "Our firsts": the first time for things, read from what we've already saved
function ourFirsts(treats) {
  const ds = Object.values(state.cooked || {}).filter((e) => e && e.date && e.recipeId !== 'receipt').sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0)));
  const title = (e) => (summary(e.recipeId) || {}).title || e.title || 'Dinner';
  const out = []; const f = (pred) => ds.find(pred);
  const a = f((e) => summary(e.recipeId)); if (a) out.push(['Our first dinner in this book', title(a), a.date, 'navy']);
  const c = f((e) => summary(e.recipeId) && (e.by === 'Corey')); if (c) out.push(['Corey cooked first', title(c), c.date, 'navy']);
  const fa = f((e) => summary(e.recipeId) && (e.by === 'Faith')); if (fa) out.push(['Faith cooked first', title(fa), fa.date, 'plum']);
  const b = f((e) => summary(e.recipeId) && e.by === 'Both'); if (b) out.push(['First one we made together', title(b), b.date, 'plum']);
  const fancy = Object.entries(state.levelNotes || {}).flatMap(([id, l]) => (l.fancy && l.fancy.at ? [[id, l.fancy.at]] : [])).sort((x, y) => x[1] - y[1])[0];
  if (fancy && summary(fancy[0])) out.push(['First Fancy night', summary(fancy[0]).title, isoOf(new Date(fancy[1])), 'sepia']);
  const ph = Object.entries(state.photos || {}).flatMap(([id, ps]) => (ps || []).map((p) => [id, p.date])).filter((x) => x[1]).sort((x, y) => (x[1] < y[1] ? -1 : 1))[0];
  if (ph && summary(ph[0])) out.push(['First photo in the book', summary(ph[0]).title, ph[1], 'sepia']);
  const ln = Object.entries(state.loveNotes || {}).filter(([, n]) => n && n.date).sort((x, y) => (x[1].date < y[1].date ? -1 : 1))[0];
  if (ln && summary(ln[0])) out.push([`First love note${ln[1].by ? ' — from ' + ln[1].by : ''}`, summary(ln[0]).title, ln[1].date, inkOf(ln[1].by)]);
  const tr = ds.find((e) => treats.some((t) => t.id === e.recipeId)); if (tr) out.push(['Acura’s first homemade treat', (treats.find((t) => t.id === tr.recipeId) || {}).title || 'A treat', tr.date, 'sepia']);
  return out;
}
// tiny pen doodles for a chapter's margin, drawn in its accent ink (decoration only)
const DOODLE = {
  chicken: '<path d="M6 30c6-2 9-8 9-14M15 16c3-1 6-4 6-8M15 16c-3-1-5-4-5-7M21 8c2 0 3 1 3 3"/><circle cx="23" cy="26" r="3"/>',
  'pasta-italian': '<path d="M4 26c4-6 8 6 12 0s8 6 12 0M4 18c4-6 8 6 12 0s8 6 12 0"/><path d="M30 6v22"/>',
  'beef-turkey': '<path d="M5 22h26M7 22c0-8 6-12 11-12s11 4 11 12M18 10V6M14 7l4-1 4 1"/>',
  'steak-pork': '<path d="M8 9c8-4 18 0 18 9s-8 11-15 9-9-12-3-18z"/><path d="M14 16c2 1 4 1 6 0"/>',
  seafood: '<path d="M5 18c6-8 16-8 22 0-6 8-16 8-22 0zM27 18l5-5v10z"/><circle cx="11" cy="16" r="1"/>',
  'takeout-at-home': '<path d="M8 12h20l-3 18H11zM12 12l2-6h8l2 6M5 6l12 10M9 4l10 11"/>',
  'comfort-soups': '<path d="M5 18h26c0 7-6 11-13 11S5 25 5 18zM12 13c-2-2 2-4 0-7M18 13c-2-2 2-4 0-7M24 13c-2-2 2-4 0-7"/>',
  breakfast: '<circle cx="18" cy="18" r="11"/><circle cx="16" cy="17" r="4"/><path d="M27 10l5-4"/>',
  'spice-blends': '<path d="M12 10h12v20H12zM11 6h14v4H11zM15 18h6"/>',
  christmas: '<path d="M18 20c-4-6-12-6-13-1 4 0 6 2 6 6 4-1 6-3 7-5zM18 20c4-6 12-6 13-1-4 0-6 2-6 6-4-1-6-3-7-5z"/><circle cx="16" cy="23" r="1.8"/><circle cx="20" cy="23" r="1.8"/><circle cx="18" cy="26" r="1.8"/>',
};
const doodle = (slug) => DOODLE[slug] ? `<svg class="bk-doodle" viewBox="0 0 36 36" aria-hidden="true">${DOODLE[slug]}</svg>` : '';
// the love-note envelope tucked inside the back cover: tap to open it, tap the card for the next note
function envelopeHTML() {
  const notes = Object.entries(state.loveNotes || {}).filter(([, n]) => n && n.text).sort((a, b) => ((a[1].date || '') < (b[1].date || '') ? 1 : -1));
  const card = notes.length ? notes.map(([id, n], i) => `<div class="env-note${i ? '' : ' on'}" data-i="${i}"><p class="hw ${inkOf(n.by)}">“${esc(n.text)}”</p><p class="hw sepia env-by">${n.by ? '— ' + esc(n.by) + ', ' : ''}${esc((summary(id) || {}).title || '')}</p></div>`).join('')
    : '<div class="env-note on"><p class="hw sepia">Leave a love note on any recipe and it gets tucked in here.</p></div>';
  return `<button class="bk-env" id="bkEnv" aria-label="Open the love-note envelope" aria-expanded="false"><span class="env-back"></span><span class="env-card">${card}${notes.length > 1 ? `<span class="env-n hw sepia">1 / ${notes.length}</span>` : ''}</span><span class="env-front"></span><span class="env-flap"></span><span class="env-seal">${HEART_SVG}</span></button>`;
}
function bindEnvelope() {
  const e = $('#bkEnv'); if (!e) return; let i = 0;
  e.onclick = () => {
    if (!e.classList.contains('open')) { e.classList.add('open'); e.setAttribute('aria-expanded', 'true'); bookSound('turn'); return; }
    const ns = $$('.env-note', e); if (ns.length < 2) { e.classList.remove('open'); e.setAttribute('aria-expanded', 'false'); return; }
    ns[i].classList.remove('on'); i = (i + 1) % ns.length; ns[i].classList.add('on'); const c = $('.env-n', e); if (c) c.textContent = `${i + 1} / ${ns.length}`;
  };
}

async function viewBook(part = 'title') {
  if (part === 'cover') { history.replaceState(null, '', '#/book/title'); part = 'title'; } // update 10.5: the title page is the front cover now
  await loadAcura(); if (!location.hash.startsWith('#/book')) return;
  setTop({ title: 'OUR KITCHEN' });
  const cats = bookCats(); const pages = bookPages(); const pg = (h) => pages.indexOf(h) + 1;
  const treats = ACURA ? acOrder(ACURA.treats) : []; const marks = bkMarks();
  let html = ''; let m; let ch = null; // ch: [slug, chapter index] of the page, for its accent and tab
  if (part === 'title') html = `<div class="bk-title"><div class="splash-our">OUR</div><div class="splash-kitchen">KITCHEN</div><div class="splash-names">Corey ${HEART_SVG} Faith</div></div>`;
  else if (part === 'dedication') { const a = state.settings.anniversary; const ad = /^\d{4}-\d{2}-\d{2}$/.test(a || '') ? new Date(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
    html = `<div class="bk-ded"><div class="bk-dedcard"><p class="ded-for">for</p><p class="ded-names">Corey &amp; Faith</p>${ORN}<p class="hw sepia">every dinner we've made together, and all the ones still to come</p>${ad ? `<p class="hw plum ded-ann">together since ${esc(ad)}</p>` : ''}</div><span class="bk-flower" aria-hidden="true"></span></div>`; }
  else if (part === 'together') {
    const done = Object.values(state.cooked || {}).filter((e) => e && e.date && (summary(e.recipeId) || treats.some((t) => t.id === e.recipeId))); const by = {}; // real dishes only (not takeout or receipt entries)
    done.forEach((e) => { by[e.recipeId] = by[e.recipeId] || { n: 0, title: e.title }; by[e.recipeId].n++; });
    const top = Object.entries(by).sort((a, b) => b[1].n - a[1].n).slice(0, 5);
    html = `<div class="bk-page"><div class="ch-k">Cooked together</div>${ORN}<div class="bk-index"><p class="hw navy big">${done.length ? `${done.length} dinner${done.length === 1 ? '' : 's'}, ${Object.keys(by).length} different recipe${Object.keys(by).length === 1 ? '' : 's'}` : 'our first dinner goes here'}</p>
      ${top.map(([id, x]) => `<div class="tl-row"><span class="hw sepia">${esc((summary(id) || {}).title || x.title || '')}</span>${tally(x.n)}</div>`).join('')}</div>${ORN}</div>`; }
  else if (part === 'firsts') {
    const fs = ourFirsts(treats);
    html = `<div class="bk-page"><div class="ch-k">Our firsts</div>${ORN}<div class="bk-index bk-firsts">${fs.length ? fs.map(([k, t, d, ink]) => `<div class="fs-row"><span class="fs-k">${esc(k)}</span><span class="hw ${ink}">${esc(t)}</span><span class="hw sepia fs-d">${esc(longDate(d))}</span></div>`).join('') : '<p class="hw sepia big">our firsts get written here, one dinner at a time</p>'}</div>${doodle('comfort-soups')}${ORN}</div>`; }
  else if (part === 'about') html = `<div class="bk-page"><div class="ch-k">About this book</div>${ORN}
    <div class="bk-scrap"><p class="bk-drop">This is our kitchen, written down. Every recipe in here is one we cook for each other: mild, cozy and made for two, with no mushrooms, mustard or olives.</p>
    <p>Each dish can be made Basic, Classic or Fancy, and the pages remember how we liked it. There are ${cats.length} chapters: dinners, Christmas, breakfast and our spice blends${treats.length ? ', and Acura has her own chapter at the back' : ''}.</p>
    <p>Turn the pages with a swipe. Our notes, hearts and how often we've made each dish are pencilled in the margins.</p></div>${ORN}</div>`;
  else if (part === 'contents') html = `<div class="bk-page"><div class="ch-k">Contents</div>${ORN}<div class="bk-index"><ol class="bk-toc">
    ${cats.map((c, i) => `<li><a href="#/book/c/${c.slug}"><span class="n">${roman(i + 1)}</span><b>${esc(c.name)}${marks.some((k) => k === 'c/' + c.slug || (k.startsWith('r/') && (summary(k.slice(2)) || {}).category === c.slug)) ? '<em class="mini-rib" aria-label="bookmarked"></em>' : ''}</b><i></i><span class="p">${pg('#/book/c/' + c.slug)}</span></a></li>`).join('')}
    ${treats.length ? `<li><a href="#/book/c/acura"><span class="n">${roman(cats.length + 1)}</span><b>Acura’s Kitchen${marks.some((k) => k === 'c/acura' || k.startsWith('t/')) ? '<em class="mini-rib" aria-label="bookmarked"></em>' : ''}</b><i></i><span class="p">${pg('#/book/c/acura')}</span></a></li>` : ''}
    <li><a href="#/book/firsts"><span class="n">✦</span><b>Our firsts</b><i></i><span class="p">${pg('#/book/firsts')}</span></a></li>
    <li><a href="#/book/together"><span class="n">♥</span><b>Cooked together</b><i></i><span class="p">${pg('#/book/together')}</span></a></li></ol>
    ${marks.length ? `<div class="bk-marks"><p class="bm-h"><em class="mini-rib"></em>Bookmarked</p>${marks.slice(0, 8).map((k) => `<a href="#/book/${k}"><span class="hw navy">${esc(bkTitleOf(k))}</span><i></i><span class="hw sepia">${pg('#/book/' + k)}</span></a>`).join('')}</div>` : ''}</div></div>`;
  else if ((m = part.match(/^c\/([\w-]+)$/))) {
    const acura = m[1] === 'acura'; const ci = acura ? cats.length + 1 : cats.findIndex((c) => c.slug === m[1]) + 1; ch = [m[1], ci];
    const list = acura ? treats.map((t) => ({ h: '#/book/t/' + t.id, title: t.title })) : chapterList(m[1]).map((h) => ({ h: '#/book/' + h.slice(2), title: (summary(h.slice(4)) || {}).title }));
    const stk = acura ? `<span class="bk-sticker paw-st">${PAW()}</span>` : catOf(m[1]).tile ? `<img class="bk-sticker" src="${catOf(m[1]).tile}" alt="" aria-hidden="true">` : '';
    html = `<div class="chapter bk-ch">${stk}<div class="ch-k">Chapter ${roman(ci || 1)}</div>${ORN}<h1 class="ch-t">${acura ? 'Acura’s Kitchen' : esc(catOf(m[1]).name)}</h1>
      <p class="ch-s">${acura ? 'Treats for our good girl' : catNoun(catOf(m[1]), list.length)}</p>${acura ? `<div class="bk-trail" aria-hidden="true">${PAW().repeat(7)}</div>` : ''}${ORN}
      <ul class="bk-list">${list.map((x) => `<li><a href="${x.h}"><b>${esc(x.title || '')}</b><i></i><span class="p">${pg(x.h)}</span></a></li>`).join('')}</ul>${acura ? '' : doodle(m[1])}</div>`;
  } else if ((m = part.match(/^(r|t)\/([\w-]+)$/))) {
    // a printed recipe page: read-only (the recipe as written, Classic), cooking happens in the app
    const treat = m[1] === 't'; const r = treat ? treats.find((t) => t.id === m[2]) : await getRecipe(m[2]);
    if (!location.hash.startsWith('#/book')) return;
    if (!r) { go('#/book/contents'); return; }
    const s = treat ? null : summary(m[2]); ch = treat ? ['acura', cats.length + 1] : [s.category, cats.findIndex((c) => c.slug === s.category) + 1];
    const n = pg(location.hash); const cap = n % 3 === 0 ? (treat ? 'Acura approved ♥' : 'from our table ♥') : '';
    const label = treat ? 'Acura’s Kitchen' : esc(catOf(s.category).name) + ' · ' + pad2(s.num);
    // update 13.1: the book reads amounts like the recipe page (eggs stay whole, “1 large egg” not “1 large eggs”)
    const line = (it) => { const a = fmtQty(it.qty, it.unit, it.name); return `<li><span class="q">${esc(a)}</span><span>${itemIc(it)}${esc(nameFor(it.name, a))}${it.note ? `<i>, ${esc(it.note)}</i>` : ''}</span></li>`; };
    html = `<article class="bk-rec"><div class="ch-k">${label}</div><h1 class="bk-rt">${esc(r.title)}</h1>${r.subtitle ? `<p class="bk-drop bk-sub">${esc(r.subtitle)}</p>` : ''}
      ${r.image ? `<figure class="bk-plate ${n % 2 ? 'tl' : 'tr'}">${img(r.image, r.imageAlt || r.title)}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>` : ''}
      <p class="bk-meta">${treat ? esc(r.makes || '') : `Serves ${r.servings}`} · Prep ${r.prep} min · Cook ${r.cook} min</p>${bookMargin(m[2])}${ORN}
      <div class="bk-card"><h2 class="bk-h">Ingredients</h2>${r.groups.map((g) => `${g.name ? `<div class="bk-g">${esc(g.name)}</div>` : ''}<ul class="bk-ing">${g.items.map(line).join('')}</ul>`).join('')}</div>
      <hr class="bk-dots"><h2 class="bk-h">Method</h2><ol class="bk-steps">${r.steps.map((st) => `<li><b>${fic(stepKey(st.title, st.text), 'fic st')}${esc(st.title)}.</b> ${esc(st.text)}</li>`).join('')}</ol>
      <div class="bk-stamp">${treat ? PAW() : ''}<span>from our<br>kitchen</span></div>
      <p class="bk-foot">${pages.indexOf(location.hash) + 1}</p></article>`;
  } else if (part === 'back') html = `<div class="bk-back">${ORN}<p class="bk-end">The end — for now.</p><p class="small">More pages get written every time we cook.</p><div class="splash-names">Corey ${HEART_SVG} Faith</div><p class="small muted">London, Ontario</p>${envelopeHTML()}<button class="btn sm" id="bkClose">Close the book</button></div>`;
  else { go('#/book/title'); return; }
  const fixed = ['cover', 'title', 'dedication', 'back'].includes(part); // full-page designs: exactly one screen, never scroll
  const acc = ch ? bookAcc(ch[0], ch[1] - 1) : '';
  const tab = ch ? `<i class="bk-tab" style="top:${84 + ((ch[1] - 1) % 8) * 52}px" aria-hidden="true"></i>` : '';
  const pull = part === 'title'; const on = !!state.bookBookmarks[part];
  const rib = pull ? (marks.length ? `<button class="bk-rib on pull" id="bkRib" data-pull="1" aria-label="Go to bookmark: ${esc(bkTitleOf(marks[0]))}"><span>${pg('#/book/' + marks[0])}</span></button>` : '')
    : `<button class="bk-rib${on ? ' on' : ''}" id="bkRib" aria-pressed="${on}" aria-label="${on ? 'Remove bookmark' : 'Bookmark this page'}"></button>`;
  render(`<div class="bk${fixed ? ' bk-fixed' : ''}"${ch ? ` data-ch="${esc(ch[0])}" style="--acc:${acc}"` : ''}>${tab}${rib}${html}</div>`);
  bindBookRibbon(part);
  $('#view').classList.toggle('bk-cover-on', part === 'cover'); document.body.classList.toggle('bkcover', part === 'cover');
  bookScrollFit();
  $('#bkClose') && ($('#bkClose').onclick = closeBook);
  bindEnvelope(); window.bookCtlDraw && window.bookCtlDraw();
}
// update 10.3: a book page may scroll only when its content is taller than the page; one that fits stays put (no drag,
// no rubber band). Measured after it is drawn (and again when a photo or font settles), so it follows the real content.
function bookScrollFit() {
  const v = $('#view'); const fit = () => { if (!document.body.classList.contains('book')) return; v.classList.toggle('noscroll', v.scrollHeight <= v.clientHeight + 1); };
  fit(); requestAnimationFrame(fit); setTimeout(fit, 400);
}
window.addEventListener('resize', () => { if (document.body.classList.contains('book')) bookScrollFit(); });
// the one control inside the book: a small, quiet close in the corner
(() => { const x = document.createElement('button'); x.id = 'bookX'; x.setAttribute('aria-label', 'Close the book'); x.innerHTML = svg('close'); x.onclick = () => go('#/'); document.body.appendChild(x); })();

// ---------------------------------------------------------------- #97 gold bookmark ribbon
// The last recipe or treat page and how far down it was scrolled; the ribbon on Home reopens it right there.
const BOOKMARKABLE = /^#\/(r|acura\/t)\/[^/]+$/;
function saveBookmark(h, y) { if (BOOKMARKABLE.test(h || '')) { const v = $('#view'); const max = v ? v.scrollHeight - v.clientHeight : 0; state.bookmark = { h, y: Math.round(y || 0), at: now(), ...(max > 0 ? { p: Math.min(1, Math.round((y / max) * 100) / 100) } : {}) }; save(); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveBookmark(location.hash, vY()); });
function bookmarkTitle(h) {
  const r = h.match(/^#\/r\/(.+)$/); if (r) return (summary(r[1]) || {}).title || null;
  const t = h.match(/^#\/acura\/t\/(.+)$/); const tr = t && ACURA && ACURA.treats.find((x) => x.id === t[1]); return tr ? tr.title + ' (Acura)' : null;
}
// update 14.3: the Kitchen Table, the top of Home seen from above. The last recipe we had open lies open on the table
// (it reopens at the same level and scroll spot, using the ribbon's bookmark), with our favourites fanned beside it.
function kitchenTable(recipes, favs) {
  const b = state.bookmark; const bm = b && /^#\/r\//.test(b.h) ? b.h.slice(4) : null;
  const last = recipes.find((r) => r.id === bm) || recipes.find((r) => r.id === state.recent[0]);
  const fan = favs.slice(0, 3);
  if (!last && !fan.length) return '';
  const lvl = last ? ((ui.lv && ui.lv[last.id]) || state.levels[last.id] || 'classic') : null;
  const where = last && bm === last.id && b.y > 40 ? (b.p ? `${Math.max(5, Math.round(b.p * 100))}% read · right where you left off` : 'Right where you left off') : 'Pick up where you left off'; // 2.0 #2: how far down we'd read
  const open = last ? `<a class="kt-open" id="ktOpen" href="#/r/${last.id}" data-id="${last.id}"><div class="kt-im">${last.image ? img(thumb(last.image), '') : placeholderArt(last)}</div>
      <div class="kt-card"><small>Open on the table</small><b>${esc(last.title)}</b><span>${(RLEVELS.find((x) => x[0] === lvl) || RLEVELS[1])[1]} · ${esc(where)}</span></div></a>`
    : `<div class="kt-open kt-empty"><div class="kt-card"><small>Open on the table</small><span>Open any recipe and it'll wait here for you.</span></div></div>`;
  const stack = fan.length ? `<div class="kt-fan n${fan.length}">${fan.map((r, i) => `<a class="kt-f f${i + 1}" href="#/r/${r.id}" aria-label="${esc(r.title)}">${r.image ? img(thumb(r.image), '') : placeholderArt(r)}</a>`).join('')}<a class="kt-lbl" href="#favSec">Favourites${favs.length > 3 ? ` · ${favs.length}` : ''}</a></div>`
    : `<div class="kt-fan kt-none"><span class="kt-lbl">Tap ♡ on a recipe to add it here</span></div>`;
  return `<div class="sec ktable"><div class="kt">${open}${stack}</div></div>`;
}
function bindKitchenTable() {
  const a = $('#ktOpen'); if (a) a.onclick = () => { const b = state.bookmark; if (b && b.h === '#/r/' + a.dataset.id) { try { sessionStorage.setItem('ok-scroll', JSON.stringify({ h: b.h, y: b.y })); } catch (e) {} } };
  const l = $('.kt-lbl[href="#favSec"]'); if (l) l.onclick = (e) => { e.preventDefault(); const f = $('#favSec'); if (f) f.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); };
}
function ribbonHTML() {
  const b = state.bookmark; const title = b && bookmarkTitle(b.h);
  return title ? `<a class="ribbon" id="ribbon" href="${esc(b.h)}"><i class="rb" aria-hidden="true"></i><span><small>Your page</small><b>${esc(title)}</b></span></a>` : '';
}
function bindRibbon() { const a = $('#ribbon'); if (a) a.onclick = () => { try { sessionStorage.setItem('ok-scroll', JSON.stringify({ h: state.bookmark.h, y: state.bookmark.y })); } catch (e) {} }; }


// ---------------------------------------------------------------- #101 'our dish' (with an optional yearly reminder)
function openOurDish(id) {
  const d = state.ourDish && state.ourDish.id === id ? state.ourDish : null; const s = summary(id);
  openSheet(`<h2>Our dish</h2><p class="sub">${esc(s ? s.title : '')} — the one meal that's ours. It gets a little heart, and with a date, a reminder here each year.</p>
    <div class="field"><label>Ours since <span class="muted small">(optional)</span></label><input type="date" id="odDate" value="${esc(d ? d.date || '' : '')}"></div>
    <label class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Remind us</b><span>A small note on Home the week of the date</span></span><span class="switch"><input type="checkbox" id="odRem" ${!d || d.remind ? 'checked' : ''}><i></i></span></label>
    <div class="foot"><button class="btn" data-close>Cancel</button>${d ? '<button class="btn" id="odClear">Not our dish</button>' : ''}<button class="btn gold" id="odSave">${d ? 'Save' : 'Make it ours ♥'}</button></div>`, (b) => {
    const prev = state.ourDish;
    const undo = () => { state.ourDish = prev; save(); router(); };
    $('#odSave', b).onclick = () => { state.ourDish = { id, date: $('#odDate', b).value || '', remind: $('#odRem', b).checked, at: now(), seen: (d && d.seen) || {} }; save(); closeSheet(); router(); toast('Our dish ♥', prev && prev.id !== id ? 'Undo' : null, undo); };
    $('#odClear', b) && ($('#odClear', b).onclick = () => { state.ourDish = null; save(); closeSheet(); router(); toast('Cleared', 'Undo', undo); });
  });
}
function ourDishDue() {
  const od = state.ourDish; const s = od && od.date && od.remind && summary(od.id); if (!s) return null;
  const [, m, d] = od.date.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0);
  let next = new Date(t.getFullYear(), m - 1, d); if (next < t) next = new Date(t.getFullYear() + 1, m - 1, d);
  const days = Math.round((next - t) / 864e5); const key = String(next.getFullYear());
  return days <= 6 && !(od.seen || {})[key] ? { s, days, key, yrs: next.getFullYear() - Number(od.date.slice(0, 4)) } : null;
}
function ourDishCard() {
  const x = ourDishDue(); if (!x) return '';
  return `<div class="odcard"><div class="fk">${svg('heart')}${x.days === 0 ? 'TODAY' : x.days === 1 ? 'TOMORROW' : `IN ${x.days} DAYS`} · OUR DISH${x.yrs > 0 ? ` · ${x.yrs} YEAR${x.yrs === 1 ? '' : 'S'}` : ''}<button class="x" id="odX" aria-label="Dismiss">×</button></div>
    <p>Make <b>${esc(x.s.title)}</b> ${x.days === 0 ? 'tonight' : 'that night'}?</p><div class="btnrow" style="margin-top:10px"><a class="btn sm ghost" href="#/r/${x.s.id}">Open recipe</a><button class="btn sm gold" id="odPlan">Plan it ♥</button></div></div>`;
}
function bindOurDishCard(redraw) {
  const x = ourDishDue(); if (!x) return;
  $('#odX') && ($('#odX').onclick = () => { const od = state.ourDish; od.seen = { ...(od.seen || {}), [x.key]: now() }; save(); redraw(); });
  $('#odPlan') && ($('#odPlan').onclick = () => { if (x.days === 0) setTonight(x.s.id); else { state.plan[isoPlus(x.days)] = { recipeId: x.s.id, by: state.profile.me || null, at: now() }; save(); toast(`Planned for ${dayWord(isoPlus(x.days))} ♥`); } const od = state.ourDish; od.seen = { ...(od.seen || {}), [x.key]: now() }; save(); redraw(); });
}

// ---------------------------------------------------------------- update 9.1 #107 first-time scratch card
// Shown only until the recipe (or treat) is cooked once. A matte gold foil canvas over a real fun fact (recipe JSON
// `funFact`); scratching with a finger clears it, and past about half cleared the rest fades away and is remembered
// in state.scratched. The fact is plain text underneath, so screen readers get it without scratching.
const SCRATCH_DONE = 0.5;
function scratchCard(key, fact, treat) {
  if (!fact) return '';
  const done = !!state.scratched[key];
  return `<div class="card scratch" data-sk="${esc(key)}"><div class="sc-k">${treat ? 'Her first batch' : 'First time cooking this'}</div>
    <div class="sc-box"><p class="sc-fact">${esc(fact)}</p>${done ? '' : '<canvas class="sc-cv" aria-hidden="true"></canvas>'}</div></div>`;
}
function bindScratch() {
  const cv = $('.scratch .sc-cv'); if (!cv || cv.scInit) return; // a patched redraw keeps the canvas: set it up once
  cv.scInit = true;
  const key = cv.closest('.scratch').dataset.sk; const box = cv.parentNode;
  const w = box.clientWidth; const h = box.clientHeight; const dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const x = cv.getContext('2d'); x.scale(dpr, dpr);
  let last = null; let touched = false;
  // flat gold with a fine hatch and a quiet label: matte foil, no gloss
  const paint = () => {
    x.globalCompositeOperation = 'source-over'; x.fillStyle = '#C9A24A'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(246,240,228,.16)'; x.lineWidth = 1;
    for (let i = -h; i < w; i += 7) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + h, 0); x.stroke(); }
    x.fillStyle = '#222A5C'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `700 12px ${roleFont('--fd')}`; x.fillText('SCRATCH WITH YOUR FINGER', w / 2, h / 2 - 9);
    x.font = `italic 15px ${roleFont('--fa')}`; x.fillText('for a little fun fact', w / 2, h / 2 + 10);
    x.globalCompositeOperation = 'destination-out'; x.strokeStyle = '#000'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 30; // opaque ink clears fully
  };
  paint();
  // the label uses the app fonts; on a cold start they may land a moment later, so repaint once (if still untouched)
  if (document.fonts && !document.fonts.check(`700 12px ${roleFont('--fd')}`)) document.fonts.load(`700 12px ${roleFont('--fd')}`).then(() => { if (!touched && cv.isConnected) paint(); }, () => {});
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const line = (a, b) => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + 0.01, b[1]); x.stroke(); };
  // share of the foil already cleared, sampled on a coarse grid (cheap enough to run on every lift)
  const cleared = () => {
    const d = x.getImageData(0, 0, cv.width, cv.height).data; const step = Math.max(4, Math.round(8 * dpr)); let n = 0; let c = 0;
    for (let yy = 0; yy < cv.height; yy += step) for (let xx = 0; xx < cv.width; xx += step) { n++; if (d[(yy * cv.width + xx) * 4 + 3] < 40) c++; }
    return c / n;
  };
  const reveal = () => {
    state.scratched[key] = now(); save();
    if (reducedMotion()) { cv.remove(); return; }
    cv.style.transition = 'opacity .45s ease'; cv.style.opacity = '0'; setTimeout(() => cv.remove(), 480);
  };
  cv.addEventListener('pointerdown', (e) => { touched = true; cv.setPointerCapture(e.pointerId); last = at(e); line(last, last); });
  cv.addEventListener('pointermove', (e) => { if (!last) return; const p = at(e); line(last, p); last = p; });
  const lift = () => { if (!last) return; last = null; if (cleared() >= SCRATCH_DONE) reveal(); };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
}

// ---------------------------------------------------------------- #100 Acura's paw of approval (loved treats first)
const acOrder = (treats) => treats.map((t, i) => [t, i]).sort((a, b) => (AC().paws[b[0].id] ? 1 : 0) - (AC().paws[a[0].id] ? 1 : 0) || a[1] - b[1]).map(([t]) => t);
initPageTurn();

async function router() {
  const h = location.hash || '#/';
  const turn = ++routing;
  if (lastRoute != null) { scrollMem[lastRoute] = vY(); if (lastRoute !== h) saveBookmark(lastRoute, vY()); }
  const flip = ui.flip; ui.flip = 0; // update 9: arriving by a page turn (swipe)
  if (!flip && document.body.classList.contains('turning')) turnClean();
  closeSheet();
  // update 10: the book (entered only from Home's book icon) stays open across its own pages and the recipe and treat
  // pages it turns to; any other screen closes it
  if (lastRoute == null && h.startsWith('#/book')) { location.replace('#/'); return; } // the app never opens inside the book
  ui.book = h.startsWith('#/book');
  document.body.classList.toggle('book', ui.book);
  if (!ui.book) { $('#view').classList.remove('noscroll', 'bk-cover-on'); document.body.classList.remove('bkcover'); }
  const tabNew = tabOf(h); const tabOld = lastRoute == null ? null : tabOf(lastRoute);
  let dir = 'fwd';
  if (lastRoute == null || lastRoute === h) dir = 'none';
  else if (flip) dir = 'turn';
  else if (TAB_ROOTS[h] !== undefined && tabNew !== tabOld) { dir = 'tab'; navStack.length = 0; }
  else if (navStack.length && navStack[navStack.length - 1] === h) { navStack.pop(); dir = 'back'; }
  else { navStack.push(lastRoute); if (navStack.length > 40) navStack.shift(); }
  for (const [rx, fn] of routes) {
    const m = h.match(rx);
    if (!m) continue;
    $$('#tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tabNew));
    const acuraLook = tabNew === 'acura' && !ui.book; // the book keeps its own printed paper, even on Acura's chapter
    if (document.body.classList.contains('acura') !== acuraLook) { document.body.classList.toggle('acura', acuraLook); applyTheme(); }
    const xmasLook = tabNew === 'christmas' && !ui.book; // update 12.7: the Christmas tab's own palette
    if (document.body.classList.contains('xmas') !== xmasLook) { document.body.classList.toggle('xmas', xmasLook); applyTheme(); }
    setInk(null); if (runObs) { runObs.disconnect(); runObs = null; } // 2.0: ink and running header belong to their own pages
    await fn(...m.slice(1));
    if (turn !== routing) return;
    let y = dir === 'back' || dir === 'tab' || dir === 'none' ? scrollMem[h] || 0 : 0;
    try { const sv = JSON.parse(sessionStorage.getItem('ok-scroll') || 'null'); if (sv && sv.h === h) { y = sv.y; } sessionStorage.removeItem('ok-scroll'); } catch (e) {}
    if (ui.anchor) { const g = $(ui.anchor); const v = $('#view'); if (g && dir !== 'back') y = Math.max(0, g.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 8); ui.anchor = null; } // 2.0: a view can open at one of its sections
    vTo(y);
    markLoaded($('#view'));
    if (dir === 'turn') turnIn(); else if (dir !== 'none') animateView(dir);
    lastRoute = h; trailAdd(h);
    setTimeout(maybeApplyUpdate, 700);
    return;
  }
  go('#/');
}
// update 6: an in-place redraw (tapping a toggle, tick, stepper...) must not replay the screen-enter animation or move the
// scroll position: the old vin-* class stayed on #view, so every redraw slid/faded the whole page in again (the 'shake').
// The router adds the enter animation back after a real navigation (animateView runs after the view renders).
// Scroll anchor: when a tap redraws the screen, the control you tapped stays exactly where your finger was, even if
// something above it appeared or disappeared (a banner, the "add low & out" button, a longer title...).
let tapAnchor = null;
function anchorKey(el) {
  const parts = [];
  for (let e = el, i = 0; e && e.id !== 'view' && i < 4; e = e.parentElement, i++) {
    if (e.id) { parts.unshift('#' + CSS.escape(e.id)); break; }
    const attrs = [...e.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
    if (attrs) parts.unshift(e.tagName.toLowerCase() + attrs);
  }
  return parts.length ? parts.join(' ') : null;
}
document.addEventListener('click', (e) => {
  const v = $('#view'); const el = e.target.closest && e.target.closest('button,label,li,.chip,[data-k],[data-l]');
  if (!el || !v.contains(el)) { tapAnchor = null; return; }
  const key = anchorKey(el); tapAnchor = key ? { key, top: el.getBoundingClientRect().top, at: performance.now() } : null;
}, true);
// page: a key for the page being drawn (e.g. 'r/chicken-01'). Drawing the SAME page again (a level switch, servings,
// units, Fancy night, a paw...) patches the existing DOM instead of replacing it (update 9.3): unchanged elements are
// left exactly as they are, so the photo is never re-created (WebKit decodes a new <img> asynchronously, which showed
// as a blank frame — the "image shake") and nothing above the change moves.
function render(html, page) {
  const v = $('#view'); const y = v.scrollTop; v.classList.remove('vin-fwd', 'vin-back', 'vin-tab', 'vin-turn');
  const same = !!page && v.dataset.page === page; v.dataset.page = page || '';
  if (same) { const t = document.createElement('template'); t.innerHTML = html; patchChildren(v, t.content); } else v.innerHTML = html;
  if (y && v.scrollTop !== y) v.scrollTop = y; markLoaded(v); addCrumbs(location.hash || '#/'); // 2.0 #13
  const a = tapAnchor; tapAnchor = null;
  if (a && performance.now() - a.at < 1500) { const all = v.querySelectorAll(a.key); if (all.length === 1) { const d = all[0].getBoundingClientRect().top - a.top; if (Math.abs(d) > 1) v.scrollTop += d; } }
}
// a minimal DOM patch: children are matched in order (skipping over an inserted or removed sibling), text and
// attributes are updated in place, and only nodes of a different kind are replaced. Live state the markup doesn't
// carry is kept: a loaded image stays loaded (.ld), an opened <details> stays open, a field being typed in keeps its value.
const sig = (n) => (n.nodeType === 1 ? n.nodeName + '#' + n.id + '.' + n.getAttribute('class') : '#' + n.nodeType);
function patchChildren(live, next) {
  let x = live.firstChild; let y = next.firstChild;
  while (y) {
    const ny = y.nextSibling;
    if (!x) { live.appendChild(y); y = ny; continue; }
    if (sig(x) !== sig(y)) {
      if (x.nextSibling && sig(x.nextSibling) === sig(y)) { const nx = x.nextSibling; x.remove(); x = nx; } // a block went away
      else if (ny && sig(ny) === sig(x)) { live.insertBefore(y, x); y = ny; continue; } // a block was added
    }
    const nx = x.nextSibling; patchNode(x, y); x = nx; y = ny;
  }
  while (x) { const nx = x.nextSibling; x.remove(); x = nx; }
}
function patchNode(x, y) {
  if (x.nodeName === 'CANVAS' && y.nodeName === 'CANVAS') return; // a canvas keeps its size and drawing (the scratch foil): resetting width/height wiped it, so a level switch revealed the card
  if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x.nodeType === 1 && x.id !== y.id)) { x.replaceWith(y); return; }
  if (x.nodeType !== 1) { if (x.data !== y.data) x.data = y.data; return; }
  const keepLd = x.nodeName === 'IMG' && x.classList.contains('ld') && x.getAttribute('src') === y.getAttribute('src');
  const keepOpen = x.nodeName === 'DETAILS' && x.open;
  for (const a of [...x.attributes]) if (!y.hasAttribute(a.name) && !(keepOpen && a.name === 'open')) x.removeAttribute(a.name);
  for (const a of [...y.attributes]) if (x.getAttribute(a.name) !== a.value) x.setAttribute(a.name, a.value);
  if (keepLd) x.classList.add('ld');
  if ((x.nodeName === 'INPUT' || x.nodeName === 'TEXTAREA') && x !== document.activeElement && x.value !== y.value) x.value = y.value;
  if (x.nodeName === 'TEXTAREA') return; // its text is its value, handled above
  patchChildren(x, y);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('#tabbar a'); if (!a) return;
  if (a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); const v = $('#view'); try { v.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch (x) { v.scrollTop = 0; } }
});

// ---------------------------------------------------------------- monthly recap, extended (#39)
function monthRecap(key) {
  const es = realDinners().filter((c) => c.date.startsWith(key));
  if (!es.length) return null;
  const spent = Object.values(state.cooked).filter((c) => c.date.startsWith(key)).reduce((a, c) => a + Number(c.amount || 0), 0);
  const by = {}; es.forEach((c) => { by[c.recipeId] = (by[c.recipeId] || 0) + 1; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  const topName = (summary(top[0]) || {}).title || (es.find((c) => c.recipeId === top[0]) || {}).title;
  const earlier = new Set(realDinners().filter((c) => c.date < key).map((c) => c.recipeId));
  const fresh = new Set(es.filter((c) => !earlier.has(c.recipeId) && c.recipeId !== 'other').map((c) => c.recipeId)).size;
  const cnt = (n) => es.filter((c) => c.by === n || c.by === 'Both').length;
  const photos = Object.values(state.photos).flat().filter((p) => p.date.startsWith(key)).length;
  const hs = es.filter((c) => c.hearts && (c.hearts.Corey || c.hearts.Faith)).map((c) => { const v = [c.hearts.Corey, c.hearts.Faith].filter(Boolean); return { c, v: v.reduce((a, x) => a + x, 0) / v.length }; }).sort((a, b) => b.v - a.v)[0];
  const weeks = {}; es.forEach((c) => { const w = weekStart(c.date); weeks[w] = (weeks[w] || 0) + 1; });
  const dish = Object.values(state.dishes).filter((d) => d.date.startsWith(key));
  return { key, n: es.length, spent, topName, topN: top[1], fresh, corey: cnt('Corey'), faith: cnt('Faith'), photos, saved: es.reduce((a, c) => a + Math.max(0, state.settings.takeoutCost - mealCost(c)), 0),
    loved: hs ? { title: hs.c.title, v: hs.v } : null, goodWeeks: Object.values(weeks).filter((n) => n >= 3).length, dishes: { Corey: dish.filter((d) => d.who === 'Corey').length, Faith: dish.filter((d) => d.who === 'Faith').length } };
}
function recapCard(rc, dismiss) {
  return `<div class="recap"><div class="rk">${esc(monthName(rc.key).toUpperCase())} · ${rc.key === monthKey() ? 'SO FAR' : 'RECAP'}${dismiss ? '<button class="x" id="recapX" aria-label="Dismiss">×</button>' : ''}</div>
    <div class="rgrid"><div><b>${rc.n}</b><span>dinners</span></div><div><b>${money(rc.spent)}</b><span>spent</span></div><div><b>${money(rc.saved)}</b><span>saved vs takeout</span></div></div>
    <p>Most made: <b>${esc(rc.topName)}</b>${rc.topN > 1 ? ` ×${rc.topN}` : ''}.${rc.fresh ? ` ${rc.fresh} new recipe${rc.fresh === 1 ? '' : 's'} tried.` : ''}${rc.corey || rc.faith ? ` Corey cooked ${rc.corey}, Faith ${rc.faith}.` : ''}${rc.photos ? ` ${rc.photos} photo${rc.photos === 1 ? '' : 's'}.` : ''}${rc.loved ? ` Highest hearts: <b>${esc(rc.loved.title)}</b> (${r1(rc.loved.v)} ♥).` : ''}${rc.goodWeeks ? ` ${rc.goodWeeks} week${rc.goodWeeks === 1 ? '' : 's'} with 3+ dinners.` : ''}${rc.dishes.Corey + rc.dishes.Faith ? ` Dishes: Corey ${rc.dishes.Corey}, Faith ${rc.dishes.Faith}.` : ''}</p></div>`;
}

// ---------------------------------------------------------------- what's new + past updates (update 3, history in 9.1)
// THE one list of patch notes, newest first. Every update adds ONE entry at the top (strict JSON between the markers:
// tools/build_index.py reads and checks it). The top entry is the version shown at the foot of Settings, its id drives
// the "New in Our Kitchen" card (seenWhatsNew), and the sheet opens on it, with every entry under "Past updates".
const UPDATES = /* UPDATES:BEGIN */ [
{
 "name": "3.0 Organized",
 "version": "3.0",
 "title": "Organized",
 "id": "u240-2026-12",
 "date": "2026-12-07",
 "kind": "major",
 "was": "2.4 Organized (the big rework)",
 "intro": "The biggest rework since the redesign: every screen has a clearer, fresher layout, the spice racks are split in two, and Settings is in sections. Everything we saved is exactly as it was.",
 "notes": [
  [
   "Two spice racks",
   "The Spice Rack on Home is now a place to browse: every blend we mix and every spice we cook with, and the dinners that use each one. It shows no stock. The Pantry has its own Pantry Spice Rack that tracks how full each jar is (lots, have, low, out)."
  ],
  [
   "Spices and sauces, one tap away",
   "All spices and All sauces are now two big tiles on Home, a row of links at the top of the Pantry, in the pull-down drawer, in the Library and in search."
  ],
  [
   "Tap a spice, see its dinners",
   "On the Spice Rack, tap any spice to see every dinner that uses it, or any blend to see what goes in it and how to make it."
  ],
  [
   "Jump straight to it",
   "Long pages open with a row of jump chips: every Settings section, and on a recipe Ingredients, Method, Fix it, Good to know and Our notes."
  ],
  [
   "Search that reads like a contents page",
   "Results open with a card showing how many we found and a tally by chapter. Tap a chapter to jump to it. In book order, results sit under chapter headings."
  ],
  [
   "Chapters at a glance",
   "Each chapter opens with a card: how many we've cooked (a ring), the usual time, the price range, our most-made dish there, and All, Tried and Not yet buttons to narrow the list."
  ],
  [
   "A fuller Library",
   "The Kitchen Library adds a quick look at safe temps, an Our own shelf (cookbook, year in review, wish list, lost & found), a live freezer count and a nudge when something's been frozen over 3 months."
  ],
  [
   "The menu on three shelves",
   "The side menu is grouped into Shelves, Plan & cook and Our book, with Our calendar and Our year added and Settings on its own row."
  ],
  [
   "Settings, in sections",
   "Settings is now framed cards in 11 sections with a jump grid at the top that shows every section at once: Look & feel, Seasonal touches, Sounds, Home & launch, Cooking, Measurements, Shelves & lists, Us & this phone, Budget, Recipes, Backup & more."
  ],
  [
   "New settings",
   "Open the app on Home, Pantry, Grocery or Planner. Show or hide the London weather beside the welcome line. Grocery list order (by aisle, A to Z or newest). Which view the Pantry, Spice Rack, Pantry Spice Rack and Sauce Shelf open in. A low-stock count on the Pantry tab."
  ],
  [
   "A shorter Home",
   "The recipe chapters sit three across on one shelf (same pictures), and each By the mood tile shows a different dinner, so Home is quicker to scroll."
  ],
  [
   "Same look everywhere",
   "Section headings get a gold bookmark, chips are pills, buttons sit raised, sheets are rounded with a grip and a heading rule, and the last button in every sheet is gold."
  ],
  [
   "Friendlier empty pages",
   "Empty pages (grocery, pantry, favourites, freezer, budget, photos, our story) now share one shape: a drawing, a short title, one line, and the next step."
  ],
  [
   "Spice jars you can see",
   "On both spice racks the jars stand tall on the shelf instead of tiny ones floating above it, so you can read how full each one is."
  ],
  [
   "Recipe times as a ribbon",
   "Prep and cook are one ribbon now, sized to how long each takes, with the total at the end. Servings, Start cooking by, Guests and Fancy night sit together on one card."
  ],
  [
   "See how far along you are",
   "Ingredients and Method show a live count of what's ticked, and Method has a thin bar that fills as you go."
  ],
  [
   "Cook mode, tidier",
   "The tools along the bottom of cook mode (night light, a second dish, cook together) are now small pills in one row, so the step text gets more room."
  ],
  [
   "Cook mode, clearer steps",
   "Each step opens with a big step number beside its title, the ingredients for that step sit under a You need label, and the next step is on its own little card."
  ],
  [
   "A friendlier guide",
   "Safe temperatures show as little thermometers, and thawing is a set of numbered cards with the never-on-the-counter warning set apart."
  ],
  [
   "Turkey gravy in three steps",
   "On the Christmas herb-butter turkey, the long gravy step is now three short ones: strain the juices, cook the flour, simmer the gravy. Same words, same amounts."
  ],
  [
   "Add and edit a recipe",
   "Five numbered cards (basics, time and cost, ingredients, steps, tags and tips) with a live line for time and cost per serving. Add also shows how the card will look in the book."
  ],
  [
   "A tidier grocery list",
   "Ticked items leave their aisle and gather in one folded In the cart group at the bottom, newest first, so the aisles only show what’s left. The Add an item box now sits right under the store, at the top."
  ],
  [
   "Grocery, tidier",
   "The trip card shows to grab, in the cart and priced at a glance, with the fine print on one line. Shop together, In the store, Plan the week and Staples are four tiles in one row."
  ],
  [
   "Pantry stock meter",
   "The Pantry and the Pantry Spice Rack open with a bar that shows lots, have, low and out at a glance, and low and out can go straight onto the grocery list."
  ],
  [
   "Pantry stock card",
   "The stock bar and counts sit in one card, each count with a colour key that matches the bar, on both the Pantry and the spice rack."
  ],
  [
   "Freezer, at a glance",
   "The freezer opens with portions, things and the oldest in days, then each tub with an age bar that fills toward 3 months. Anything older moves to its own Use soon group."
  ],
  [
   "The week at a glance",
   "The planner chalkboard shows the date beside each day, how many nights are planned, and where next week starts. An empty day says + plan and opens the week planner."
  ],
  [
   "Planner week summary",
   "Under the chalkboard: how many nights are planned, roughly what the plan costs and how long we'll be at the stove. A Fill tonight list offers three quick dinners that drop straight into the next open night."
  ],
  [
   "Budget, redrawn",
   "The month is now a ring that fills toward our top number, with how much is left beside it. Underneath: six months side by side (tap one to open it), a Where it went bar that splits the month by chapter, and the ledger grouped into weeks with a total for each."
  ],
  [
   "Us, on one card",
   "Us opens on a single card with our two hats, the days together, a ring counting down to the anniversary and our four counts. A jump grid gets you to any part of the page, and the tools are two sections, Plan & remember and Games & jars, with round icon tiles."
  ],
  [
   "Places we love",
   "A head card counts our places and how many we can make at home, every visit gets a date stamp, and the empty page shows how it works with a real match from our book."
  ],
  [
   "Dinner passport",
   "Opens on a passport cover with a dot for every stamp, suggests the next stamp to earn, and every stamp opens a dinner from that place."
  ],
  [
   "Family recipe box",
   "Shows how many cards and how many we've made, the most-loved card, and A–Z tabs that jump to a card. When it's empty it suggests our most-made dinners."
  ],
  [
   "Date-in menu",
   "Under the menu, the evening as a timeline (when to start each course for our usual dinner time) and the menus we've had in past months."
  ],
  [
   "Spice wheel",
   "The chosen spice sits in the middle of the wheel, a colour key explains the rings, and the card shows if it's in the pantry, what it pairs with, and our dinners that use it."
  ],
  [
   "Year in review",
   "Opens on a wrapped-style card, then a month-by-month chart and chips for other years."
  ],
  [
   "Our story",
   "Opens on a chapter card (since when, dinners, together, photos), months show their count, and milestone dinners get a ribbon."
  ],
  [
   "Calendar",
   "The month shows cooked, planned and open nights, weekends are shaded, today is filled in, and the month's dinners are listed under the grid."
  ],
  [
   "Wish list, pinned up",
   "Wishes are pinned request cards that show who asked and when. If a wish is close to something already in the book, the card links straight to it."
  ],
  [
   "Wish list, empty",
   "An empty wish list is a pinned note with ideas that fill the box."
  ],
  [
   "Acura's page, redrawn",
   "A row of counts and jump buttons up top, a treat of the week, and every treat in a two-across photo grid."
  ],
  [
   "Seasonal pages, redrawn",
   "Holiday recipes sit in a two-across photo grid. In December the Christmas tab has a row of advent doors, each holiday tab counts down to its day, and the Holidays page has a strip of the year's holidays to jump between."
  ],
  [
   "Hold-a-tab menus",
   "Holding a tab opens a menu with a live line for that tab (like things to grab), a hint under each shortcut, and a pointer to the tab. The Christmas and holiday tabs have shortcuts too."
  ],
  [
   "One head for every pop-up",
   "Every sheet now opens with the same sticky title bar and a round close button, so it's always clear what you're looking at and how to get out."
  ],
  [
   "Small fixes",
   "The List and Shelves buttons show their little pictures properly, and a Holidays page has a back arrow to Home."
  ]
 ]
},
{
 "name": "2.18 Easier to find",
 "version": "2.18",
 "title": "Easier to find",
 "id": "u240-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.4 Organized (first release)",
 "intro": "Easier to find your way around, and a few drawings put right.",
 "notes": [
  [
   "Search finds pages too",
   "Type “freezer”, “budget”, “spices” or “dark mode” in the Home search and a Go to row jumps straight to that page, above the recipes."
  ],
  [
   "Us, sorted",
   "The Just for us tools are in two groups: Plan & remember (calendar, story, date-in menu, places) and Little games & jars."
  ],
  [
   "Homemade jars stay where we put them",
   "A jar we made goes back on its own Homemade shelf in the fridge, cupboard or freezer, the spot we picked when we jarred it."
  ],
  [
   "Drawings put right",
   "Salmon fillets are fillets on a tray, grated parmesan is a green shaker, and the last couple of eggs are easy to spot in the carton."
  ],
  [
   "All spices, all sauces — always one tap away",
   "All spices and All sauces sit right under the Spice rack & sauces title on Home, at the top of the Pantry, in the pull-down drawer, on the Kitchen Library shelf and in search. If the Home section is hidden in Arrange Home, the two links still show on Home."
  ]
 ]
},
{
 "name": "2.17 The pantry, drawn",
 "version": "2.17",
 "title": "The pantry, drawn",
 "id": "u230-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.3 update",
 "intro": "The pantry, drawn: every ingredient on real shelves, showing how much is left.",
 "notes": [
  [
   "Shelves or a list",
   "Pantry has a Shelves | List switch that remembers your choice. Both are sorted into proper shelves: produce, meat & fish, dairy & eggs, grains, pasta & bread, canned & broth, baking, oils & vinegars, sauces, spices and frozen, with quick-jump chips and how many are in stock."
  ],
  [
   "Every ingredient looks like the real thing",
   "Chicken on a foam tray, a salmon, an egg carton, a milk carton with its fill line, a rice bag, cans, jars and bottles, fruit and veg. Have lots shows more (two cartons, a bigger pile); running low really looks it (the fish shows its bones, a couple of eggs left, a scraped jar, a crumpled bag); out leaves an empty spot."
  ],
  [
   "Smooth changes",
   "Set a level and close the sheet: the shelf art fades to the new look without a jump (straight swap in Calm mode)."
  ],
  [
   "The whole spice rack, and a sauce list",
   "“The whole spice rack” on Home opens every spice and blend on a wooden rack (Everyday basics, Dried herbs, Warm & sweet, Smoky & savoury, Blends), with a Spice rack | List switch. The Sauce Shelf has a Fridge door | List switch too."
  ]
 ]
},
{
 "name": "2.16.1 Faster updates",
 "version": "2.16.1",
 "title": "Faster updates",
 "id": "u221-2026-11",
 "date": "2026-11-30",
 "kind": "fix",
 "was": "2.2.1 update",
 "intro": "Faster updates and a lighter first load.",
 "notes": [
  [
   "Updates download only what changed",
   "The app keeps its pictures, fonts and icons between updates and only fetches the ones that actually changed, instead of re-downloading everything (about 23 MB) each time."
  ],
  [
   "A smoother first open",
   "Saving everything for offline now waits until the page you opened has finished loading, so its pictures come in first."
  ]
 ]
},
{
 "name": "2.16 The published-cookbook look",
 "version": "2.16",
 "title": "The published-cookbook look",
 "id": "u220-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.2 update",
 "intro": "A more grown-up, published-cookbook look across every tab, page and sheet. Same purple, same greeting, same food pictures.",
 "notes": [
  [
   "Pages open like chapters",
   "Every tab and page starts with a centred title page: a small heading between gold rules, a bigger title, the line under it, and a little gold diamond."
  ],
  [
   "Crisper cards and dividers",
   "Cards, tiles and buttons have a fine printed border and an inner rule like a plate in a book, and every section heading ends in a hairline and a gold diamond."
  ],
  [
   "Recipes read like a cookbook",
   "Prep, cook and total time sit in a clean spec table, groups of ingredients get their own rule, and the steps have big gold numbers in the margin (they fill in gold when done)."
  ],
  [
   "Sheets and Settings",
   "Sheets open with a double gold rule and bigger titles, and Settings rows and groups are spaced more evenly. Settings is the same width and still scrolls the same way."
  ]
 ]
},
{
 "name": "2.15 A shorter Home, icons and fonts",
 "version": "2.15",
 "title": "A shorter Home, icons and fonts",
 "id": "u210-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.1 update",
 "intro": "A shorter Home, icons on everything, six font styles and a rougher, more hand-printed feel.",
 "notes": [
  [
   "Spices and sauces in one spot",
   "The wooden spice rack and the fridge-door sauces now sit together on Home, and Categories no longer repeats a Spice Blends tile (it comes back if you hide the rack in Arrange Home)."
  ],
  [
   "A shorter Home",
   "Sections are in a more natural order (today, then browsing, the pantry, what we've cooked, then the reference shelf), and Recently cooked and Recently viewed share one Lately section. Arrange Home still works; once you arrange it, your order is kept."
  ],
  [
   "Rougher category tiles",
   "The category tiles are a little smaller, with a scratchy printed frame and worn edges. The food pictures are the same."
  ],
  [
   "Icons on everything",
   "Every ingredient, step, grocery item, pantry jar and aisle has its own drawn icon (eggs, a milk carton, a garlic bulb, a whisk, the air fryer…). Amounts show the right measure too: a tablespoon, ½ tsp, a ⅓ cup, a jug for millilitres, a scale for grams."
  ],
  [
   "Six font styles",
   "Settings › Look & feel › Font style: Supper Club, Diner, Farmhouse, Gallery, Recipe Box and Deco, plus our Classic. Each one changes every word in the app, works offline and works with Bigger text."
  ],
  [
   "Change your mind on the pantry sheet",
   "Tapping Out (or any amount) on a pantry item now just fills it in gold. Switch it if you mis-tapped; the last choice is saved when the sheet closes."
  ],
  [
   "A finer texture",
   "Cards, sheets, tabs and buttons have a light grain of their own. The foggy purple page behind them is unchanged."
  ],
  [
   "Tidied away",
   "The kitchen radio, the wrapped-surprise note and the weather suggestion at the bottom of Home are gone. The weather on the greeting line stays, always London, ON in °C, and refreshes more often."
  ]
 ]
},
{
 "name": "2.14.1 Nothing cut short",
 "version": "2.14.1",
 "title": "Nothing cut short",
 "id": "u200p-2026-11",
 "date": "2026-11-30",
 "kind": "fix",
 "was": "2.0 update · final touches",
 "intro": "The last touches on the big redesign: a pass over the whole app so every word shows in full.",
 "notes": [
  [
   "Nothing cut short",
   "Long names now wrap instead of trailing off with dots: the top bar, the spin wheel, Recently cooked, favourites, pantry jars, the level cards, the cover and the alarm"
  ],
  [
   "Spin the wheel",
   "Long dinner names fit their slice on two, three or four lines"
  ],
  [
   "Shared recipe cards",
   "Every ingredient on a shared image is written in full, with the type sized to fit"
  ],
  [
   "Cook mode",
   "The next-step line shows the step's name, clear and short"
  ]
 ]
},
{
 "name": "2.14 Remix and postcards",
 "version": "2.14",
 "title": "Remix and postcards",
 "id": "u200o-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 15",
 "intro": "Part 15 of the big redesign: a kitchen radio, postcards from dinners, and three ways to remix any recipe.",
 "notes": [
  [
   "Kitchen radio",
   "Turn the knob on Home and it tunes into a station (Weeknight, Rainy day, Date night and more) and lands on a dinner, with a little soft static"
  ],
  [
   "Remix it",
   "On any dinner, tap Remix for three twists using what we have, like rice instead of pasta or shrimp instead of chicken"
  ],
  [
   "Postcards from dinners",
   "In Our story, tap Postcard on any dinner to send family a card with the photo, the date and a note"
  ],
  [
   "This week we're feeling",
   "On the Us tab, each of us picks old favourites, a bit of both or something new, and Tonight's pick leans that way"
  ],
  [
   "Search as a notepad",
   "Tap search and it opens like a notepad page with our recent searches and a few ideas"
  ],
  [
   "NEW stamps",
   "Recipes that arrive in an update get a little NEW postage stamp for two weeks"
  ],
  [
   "Close-ups for each chapter",
   "Every chapter now opens with a drawing of its hero ingredient"
  ]
 ]
},
{
 "name": "2.13 Acura's vet notes and summer",
 "version": "2.13",
 "title": "Acura's vet notes and summer",
 "id": "u200n-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 14",
 "intro": "Part 14 of the big redesign: Acura gets vet notes and a birthday page, summer gets its own tab, and the grocery list remembers the fridge.",
 "notes": [
  [
   "Acura's vet notes",
   "Her weight, food and allergies on one card. A treat with something on her allergy list gets a gentle heads-up"
  ],
  [
   "Her birthday page",
   "Years old, days with us, a birthday treat and her photos from the past year. Tap the birthday banner"
  ],
  [
   "Bake two at once",
   "Pick two treats that bake at the same temperature and get one oven plan for both"
  ],
  [
   "The summer kitchen",
   "In July and August the seasonal tab becomes Summer: dinners that keep the house cool, with no oven"
  ],
  [
   "A photo of the fridge",
   "Snap the fridge before you go, and it sits at the top of the grocery list for the trip"
  ],
  [
   "Offline tag",
   "A small paper tag shows when there's no signal. Everything still works"
  ],
  [
   "Easier to read",
   "Gold labels and a few tiles are a touch darker so small text stays clear, in light and dark"
  ]
 ]
},
{
 "name": "2.12 Planner, recipe box and taste map",
 "version": "2.12",
 "title": "Planner, recipe box and taste map",
 "id": "u200m-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 13",
 "intro": "Part 13 of the big redesign: a planner page, a family recipe box, and the app gets to know our tastes.",
 "notes": [
  [
   "Not tonight, and why",
   "Tap Not tonight and you can say why: too long, had it lately or missing stuff. Tonight's pick and Spin the wheel remember"
  ],
  [
   "On our special days",
   "On our anniversary, Valentine's, Easter, Thanksgiving and Christmas, Home shows what we cooked that day in past years"
  ],
  [
   "Our taste map",
   "On the Us tab, a little map of what each of us loves (creamy, crispy, sweet, savoury, fresh, cosy), drawn from our hearts and loves"
  ],
  [
   "Dinner passport",
   "A stamp for every cuisine we've cooked, from Italian to Chinese takeout. Find it on the Us tab"
  ],
  [
   "The family recipe box",
   "Mom's Famous Potato Soup and any recipe we add live in a wooden box of handwritten cards. Tap “Keep in the family box” on a recipe"
  ],
  [
   "The planner",
   "The week's dinners on a café chalkboard (pull down from the top, or hold the Grocery tab). Build a holiday menu and tap “Put the countdown on the planner” for a timeline that works back from dinner"
  ]
 ]
},
{
 "name": "2.11 The budget ledger",
 "version": "2.11",
 "title": "The budget ledger",
 "id": "u200l-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 12",
 "intro": "Part 12 of the big redesign: the budget becomes a ledger, and the shelves learn a few tricks.",
 "notes": [
  [
   "A ledger for dinner money",
   "Each dinner is written in by hand with a running total beside it, and a little ink line shows the month against our target"
  ],
  [
   "Cooking vs takeout",
   "Two plates of coins show what this month's dinners cost us and what the same nights would have cost as takeout"
  ],
  [
   "Budget weather",
   "Sunny when we're comfortably under, cloudy near the top of the range, rain if it's running over"
  ],
  [
   "Price lines",
   "Items we've scanned on a few receipts show a tiny line of what we've paid, with “low” when it's the best price yet. They're in Prices we've paid too"
  ],
  [
   "Jars running low",
   "A homemade blend or sauce jar steps down each time we cook with it. A low jar looks emptier on the Spice Rack, and the grocery list suggests making more"
  ],
  [
   "Sauce of the month",
   "One sauce a month on the Sauce Shelf, with a tip and dinners to try it in"
  ],
  [
   "Fill a jar",
   "On a sauce, pick 125, 250 or 500 ml and the amounts change to fill that jar"
  ],
  [
   "The spice wheel",
   "Under the Spice Rack: our dried herbs and mild spices round a wheel. Tap one to see what goes with it and how strong it is"
  ]
 ]
},
{
 "name": "2.10 More of us on the recipe page",
 "version": "2.10",
 "title": "More of us on the recipe page",
 "id": "u200k-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 11",
 "intro": "Part 11 of the big redesign: the recipe page gets more of us in it.",
 "notes": [
  [
   "Gear, drawn",
   "“Gear you'll need” shows a little sketch of each thing. Tap them off as you pull them out"
  ],
  [
   "Pin it to the top",
   "Pin a Fix-it tip or our own note, and it sits under the title next time. Tap × to unpin"
  ],
  [
   "What this step needs",
   "Scroll down to the method and the bar at the top shows the ingredients for the step you're on"
  ],
  [
   "The family tree",
   "Recipes that share one of our spice blends or sauces show how they're related, with a tap to each"
  ],
  [
   "Ours or the book's",
   "Once we've added a photo, tap the button on the big photo: the book's, a split you can drag, then ours"
  ],
  [
   "Snap the plate, snap a step",
   "Marking a dinner cooked offers a framed plate photo. In cook mode, snap any step to see how it should look next time"
  ],
  [
   "A well-loved page",
   "After a few cooks, a page picks up a faint coffee ring and a dust of flour (off with Kitchen textures)"
  ],
  [
   "Small touches",
   "Hand-drawn dividers on Home, old-style numbers on the time tiles, a warm tint on our own photos, and the top photo drifts gently as you scroll (off in Calm mode)"
  ]
 ]
},
{
 "name": "2.9 Holiday menus",
 "version": "2.9",
 "title": "Holiday menus",
 "id": "u200j-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 10",
 "intro": "Part 10 of the big redesign: holiday menus, and surprise dinners that stay wrapped.",
 "notes": [
  [
   "Build a holiday menu",
   "On the Christmas tab and the Holidays page, pick a main, sides and something sweet. You get one timeline for when to start each dish, and one tap adds everything we don't have to the list"
  ],
  [
   "A wrapped surprise",
   "When one of us plans a mystery meal, Home shows a wrapped present until it's time to cook"
  ]
 ]
},
{
 "name": "2.8 Sauce swaps and jar labels",
 "version": "2.8",
 "title": "Sauce swaps and jar labels",
 "id": "u200i-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 9",
 "intro": "Part 9 of the big redesign: sauces, jars, the grocery list and a few small touches.",
 "notes": [
  [
   "Swap the sauce",
   "On a recipe made with one of our shelf sauces, tap Swap beside the sauce to use another of the same kind. The ingredients and the step change to match, and Change puts it back"
  ],
  [
   "Jar labels",
   "Made a batch of a sauce or blend? Tap “We made a batch” for a dated jar label. The jar goes on the right pantry shelf with its best-by date"
  ],
  [
   "Meal ribbons",
   "Each grocery item shows a little coloured ribbon for the meal it's for, with a key at the top"
  ],
  [
   "Usually due",
   "Once we've bought something a few times, the list learns how often (milk weekly, rice monthly) and suggests it when it's usually due"
  ],
  [
   "Kitchen sounds",
   "With Gentle sounds on (Settings → Sounds), ticking an ingredient sounds like a wooden spoon tap, a sauce opens with a jar lid and a chapter with a page flutter"
  ],
  [
   "Our handwriting",
   "Pick a handwriting each in Settings → This phone. Pinned notes and love notes show in the writer's own hand"
  ]
 ]
},
{
 "name": "2.7 Help at the stove",
 "version": "2.7",
 "title": "Help at the stove",
 "id": "u200h-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 8",
 "intro": "Part 8 of the big redesign: a little more help at the stove.",
 "notes": [
  [
   "Doneness pictures",
   "The doneness card has a small drawn chart with the safe temperatures, so the number has a picture"
  ],
  [
   "Step pictures",
   "Steps like dredging, whisking, searing or letting meat rest have a little drawing, on the recipe and in cook mode"
  ],
  [
   "What is that?",
   "Some ingredients have a ? button that says what they are and where they usually are at No Frills"
  ],
  [
   "Night light",
   "After 9 pm, cook mode switches to a dim amber look. Tap Night light at the bottom to turn it on or off"
  ],
  [
   "We can fix it",
   "In cook mode, tap “Something going wrong?” for quick fixes: this recipe's own first, then everyday ones like too salty or too thick"
  ]
 ]
},
{
 "name": "2.6 You are here",
 "version": "2.6",
 "title": "You are here",
 "id": "u200g-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 7",
 "intro": "Part 7 of the big redesign: it's easier to tell where we are, and each chapter has its own colour.",
 "notes": [
  [
   "You are here",
   "Pages show a small handwritten trail at the top, like Recipes › Seafood › Fish Tacos. Tap any part to go there"
  ],
  [
   "Running headers",
   "Scroll down a recipe and a tiny printed header keeps its chapter and name at the top, like a real cookbook"
  ],
  [
   "Chapter openers",
   "Each chapter opens with a big line drawing in its own colour"
  ],
  [
   "Chapter colours",
   "That colour follows you into the chapter's recipes, on the step numbers, chips and lines"
  ],
  [
   "Tab shortcuts",
   "Hold a tab at the bottom for shortcuts. Hold Recipes to spin for dinner or search, or hold Us for our story and calendar. A normal tap still opens the tab"
  ],
  [
   "Paper sheets",
   "Pop-up sheets land softly, like a sheet of paper"
  ]
 ]
},
{
 "name": "2.5 More on Home",
 "version": "2.5",
 "title": "More on Home",
 "id": "u200f-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 6",
 "intro": "Part 6 of the big redesign: Home has a few new things to find. Move or hide any of them with Arrange Home.",
 "notes": [
  [
   "Cook the cover",
   "Each month one dinner is the cover of our cookbook. Once we make it, the cover shows our photo and the date"
  ],
  [
   "The fridge door",
   "Pin a note on Home for each other, and flip the sign to show who's cooking tonight"
  ],
  [
   "Cooked this week",
   "The dinners we made this week, as a little film strip"
  ],
  [
   "By the mood",
   "Weeknight, date night, feed a crowd, freezer-ahead, rainy day and cheap & cheerful. Each one opens a page of our best picks"
  ],
  [
   "In season now",
   "What's in season in Ontario this month, each with one of our dinners that uses it"
  ],
  [
   "Acura's corner",
   "Her treats today as paw prints, with a quick + Treat button"
  ],
  [
   "Holiday countdown",
   "A little sticker counts down the sleeps before a holiday's recipes show up"
  ],
  [
   "Lost & found",
   "Everything we looked at lately, from recipes to sauces, guides and Acura's treats. Tap See all on Recently viewed, or find it in the drawer"
  ],
  [
   "How far we read",
   "The Kitchen Table shows how far down a recipe we'd read"
  ]
 ]
},
{
 "name": "2.4 Prep screen, shelves and notepad",
 "version": "2.4",
 "title": "Prep screen, shelves and notepad",
 "id": "u200e-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 5",
 "intro": "Part 5 of the big redesign: cooking, the Pantry and the grocery list get their new look.",
 "notes": [
  [
   "Get ready first",
   "Cook mode opens on a prep screen with every ingredient as a little bowl. Tap each one as it's measured out, then start step 1. You can turn it off in Settings → Cooking"
  ],
  [
   "While you wait",
   "During a long timer, cook mode suggests something useful to do, like a later step you can get ahead on, or tidying up"
  ],
  [
   "Pantry shelves",
   "The Pantry is a fridge, freezer, cupboard and spice rack. Each item shows how full it is, and you can tap it to change it. The list is still one tap away"
  ],
  [
   "Eat me first",
   "What's closest to its use-by date sits in a little basket at the top of the Pantry, each with a dinner that uses it"
  ],
  [
   "A notepad grocery list",
   "The list is written on a torn notepad page, and ticking something crosses it out with a pen"
  ],
  [
   "Small touches",
   "Hand-drawn tab icons, a back button that says where it goes, photos that show their colour while they load, recipes you're likely to open loaded ahead of time, and a Cook button within thumb reach"
  ]
 ]
},
{
 "name": "2.3 A calmer Home you can arrange",
 "version": "2.3",
 "title": "A calmer Home you can arrange",
 "id": "u200d-2026-11",
 "date": "2026-11-30",
 "kind": "feature",
 "was": "2.0 update · part 4",
 "intro": "Part 4 of the big redesign: Home is calmer, and we can arrange it.",
 "notes": [
  [
   "One headline",
   "Home opens on tonight's plan or tonight's pick. Reminders and notes sit quietly together below it"
  ],
  [
   "Arrange Home",
   "At the bottom of Home, drag the sections into the order you like, or switch some off. It's saved on this phone only, so each of us can have our own"
  ],
  [
   "A favourites shelf",
   "Favourites are recipe cards on a wooden shelf you can scroll. Hold one, then slide it to a new spot"
  ],
  [
   "The drawer",
   "Pull down on the top bar, or tap the little gold line under it, for the Library, guide, freezer, wish list, places, our story and Settings"
  ],
  [
   "Kitchen Library",
   "Spices, sauces, safe temps, thawing, leftovers and the freezer, as books on one shelf"
  ],
  [
   "Drawn empty pages",
   "An empty list now shows a small drawing, like an empty shelf, a notepad or a sleeping pup"
  ]
 ]
},
{
 "name": "2.2 Recipe cards",
 "version": "2.2",
 "title": "Recipe cards",
 "id": "u200c-2026-11",
 "date": "2026-11-29",
 "kind": "feature",
 "was": "2.0 update · part 3",
 "intro": "Part 3 of the big redesign: recipes look like a real recipe card now.",
 "notes": [
  [
   "A recipe card over the photo",
   "The title, serves, time and cost sit on a lined card clipped over the photo, with the recipe's page number"
  ],
  [
   "Page numbers",
   "Every recipe has a page, like p. 122, shown on the card and in lists. Search “p 122” to jump straight to it"
  ],
  [
   "At a glance",
   "A row of little drawings under the title: oven or air fryer, one pan, freezes well, make-ahead, not spicy"
  ],
  [
   "Basic, Classic and Fancy cards",
   "Three cards fanned out, each with its price and a line on what changes"
  ],
  [
   "Notes in the margin",
   "The “why it works” notes are written beside the step they explain, and a small dial shows the stove heat"
  ],
  [
   "Pencil ticks and tomorrow's leftovers",
   "Ticking an ingredient draws a pencil tick, and the bottom of a recipe offers tomorrow's leftover dinner with one tap to plan it"
  ]
 ]
},
{
 "name": "2.1 Spice Rack and Sauce Shelf",
 "version": "2.1",
 "title": "Spice Rack and Sauce Shelf",
 "id": "u200b-2026-11",
 "date": "2026-11-29",
 "kind": "feature",
 "was": "2.0 update · part 2",
 "intro": "Part 2 of the big redesign: the Spice Rack and the Sauce Shelf are on Home.",
 "notes": [
  [
   "Spice Rack",
   "Our eight blends as real glass jars on a wooden rack, under Categories. Tap a jar: it tips, the lid pops, and its card shows what goes in, how to make it and which dinners use it"
  ],
  [
   "Sauce Shelf",
   "Every sauce, gravy, glaze and dip from the book (33, plus Ranch) as squeeze bottles in the fridge door. Tap Sauce Shelf for all of them, grouped Creamy, Gravies & pan sauces, Sweet & sticky, and Dips & dressings"
  ],
  [
   "Each sauce is its own recipe",
   "Amounts, steps, how long it keeps, a Basic, Classic and Fancy version, and every dinner it's used in"
  ],
  [
   "A little jar in recipes",
   "When a recipe has one of our sauces or blends, a jar sits beside it. Tap it to see that card without leaving the recipe"
  ]
 ]
},
{
 "name": "2.0 The big redesign",
 "version": "2.0",
 "title": "The big redesign",
 "id": "u200a-2026-11",
 "date": "2026-11-29",
 "kind": "major",
 "was": "2.0 update · part 1",
 "intro": "The big redesign starts here: a new look for the whole kitchen, built in parts. This is part 1 of 15.",
 "notes": [
  [
   "New colours and paper",
   "Midnight blue and indigo with antique gold and cream. Dark mode is a blue-violet ink wash; light mode is cream paper with soft blue washes at the edges"
  ],
  [
   "Seasonal paper",
   "The page changes with the season and the holidays (Christmas, Halloween, Valentine's). Settings → Look & feel → Paper picks a fixed Classic, Linen or Parchment paper instead"
  ],
  [
   "Kitchen textures",
   "A little flour dust, seasoning flecks and a few scorch marks. Turn them off in Settings if you like it cleaner"
  ],
  [
   "Calm mode",
   "One switch stills every animation: no page turns, pops or falling snow"
  ],
  [
   "Settings, sorted",
   "Look & feel, Seasonal touches, Sounds, Cooking and the rest, each in its own section. New: alarm volume, the level recipes start on (Basic, Classic or Fancy), and Keep screen awake"
  ],
  [
   "Five new timer alarms",
   "Egg timer, Wooden spoon, Glass clink, Kettle whistle and Music box"
  ]
 ]
},
{
 "name": "1.30 The Kitchen Table",
 "version": "1.30",
 "title": "The Kitchen Table",
 "id": "u143-2026-11",
 "date": "2026-11-25",
 "kind": "feature",
 "was": "Update 14.3",
 "intro": "Home now starts with the Kitchen Table.",
 "notes": [
  [
   "The Kitchen Table",
   "The last recipe you had open lies open on the table at the top of Home. Tap it to go back to the same level and the same spot on the page. Your favourites are fanned beside it; tap one to open it, or tap Favourites to jump to them all. Everything else on Home is still below"
  ]
 ]
},
{
 "name": "1.29 Crispy Fish Tacos",
 "version": "1.29",
 "title": "Crispy Fish Tacos",
 "id": "u142-2026-11",
 "date": "2026-11-25",
 "kind": "feature",
 "was": "Update 14.2",
 "intro": "One new dinner in Seafood: Crispy Fish Tacos with Garlic-Lime Crema.",
 "notes": [
  [
   "Crispy Fish Tacos",
   "Panko-crusted wild Pacific cod strips seasoned with our Mild Taco Seasoning, a garlic-lime crema, honey-lime slaw, corn and Tex-Mex cheese in warm tortillas. Classic adds avocado and tomato, Fancy adds a mango salsa and smoked paprika in the crema, made in the air fryer, with an oven version too"
  ]
 ]
},
{
 "name": "1.28 Holiday recipes",
 "version": "1.28",
 "title": "Holiday recipes",
 "id": "u141-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 14.1",
 "intro": "Holiday recipes for Thanksgiving, Valentine’s Day and Easter. Each one gets its own tab only in its season.",
 "notes": [
  [
   "Thanksgiving",
   "Roast turkey thighs with pan gravy, sweet potato casserole with pecan crumble, green bean casserole (no canned soup), classic pumpkin pie and apple crisp. The tab is called Harvest so it fits the bar, from September 25 to October 14"
  ],
  [
   "Valentine’s Day",
   "Filet mignon with red wine pan sauce, garlic butter baked lobster tails, red velvet cupcakes and chocolate-dipped strawberries, from February 1 to 14"
  ],
  [
   "Easter",
   "Garlic roast leg of lamb with potatoes, classic deviled eggs, hot cross buns and carrot cake with cream cheese frosting, from two weeks before Easter through Easter Monday"
  ],
  [
   "All year",
   "Outside their season they’re under Holiday recipes at the bottom of Home, and in search. They aren’t in the book, and their mains only show up in Tonight’s pick and the wheel in their own season"
  ]
 ]
},
{
 "name": "1.27 Breakfast and Spice Blends",
 "version": "1.27",
 "title": "Breakfast and Spice Blends",
 "id": "u140-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 14.0",
 "intro": "Two new chapters, Breakfast & Brunch and Spice Blends, and the seasonal tab now follows the calendar.",
 "notes": [
  [
   "Breakfast & Brunch",
   "Buttermilk pancakes, a classic diner breakfast, ham and cheddar strata, overnight baked French toast, sausage and egg burritos, egg muffins, banana bread, blueberry muffins, cinnamon rolls and peameal breakfast sandwiches"
  ],
  [
   "Spice Blends",
   "Mild taco, Italian, all-purpose chicken, mild steak spice, sweet BBQ rub, shawarma, Greek and pumpkin pie spice, each with how much to use and which of our dinners it goes in. Blends stay out of the dinner picks"
  ],
  [
   "Drinks and air fryer",
   "A drink pairing on every breakfast and Fancy-night dinner, and an air fryer version on the crispy ones (wings, schnitzel, katsu, fish and chips, coconut shrimp and more)"
  ],
  [
   "Seasonal tab",
   "Christmas now shows November 1 to December 31. Holiday sections (Valentine’s, Easter, Thanksgiving) will take the same spot only in their own season. When no seasonal tab is showing, the other tabs spread out evenly. Holiday recipes will be at the bottom of Home and in search all year, but not in the book"
  ]
 ]
},
{
 "name": "1.26 Acura's twenty treats",
 "version": "1.26",
 "title": "Acura's twenty treats",
 "id": "u137-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.7",
 "intro": "Acura’s Kitchen now has 20 treats, each with Basic, Classic and Fancy.",
 "notes": [
  [
   "Training and high value",
   "Turkey and sweet potato training bites, beef liver training bites, salmon and sweet potato bites, and chicken broth ice cubes"
  ],
  [
   "Crunchy",
   "Cheesy carrot crunchers, blueberry oat crunchers, green bean crisps and Christmas cranberry oat stars"
  ],
  [
   "Soft, frozen and fun",
   "Frozen watermelon bites, dried apple rings, birthday pupcakes, a frozen kibble and pumpkin stuffer, no-bake peanut butter oat balls and pumpkin pup pancakes"
  ]
 ]
},
{
 "name": "1.25 The last twenty dinners",
 "version": "1.25",
 "title": "The last twenty dinners",
 "id": "u136-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.6",
 "intro": "The last twenty dinners. That makes 80 new dinners since Christmas.",
 "notes": [
  [
   "Chicken",
   "Parmesan-crusted chicken with garlic green beans, crispy baked wings with fries, and chicken Caesar wraps"
  ],
  [
   "Pasta and beef",
   "Ham and cheese calzones, creamy rosé penne, pepperoni pizza pasta bake, Italian turkey meatball subs, classic pot roast and turkey burgers with sweet potato fries"
  ],
  [
   "Pork and seafood",
   "Striploin steak with loaded baked potatoes, peameal bacon on a bun with home fries, crispy oven-baked pork chops with applesauce, panko haddock with lemon rice, and creamy seafood chowder"
  ],
  [
   "Takeout and soups",
   "Chicken satay with peanut sauce, Halifax-style donairs, beef chow mein, creamy chicken gnocchi soup, French onion soup and mild chicken tortilla soup"
  ]
 ]
},
{
 "name": "1.24 Another twenty dinners",
 "version": "1.24",
 "title": "Another twenty dinners",
 "id": "u135-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.5",
 "intro": "Another twenty dinners, each with Basic, Classic and Fancy.",
 "notes": [
  [
   "Chicken",
   "Greek chicken souvlaki with lemon potatoes, crispy chicken burgers, chicken cordon bleu, and roast chicken with pan gravy and potatoes"
  ],
  [
   "Pasta and beef",
   "Cheesy stuffed shells, homemade pepperoni pizza, creamy chicken and bacon penne, Korean-style beef rice bowls, cabbage roll casserole and cheesy beef enchiladas"
  ],
  [
   "Pork and seafood",
   "Oven BBQ back ribs with buttered corn, sausages and mash with onion gravy, brown sugar ham steak with scalloped potatoes, mild shrimp tacos with lime slaw, and golden salmon cakes"
  ],
  [
   "Takeout and soups",
   "Mild chicken pad Thai, chicken katsu with rice, split pea and ham soup, lasagna soup and mild beef and bean chili"
  ],
  [
   "Small fixes",
   "Garlic butter shrimp now gives the 74°C shellfish temperature, a few older ingredients now have No Frills prices, and changing servings reads \"1 can (398 ml) tomato sauce\" and \"2 cans\" instead of \"1 cans\" or \"2 can\""
  ]
 ]
},
{
 "name": "1.23 Twenty more dinners",
 "version": "1.23",
 "title": "Twenty more dinners",
 "id": "u134-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.4",
 "intro": "Twenty more dinners, each with Basic, Classic and Fancy.",
 "notes": [
  [
   "Chicken and pasta",
   "Chicken shawarma rice bowls, one-pan cheesy chicken and rice, oven BBQ drumsticks with potato wedges, spaghetti Bolognese, and sausage and tomato rigatoni"
  ],
  [
   "Beef and pork",
   "Classic cheeseburgers with oven fries, beef stroganoff, beef and bean burritos, oven pulled pork sandwiches, pan-seared sirloin with garlic butter potatoes, and maple-glazed pork tenderloin with sweet potatoes"
  ],
  [
   "Seafood and takeout",
   "Oven fish and chips, shrimp scampi linguine, crispy coconut shrimp, cashew chicken, pork egg roll bowls and mild Mongolian beef"
  ],
  [
   "Soups",
   "Creamy tomato soup with grilled cheese, chicken and dumplings, and hamburger soup"
  ],
  [
   "Clearer safe temperatures",
   "Ground beef, beef strip, ham and baked-dish steps now say the exact safe temperature to check for"
  ]
 ]
},
{
 "name": "1.22 Twenty new dinners",
 "version": "1.22",
 "title": "Twenty new dinners",
 "id": "u133-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.3",
 "intro": "Twenty new dinners across the chapters, each with Basic, Classic and Fancy.",
 "notes": [
  [
   "Chicken",
   "Mild butter chicken, chicken pot pie, sheet-pan lemon garlic chicken and potatoes, air fryer chicken tenders and fries, and chicken and cheese quesadillas"
  ],
  [
   "Beef, pork and pasta",
   "Sloppy Joes, Salisbury steak with onion gravy, one-pot cheeseburger macaroni, glazed meatloaf, honey garlic pork chops, pork schnitzel, creamy tomato tortellini and baked ziti"
  ],
  [
   "Seafood, takeout and soups",
   "Lemon butter baked cod, tuna noodle casserole, sweet and sour chicken, crispy ginger beef, chicken noodle soup, ham and potato chowder, and Swedish meatballs"
  ],
  [
   "Tidier tags",
   "Freezer-friendly no longer shows twice on a recipe"
  ]
 ]
},
{
 "name": "1.21 More Christmas",
 "version": "1.21",
 "title": "More Christmas",
 "id": "u132-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.2",
 "intro": "Ten more for Christmas: the Christmas tab now has 11 foods and 9 desserts.",
 "notes": [
  [
   "More Christmas foods",
   "Tourtière, roast pork loin with apples and onions, garlic mashed potatoes, honey-garlic Brussels sprouts with bacon, and soft pull-apart dinner rolls"
  ],
  [
   "More Christmas desserts",
   "Chocolate crinkle cookies, pecan snowball cookies, easy chocolate fudge, Christmas trifle and sticky toffee pudding"
  ],
  [
   "Goes great with, both ways",
   "The first ten now point to the new ones too: mash with the turkey, rolls and sprouts with the ham, fudge with the Nanaimo bars"
  ]
 ]
},
{
 "name": "1.20 Christmas arrives",
 "version": "1.20",
 "title": "Christmas arrives",
 "id": "u131-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 13.1",
 "intro": "Christmas is here: the first 10 Christmas recipes, and the Christmas tab is on.",
 "notes": [
  [
   "Christmas foods",
   "Herb-butter roast turkey breast with pan gravy, honey-orange glazed ham, classic bread stuffing, cheesy scalloped potatoes, maple-roasted carrots and parsnips, and cranberry orange sauce"
  ],
  [
   "Christmas desserts",
   "Gingerbread cookies, classic butter shortbread, Nanaimo bars and butter tarts"
  ],
  [
   "Every one, the full treatment",
   "Basic, Classic and Fancy, cook together, how long it keeps, goes great with, No Frills prices and aisles, and a Christmas chapter in our cookbook"
  ],
  [
   "Christmas stays at Christmas",
   "The Christmas tab shows November to February. Christmas dishes stay out of Tonight's pick, Spin the wheel and Surprise me the rest of the year, but they're always in search and in the book. Sides and desserts never show up as tonight's dinner"
  ]
 ]
},
{
 "name": "1.19 Challenges and the date-night jar",
 "version": "1.19",
 "title": "Challenges and the date-night jar",
 "id": "u127-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.7",
 "intro": "A monthly cooking challenge and a date-night jar.",
 "notes": [
  [
   "Monthly challenge",
   "On the Us tab: one cooking challenge each month (this month: two soup nights). Finish it and it's added to our Badges"
  ],
  [
   "Date-night jar",
   "On Budget: start the jar, and whatever we don't spend of our dinner budget each month goes in toward a night out. A month counts once we've logged at least 8 dinners. Tap We went out to take it out"
  ],
  [
   "Christmas, getting ready",
   "The Christmas tab is built and waiting (November to February, with its own pine and cranberry look). It appears once our Christmas recipes arrive"
  ],
  [
   "Little fix",
   "Longer messages at the bottom of the screen now wrap instead of running off the edge"
  ]
 ]
},
{
 "name": "1.18 Cooking together",
 "version": "1.18",
 "title": "Cooking together",
 "id": "u126-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.6",
 "intro": "Cook together, cook with the phone on a stand, and a safety net for everything we've saved.",
 "notes": [
  [
   "Cook together",
   "In cook mode, tap Cook together: the steps split between us, one on the mains and one on sides and prep. Pick your name on your own phone to see only your steps, with what the other is doing meanwhile. Swap jobs any time"
  ],
  [
   "Phone on a stand",
   "Turn the phone sideways in cook mode: the step fills the screen in big type with the buttons on the side"
  ],
  [
   "How long it keeps",
   "Every recipe's Good to know now says how long it keeps in the fridge, whether it freezes well and for how long, and how to thaw it safely"
  ],
  [
   "Goes great with",
   "Recipes that pair well (soup and sandwich night, takeout night, steakhouse night) point to each other"
  ],
  [
   "Candlelight on Fancy",
   "The warm candlelight look in cook mode now also comes on for Fancy and Fancy-night dinners"
  ],
  [
   "Safety snapshots",
   "The app keeps automatic copies of the last few days on this phone. Settings → Backup → Safety snapshots to bring one back (it always asks first, and saves what's there now)"
  ],
  [
   "Scrapbook touches",
   "Handwritten notes and washi tape on Budget and Acura's Kitchen too"
  ]
 ]
},
{
 "name": "1.17 Cooking, a little easier",
 "version": "1.17",
 "title": "Cooking, a little easier",
 "id": "u125-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.5",
 "intro": "Cooking, a little easier: pick up where we left off and jump to any step.",
 "notes": [
  [
   "Pick up where we left off",
   "Close cook mode halfway and the recipe's button says Pick up at step 4 (for 12 hours). Cook mode opens right on that step"
  ],
  [
   "Jump to a step",
   "Tap the progress bar at the top of cook mode to jump straight to any step"
  ],
  [
   "Time at the stove",
   "When we finish a recipe from step 1, the goodbye note says how long we were cooking"
  ],
  [
   "Recipe pages",
   "The recipe subtitle is handwritten, a strip of washi tape holds the photo in, and our own note reads as handwriting in cook mode"
  ]
 ]
},
{
 "name": "1.16 The book closes",
 "version": "1.16",
 "title": "The book closes",
 "id": "u124-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.4",
 "intro": "The book closes like a real one, with a few little surprises inside.",
 "notes": [
  [
   "Closing the book",
   "Tap Close the book, or turn past the last page, and the back cover swings shut on its spine before you land back home"
  ],
  [
   "Page sounds",
   "A soft paper rustle on each page turn. Off unless you turn it on with the little speaker at the top of the book"
  ],
  [
   "Reading lamp",
   "The lamp at the top of the book warms the pages for reading in bed"
  ],
  [
   "Love-note envelope",
   "Inside the back cover, tap the sealed envelope to open it and read one of our love notes. Tap again for another"
  ],
  [
   "Our firsts",
   "A new page near the end: our first dinner in the book, the first each of us cooked, the first one we made together, the first photo and more, with dates"
  ],
  [
   "Chapter doodles",
   "A small hand-drawn doodle in each chapter's ink on its opening page"
  ]
 ]
},
{
 "name": "1.15 Our cooking calendar",
 "version": "1.15",
 "title": "Our cooking calendar",
 "id": "u123-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.3",
 "intro": "Our cooking calendar.",
 "notes": [
  [
   "Calendar",
   "On the Us tab: every dinner we've cooked and every one we've planned, by real date. Swipe between months, switch to a week view, and today is circled in gold"
  ],
  [
   "Tap a day",
   "See what we made, who cooked and what it cost, or plan a dinner for a day that's coming up"
  ],
  [
   "Add to my calendar",
   "Plan the week (or the week view) sends the plan to your phone's calendar, with an alert when it's time to start cooking and a reminder the night before if something needs thawing"
  ],
  [
   "Us",
   "A handwritten note under the title, and the signature dish is taped in"
  ]
 ]
},
{
 "name": "1.14 Groceries by store",
 "version": "1.14",
 "title": "Groceries by store",
 "id": "u122-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.2",
 "intro": "The grocery list knows which store we're at.",
 "notes": [
  [
   "Pick your store",
   "No Frills, Food Basics, FreshCo, Walmart and more. The list, the trip estimate and the Flyer button (opens Flipp) follow it"
  ],
  [
   "Prices you've paid there",
   "Scanned receipts and prices you type in are remembered for each store, and the estimate uses them first. Nothing is made up"
  ],
  [
   "After tax",
   "The estimate adds 13% HST only on taxable things like paper towels or dish soap. Groceries are zero-rated. It's an estimate"
  ],
  [
   "In the store",
   "Big rows and big ticks, the screen stays awake, and “Forgot anything?” offers what's low, out or a staple"
  ],
  [
   "Hold an item",
   "See which recipes need it, type what it cost, or find it on Flipp"
  ]
 ]
},
{
 "name": "1.13 Search that forgives typos",
 "version": "1.13",
 "title": "Search that forgives typos",
 "id": "u121-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.1",
 "intro": "Search forgives typos, and the tabs feel quicker.",
 "notes": [
  [
   "Search forgives typos",
   "“chiken”, “lasagne”, “brocoli” and “parmasan” all find the right recipes"
  ],
  [
   "Tabs",
   "The tab you tap gives a little spring. Each tab remembers where you scrolled, and tapping the tab you're on jumps back to the top"
  ],
  [
   "Faith's iPhone",
   "Every page checked at the iPhone 16 Pro size"
  ]
 ]
},
{
 "name": "1.12 A tidier Home",
 "version": "1.12",
 "title": "A tidier Home",
 "id": "u120-2026-11",
 "date": "2026-11-23",
 "kind": "feature",
 "was": "Update 12.0",
 "intro": "A tidier Home page with a light scrapbook touch.",
 "notes": [
  [
   "Home",
   "The category tiles now sit right under Tonight's pick, and the full contents fold into one line you can tap open"
  ],
  [
   "Ideas",
   "Spin the wheel, What can we make? and More ideas sit together in one neat row"
  ],
  [
   "A little scrapbook",
   "Tonight's pick and Recipe of the week are taped in, and page notes are handwritten"
  ]
 ]
},
{
 "name": "1.11.5 Every recipe, checked",
 "version": "1.11.5",
 "title": "Every recipe, checked",
 "id": "u112-2026-11",
 "date": "2026-11-23",
 "kind": "fix",
 "was": "Update 11.2",
 "intro": "Every recipe and every one of Acura's treats, checked line by line.",
 "notes": [
  [
   "Recipes",
   "Clearer wording in a few steps, cooking times that match the steps, and a done-test for the soups and mac and cheese"
  ],
  [
   "Safe temperatures",
   "Salmon now cooks to Health Canada's 70°C (158°F), and every oven temperature shows °F too"
  ],
  [
   "Scaling",
   "Changing servings keeps eggs, cloves and bacon slices whole, says 1 egg rather than 1 eggs, turns 6 tsp into 2 tbsp and tiny cups into tablespoons, reads big weights in kg, and marks notes like ‘1 box’ as written for the full recipe"
  ],
  [
   "Acura",
   "All six treats re-checked for dog safety"
  ]
 ]
},
{
 "name": "1.11.4 A full check of every tab",
 "version": "1.11.4",
 "title": "A full check of every tab",
 "id": "u111-2026-11",
 "date": "2026-11-22",
 "kind": "fix",
 "was": "Update 11.1",
 "intro": "Every tab, button, sheet and gesture tested, with some tidying along the way.",
 "notes": [
  [
   "Checked everything",
   "Every tab, button, sheet and gesture was tested on small and large phones, in light and dark, with Bigger text on and off"
  ],
  [
   "Pantry",
   "Taller stock buttons that are easier to tap, and kinder messages when a filter is empty"
  ],
  [
   "Grocery",
   "The trip card shows how much is already in the cart, and buttons keep their labels on one line"
  ],
  [
   "Budget",
   "A tidier Cooked this month header and a friendlier empty month"
  ],
  [
   "Read aloud",
   "Cook mode reads with the most natural voice on your iPhone (Premium or Enhanced voices if you've downloaded them)"
  ]
 ]
},
{
 "name": "1.11.3 Smoother Tonight's pick",
 "version": "1.11.3",
 "title": "Smoother Tonight's pick",
 "id": "u110-2026-11",
 "date": "2026-11-22",
 "kind": "fix",
 "was": "Update 11.0",
 "intro": "Swiping Tonight's pick is smooth now.",
 "notes": [
  [
   "Swipe fixed",
   "Swiping Tonight's pick no longer scrolls the page or flashes blue. The next meal slides in with its photo ready"
  ]
 ]
},
{
 "name": "1.11.2 A quick tidy-up",
 "version": "1.11.2",
 "title": "A quick tidy-up",
 "id": "u106-2026-11",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 10.6",
 "intro": "A quick tidy-up: every tab checked, and the numbers lined up.",
 "notes": [
  [
   "Checked everywhere",
   "Every tab was checked on small and large phones, with Bigger text on and off. No errors and nothing cut off"
  ],
  [
   "Neater numbers",
   "Prices and totals line up evenly in Budget, Grocery and Pantry"
  ]
 ]
},
{
 "name": "1.11.1 Little touches",
 "version": "1.11.1",
 "title": "Little touches",
 "id": "u105-2026-11",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 10.5",
 "intro": "Little touches on the Recipes tab, and a new cover for the book.",
 "notes": [
  [
   "Weather in the greeting",
   "The weather sits right after Good evening, so everything starts higher"
  ],
  [
   "Tonight's pick",
   "The photo fades in softly. Swipe it left for another idea, and Let's make it opens the recipe straight away"
  ],
  [
   "Tidier buttons",
   "The action buttons are the same size with one-line labels, and fine gold lines divide the sections"
  ],
  [
   "The book's new cover",
   "The cookbook now opens on the OUR KITCHEN page, with the bookmark ribbon on it"
  ]
 ]
},
{
 "name": "1.11 Bookmarks",
 "version": "1.11",
 "title": "Bookmarks",
 "id": "u104-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 10.4",
 "intro": "Ribbon bookmarks for our book.",
 "notes": [
  [
   "Ribbon bookmarks",
   "Tap the little ribbon at the top of any book page to mark it. The Contents card lists your bookmarks, and the ribbon on the cover jumps to the latest one"
  ]
 ]
},
{
 "name": "1.10 The scrapbook cookbook",
 "version": "1.10",
 "title": "The scrapbook cookbook",
 "id": "u103-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 10.3",
 "intro": "The cookbook becomes our scrapbook.",
 "notes": [
  [
   "The cover",
   "The book now opens on the same cover as the welcome screen, with Swipe to open the book at the bottom"
  ],
  [
   "Title page",
   "OUR KITCHEN and Corey ♥ Faith sit perfectly in the middle"
  ],
  [
   "Pages stay still",
   "Only pages with more to read scroll up and down. The cover, the title page and any page that fits stay put"
  ],
  [
   "A scrapbook cookbook",
   "Every page is cream paper now, with taped photos, chapter colours and tabs, a handwritten contents card and little stickers"
  ],
  [
   "Our notes in the margins",
   "Each recipe page shows how often we've cooked it, our hearts and our notes, handwritten. Plus a dedication page and a Cooked together tally"
  ]
 ]
},
{
 "name": "1.9 The cookbook you can hold",
 "version": "1.9",
 "title": "The cookbook you can hold",
 "id": "u102-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 10.2",
 "intro": "Our Kitchen is now a cookbook we can hold. Tap the little gold book at the top left of Home.",
 "notes": [
  [
   "Our cookbook",
   "A cover, the title page, About this book and a Contents page you can tap, then every dish chapter by chapter in the same order as Home, Acura's chapter last and a back page"
  ],
  [
   "Like holding a book",
   "It fills the screen on real-looking paper and turns from the first page to the last as your finger moves: right to left for the next page, left to right to go back. The small × closes it"
  ],
  [
   "Swipes in the app",
   "Swiping between recipes in the app stays within their category, as before"
  ]
 ]
},
{
 "name": "1.8.1 Small fixes",
 "version": "1.8.1",
 "title": "Small fixes",
 "id": "u101-2026-11",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 10.1",
 "intro": "Two small fixes: scratch cards stay put, and nothing gets cut off.",
 "notes": [
  [
   "Scratch cards stay put",
   "Switching Basic, Classic and Fancy no longer reveals a scratch card you haven't scratched, on recipes or Acura's treats"
  ],
  [
   "Nothing cut off",
   "Long words and titles wrap neatly on narrow screens, with Bigger text on or off, and long recipe names keep clear of the photo"
  ]
 ]
},
{
 "name": "1.8 A real cookbook",
 "version": "1.8",
 "title": "A real cookbook",
 "id": "u10-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 10",
 "intro": "Our Kitchen now looks and turns like a real cookbook.",
 "notes": [
  [
   "Real paper",
   "Warm cream pages with a soft fibre texture, a gentle shadow at the spine and slightly darker edges"
  ],
  [
   "Chapters",
   "Each category opens on its own chapter page. Swipe from it straight into the first recipe, and back"
  ],
  [
   "Little flourishes",
   "Gold ornamental rules, a drop cap on every recipe and photos framed like printed plates"
  ],
  [
   "Smoother page turns",
   "The page follows your finger and shades as it lifts, then settles quickly"
  ]
 ]
},
{
 "name": "1.7 Edit and delete recipes",
 "version": "1.7",
 "title": "Edit and delete recipes",
 "id": "u93-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 9.3",
 "intro": "Edit and delete recipes, a calmer start, and steady photos when we switch levels.",
 "notes": [
  [
   "Edit recipe",
   "Hold a recipe card (or tap More on the recipe) and choose Edit recipe. Change the name, amounts, ingredients and steps, add or remove lines, even the Basic and Fancy extras. Your grocery list, pantry, ticks and costs follow along, and Reset to original puts it back as written"
  ],
  [
   "Delete meal",
   "In the same menu, at the bottom. A meal from the book leaves every list, the wheel and plans, and Settings → Deleted recipes brings it back. Your own recipes are removed for good"
  ],
  [
   "Smoother start",
   "No more flash when the app opens: the opening screen matches the launch picture, and the weather fills in without nudging the page"
  ],
  [
   "Steady photos",
   "Switching Basic, Classic and Fancy only changes what changes. The photo and your place on the page stay put"
  ]
 ]
},
{
 "name": "1.6.1 Pantry buttons fixed",
 "version": "1.6.1",
 "title": "Pantry buttons fixed",
 "id": "u92-2026-11",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 9.2",
 "intro": "The pantry buttons work again. Everything we saved is still here.",
 "notes": [
  [
   "Pantry fixed",
   "Lots, Have, Low and Out respond again on every pantry item (version 1.5 broke them by mistake). Running out still adds the item to the grocery list."
  ],
  [
   "Acura's status bar",
   "On the iPhone the strip at the very top now turns brown on Acura's tab too, instead of staying blue."
  ]
 ]
},
{
 "name": "1.6 Past updates and scratch cards",
 "version": "1.6",
 "title": "Past updates and scratch cards",
 "id": "u91-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 9.1",
 "intro": "Every past update in one place, a scratch card for recipes we haven’t tried yet, and a little tidy-up. Everything we saved is still here.",
 "notes": [
  [
   "Past updates",
   "What’s new now keeps every update. Tap “Past updates” at the bottom to read any of them, right from the first."
  ],
  [
   "First-time scratch card",
   "On a recipe we've never made, scratch the little gold card with a finger to reveal a fun fact about the dish. Acura’s treats have one about dog nutrition. The card goes away once we've cooked it."
  ],
  [
   "No doubles",
   "Three things from 1.5 repeated what the app already did, so they're folded back in. The dice is gone (Spin the wheel and Surprise me already pick a random dinner). The faint season mark on Home is gone too, because the seasonal layer (snow, the October pumpkin, Valentine’s hearts) is our one season touch. And the 10, 25 and 50 dinner badge now lives in Badges on the Us tab, with its little note like before."
  ]
 ]
},
{
 "name": "1.5 Basic, Classic and Fancy",
 "version": "1.5",
 "title": "Basic, Classic and Fancy",
 "id": "u9-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 9",
 "intro": "Every recipe now comes in Basic, Classic and Fancy, plus swipe to turn the page, a louder timer and a few small keepsakes.",
 "notes": [
  [
   "Basic, Classic and Fancy",
   "Every recipe (Acura’s too) has three levels: Basic keeps the essentials, Classic is the recipe as written, and Fancy dresses it up. The ingredients, steps, grocery list and cost ($ / $$ / $$$) all follow the level, and each recipe remembers the last one we used."
  ],
  [
   "Make it with what I’ve got",
   "One tap picks the highest level the pantry covers. If we're out of a seasoning, a backup or “skip it” shows right under it, and a small i next to key ingredients explains why they matter."
  ],
  [
   "Fancy night",
   "Mark a recipe as Fancy night and it opens on Fancy with plating tips. There's a quick “how was it” note for each level."
  ],
  [
   "Turn the page",
   "On a recipe, swipe left for the next one in its category and right for the one before. A dice picks a random recipe, the gold ribbon on Home reopens the last page we were on, and a “Cooked ♥” stamp shows how many times we've made it."
  ],
  [
   "A louder timer",
   "The alarm keeps ringing until we tap Stop. Choose Bell, Kitchen ding, Chimes or Soft melody in Settings, or tap “Alarm” in cook mode."
  ],
  [
   "Us and Acura",
   "Pick “our dish” with an optional yearly reminder. Quiet badges at 10, 25 and 50 dinners and a faint seasonal touch on Home. Acura’s paw of approval puts her favourite treats first, and the status bar is brown on her tab, like her header."
  ],
  [
   "Recipe check",
   "All 21 recipes were checked: a missing pinch of salt added in two, the broccoli cheddar soup saves cheese for the top, and four cost totals now match their price lists."
  ]
 ]
},
{
 "name": "1.4.2 Quiet updates",
 "version": "1.4.2",
 "title": "Quiet updates",
 "id": "u82",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 8.2",
 "intro": "New versions of the app now arrive quietly, never in front of us.",
 "notes": [
  [
   "Smoother updates",
   "The app now updates itself only while it’s in the background, so it never reloads in front of you when you open it or come back to it"
  ]
 ]
},
{
 "name": "1.4.1 A steadier launch screen",
 "version": "1.4.1",
 "title": "A steadier launch screen",
 "id": "u81",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 8.1",
 "intro": "The launch screen holds still.",
 "notes": [
  [
   "Steady splash",
   "With Bigger text on, the Our Kitchen title on the launch screen no longer jumps from small to big"
  ]
 ]
},
{
 "name": "1.4 Backup and a solid status bar",
 "version": "1.4",
 "title": "Backup and a solid status bar",
 "id": "u8",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 8",
 "intro": "A solid status bar, and a complete backup of everything we've saved.",
 "notes": [
  [
   "A solid status bar",
   "If we add the app to the Home Screen again, the top of the screen becomes a solid bar in the header colour and the tabs reach the bottom edge. The old layout stays exactly as it was until we do."
  ],
  [
   "Backup and restore",
   "Settings → Backup saves everything, photos too, to one file. A fresh install can restore it right from the welcome screen, exactly as it was."
  ]
 ]
},
{
 "name": "1.3 Plan the week",
 "version": "1.3",
 "title": "Plan the week",
 "id": "u7-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 7",
 "intro": "Plan the week, remember prices, surprise each other with mystery meals, and lots of small things for the two of us.",
 "notes": [
  [
   "Recipes and ideas",
   "Filters now has Ready to make now, which shows only what the pantry covers. More ideas gets Surprise me (pick the time, budget and mood), Fridge clear (with Friday reminders on Home), In season (Ontario produce this month) and soup nudges on cold or rainy days."
  ],
  [
   "Cooking",
   "Cook mode shows a small preview of the next step and our notes. The swap button covers many more ingredients, all within our food rules, and “Acura’s share” on each recipe lists the plain bits she can have."
  ],
  [
   "Notes",
   "Our notes on each recipe show who last changed them and when, and they appear in cook mode too."
  ],
  [
   "Grocery",
   "Aisles follow a No Frills walk. Plan the week turns into one merged shopping list. Staples is our everyday list, added again in one tap. Receipts remember every price and point out big jumps."
  ],
  [
   "Home",
   "Tomorrow’s planned dinner reminds us what to thaw, tonight’s plan has a Prep ahead list, and thank-you notes pop up for the other person."
  ],
  [
   "Us",
   "A mystery meal, a Thank-you jar, a monthly Date-in menu, and Places we love (with the closest recipe to make at home). Rate dinners together in secret, print a keepsake cookbook, and earn six new badges."
  ],
  [
   "Acura",
   "Ask “Can Acura eat this?” and keep a dated photo wall of her."
  ]
 ]
},
{
 "name": "1.2.4 Tabs that answer the first tap",
 "version": "1.2.4",
 "title": "Tabs that answer the first tap",
 "id": "u61",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 6.1",
 "intro": "Every tab answers the very first tap.",
 "notes": [
  [
   "Tabs that answer",
   "Every tab is fully tappable again (the very bottom of the screen on newer iPhones ignores taps). The tab icons are bigger, and the welcome card runs edge to edge."
  ]
 ]
},
{
 "name": "1.2.3 A better iPhone fit",
 "version": "1.2.3",
 "title": "A better iPhone fit",
 "id": "u6",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 6",
 "intro": "A better fit on the iPhone and a calmer screen.",
 "notes": [
  [
   "A better iPhone fit",
   "The tab bar sits in a middle spot with no switch needed, and there's a launch screen instead of a black flash."
  ],
  [
   "A calmer screen",
   "Tapping no longer replays the page animation. Each page keeps its scroll position, search updates smoothly, and the spin wheel spins properly the second time."
  ]
 ]
},
{
 "name": "1.2.2 A taller tab bar",
 "version": "1.2.2",
 "title": "A taller tab bar",
 "id": "u5",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 5",
 "intro": "A first try at a taller tab bar. Version 1.2.3 replaced it.",
 "notes": [
  [
   "A taller tab bar",
   "The tab bar stretched all the way to the bottom edge, with a switch in Settings to turn it off. It sat too low on the phone, so 1.2.3 replaced it."
  ]
 ]
},
{
 "name": "1.2.1 Gliding sheets",
 "version": "1.2.1",
 "title": "Gliding sheets",
 "id": "u4",
 "date": "2026-11-16",
 "kind": "fix",
 "was": "Update 4",
 "intro": "Pop-up sheets glide, and the Home Screen app gets its first iPhone fit.",
 "notes": [
  [
   "Gliding sheets",
   "Pop-up sheets glide up and down with a little gap at the top, and tapping no longer bounces or flashes."
  ],
  [
   "A first iPhone fit",
   "On the Home Screen app the tab bar sits flush at the bottom and the header is flat. Acura’s treat jar now updates in place."
  ]
 ]
},
{
 "name": "1.2 The Us tab and Acura's Kitchen",
 "version": "1.2",
 "title": "The Us tab and Acura's Kitchen",
 "id": "u3-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 3",
 "intro": "Ten new dinners, a tab just for the two of us, a kitchen for Acura, and a smoother app all round.",
 "notes": [
  [
   "Smoother all round",
   "Sheets slide down to close, swipe from the left edge to go back, and pull down on Home to refresh. Each tab remembers where we were, long-pressing a recipe gives quick actions, and updates install by themselves."
  ],
  [
   "Home",
   "Tonight’s plan has a start-cooking time. There's a spin the wheel for dinner, our top four favourites as photo tiles, recently cooked, a recipe of the week and leftover reminders."
  ],
  [
   "Cooking",
   "Count ingredients down in the pantry right from a step, and tap “We’re out” on any ingredient. Two dishes can be timed to finish together, timers have chimes, there's a kitchen playlist, and the first time we make something we get confetti."
  ],
  [
   "Grocery",
   "The list follows the No Frills aisles. Swipe to tick or delete. Shop together shows a running total and splits the list between us."
  ],
  [
   "A tab for the two of us",
   "A new Us tab with a cooking streak, badges, who cooked, rating dinners together, taste tests, who’s on dishes, a dessert wish jar, a date-night countdown, our signature dish, nicknames, love stamps on photos, flashbacks and a year in review."
  ],
  [
   "Acura’s Kitchen",
   "Six vet-safe homemade dog treats with a bake mode, a treat jar with “good until” dates, a daily treat calculator and a safety guide."
  ],
  [
   "New recipes",
   "Ten new dinners: teriyaki chicken bowls, orange chicken, beef lasagna, spaghetti & meatballs, shepherd’s pie, beef & broccoli, Philly cheesesteaks, garlic butter shrimp, chicken lo mein and beef stew."
  ]
 ]
},
{
 "name": "1.1 Cooking help and a smarter list",
 "version": "1.1",
 "title": "Cooking help and a smarter list",
 "id": "u2-2026-11",
 "date": "2026-11-16",
 "kind": "feature",
 "was": "Update 2",
 "intro": "Help while we cook, a grocery list that learns from receipts, and the first pages of our story.",
 "notes": [
  [
   "Cooking",
   "Each step now shows the amounts it uses, right inside it. “Start cooking by” tells us when to begin to eat on time. Hands-free mode and read-aloud keep sticky fingers off the screen, we can cook two dishes at once, and Date Night recipes open in a candle-lit cook mode."
  ],
  [
   "Grocery",
   "Add a recipe and only what the pantry is missing goes on the list. Duplicates merge, and there's an estimated total for the trip. Scan a receipt to stock the pantry, tick the list off, log what we spent and learn real prices."
  ],
  [
   "Ideas",
   "A mood picker, Use it up and Haven’t made in a while help when we can't decide. London weather picks suggest a dinner for the day, and we can see whose turn it is to pick. Search works by ingredient (“chicken + rice”), and there's a wish list for meals we'd like to try."
  ],
  [
   "Us",
   "Our story is a timeline of every dinner we've cooked, with a monthly recap, milestones, who cooked it, reactions and love notes on recipes. Mom's soup comes with its family story."
  ],
  [
   "Handy extras",
   "Swap ideas, reheat and make-ahead tips, and a gear list. Switch between cups and grams and between °C and °F. Guest mode, use-by dates in the pantry, a freezer list, printing a recipe and undo. Snow falls on Home until February. The budget no longer counts a dinner twice once its receipt is scanned."
  ]
 ]
},
{
 "name": "1.0 Our Kitchen opens",
 "version": "1.0",
 "title": "Our Kitchen opens",
 "id": "u1",
 "date": "2026-11-16",
 "kind": "major",
 "was": "Update 1",
 "intro": "The very first version: our own cookbook, ready on the Home Screen.",
 "notes": [
  [
   "Our own cookbook",
   "Our Kitchen is a cookbook app made just for the two of us. It lives on the Home Screen and works with no signal, so it's there in the kitchen even when the Wi-Fi isn't."
  ],
  [
   "The first recipes",
   "It opened with Mom’s Famous Potato Soup, then ten more dinners across chicken, pasta, beef, steak, seafood, takeout at home and soup."
  ]
 ]
}
] /* UPDATES:END */;
const APP_UPDATE = UPDATES[0].name;
const WHATSNEW_ID = UPDATES[0].id;
const updDate = (d) => new Date(d + 'T12:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
const KIND_LABEL = { major: 'A big update', feature: 'New things', fix: 'Fixes and polish' };
const metaHTML = (u) => `<p class="pu-meta">${esc(KIND_LABEL[u.kind] || '')}${u.was ? ` · earlier called “${esc(u.was)}”` : ''}</p>`;
const notesHTML = (u) => `<div class="wnlist">${u.notes.map(([h, t]) => `<div><h4>${esc(h)}</h4><p>${esc(t)}</p></div>`).join('')}</div>`;
function whatsNewCard() {
  if (state.seenWhatsNew === WHATSNEW_ID) return '';
  return `<div class="wn"><div class="wn-k">NEW IN OUR KITCHEN · ${esc(UPDATES[0].version)}<button class="x" id="wnX" aria-label="Dismiss">×</button></div>
    <p>${esc(UPDATES[0].intro)}</p>
    <div class="btnrow" style="margin-top:10px"><button class="btn sm ghost" id="wnMore">See what's new</button><button class="btn sm gold" id="wnOk">Got it ♥</button></div></div>`;
}
function openWhatsNew() {
  const u = UPDATES[0];
  openSheet(`<h2>What's new</h2><p class="sub">Version ${esc(u.name)} · ${updDate(u.date)} · everything you had saved stays exactly as it was.</p>
    ${notesHTML(u)}
    <div class="foot"><button class="btn primary" data-close>Lovely</button></div>
    <button class="linkbtn pastlink" id="wnPast">Past updates</button>`, (b) => { $('#wnPast', b).onclick = openPastUpdates; });
  if (state.seenWhatsNew !== WHATSNEW_ID) { state.seenWhatsNew = WHATSNEW_ID; save(); }
}
// every update as a one-line row (name + date) that opens in place on tap; the sheet swaps its content, no new layer
function openPastUpdates() {
  openSheet(`<h2>Past updates</h2><p class="sub">Every version of Our Kitchen, newest first. Tap one to read it. The number tells you the size: 1.0, 2.0 and 3.0 are the big ones, 1.x and 2.x add new things, and a third number (like 1.4.1) is a fix.</p>
    <div class="pastlist">${UPDATES.map((u) => `<details class="pu"><summary><b>${esc(u.name)}</b><span>${updDate(u.date)}</span><i aria-hidden="true">${svg('chevR')}</i></summary><p class="pu-in">${esc(u.intro)}</p>${metaHTML(u)}${notesHTML(u)}</details>`).join('')}</div>
    <div class="foot"><button class="btn" id="puBack">Latest</button><button class="btn primary" data-close>Done</button></div>`, (b) => { $('#puBack', b).onclick = openWhatsNew; });
}

// ---------------------------------------------------------------- settings: sounds & extras
function settingsExtrasHTML() {
  const st = state.settings;
  const vol = Math.round((st.volume > 0 ? st.volume : 1) * 100);
  return `<div class="setgroup"><div class="sec-title">Sounds</div>
      <label class="setrow"><span class="l"><b>Gentle sounds</b><span>Soft clicks on taps, a wooden spoon on a tick, a jar lid on a sauce and a page flutter on a chapter</span></span><span class="switch"><input type="checkbox" id="sndT" ${st.sounds ? 'checked' : ''}><i></i></span></label>
      <div class="setrow"><span class="l"><b>Volume</b><span>For the alarm and the gentle sounds</span></span><span class="volwrap"><input type="range" id="volR" min="20" max="100" step="10" value="${vol}" aria-label="Volume"><output id="volO">${vol}%</output></span></div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Timer alarm</b><span>Tap one to hear it. It rings loud until you tap Stop. On iPhone it only sounds while Our Kitchen is open on screen.</span></span></div>
      <div class="chimes" id="chimeSeg">${Object.entries(CHIMES).map(([k, [n]]) => `<button data-ch="${k}" class="${(st.chime || 'bell') === k ? 'on' : ''}">${svg('speaker')}${esc(n)}</button>`).join('')}</div>
    </div>
    <div class="setgroup"><div class="sec-title">Home &amp; launch</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Open the app on</b><span>Where we land when the app starts from the home screen</span></span></div>
      <div class="segtext seg4" id="startSeg">${[['home', 'Home'], ['pantry', 'Pantry'], ['grocery', 'Grocery'], ['planner', 'Planner']].map(([k, l]) => `<button data-st="${k}" class="${(st.startTab || 'home') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <label class="setrow"><span class="l"><b>London weather</b><span>The temperature beside the welcome line</span></span><span class="switch"><input type="checkbox" id="wxT" ${st.showWeather !== false ? 'checked' : ''}><i></i></span></label>
    </div>
    <div class="setgroup"><div class="sec-title">Cooking</div>
      <div class="setrow" style="border:0;padding-bottom:0"><span class="l"><b>Start recipes on</b><span>Until we pick a level on a recipe; it remembers after that</span></span></div>
      <div class="segtext" id="defLvSeg">${RLEVELS.map(([k, l]) => `<button data-dl="${k}" class="${(st.defLevel || 'classic') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <label class="setrow"><span class="l"><b>Prep screen first</b><span>Every ingredient as a bowl to get ready before step 1</span></span><span class="switch"><input type="checkbox" id="miseT" ${st.mise !== false ? 'checked' : ''}><i></i></span></label>
      <label class="setrow"><span class="l"><b>Keep screen awake</b><span>While Cook mode is open</span></span><span class="switch"><input type="checkbox" id="awkT" ${st.awake !== false ? 'checked' : ''}><i></i></span></label>
      <div class="setrow"><span class="l"><b>Usual dinner time</b><span>For “Start cooking by” on tonight’s plan</span></span><input class="numin" id="dinT" aria-label="Usual dinner time" type="time" style="width:auto" value="${esc(st.dinnerAt || '18:30')}"></div>
      <div class="setrow"><span class="l"><b>Kitchen playlist</b><span>${st.playlist ? 'Our own link is saved' : 'Spotify or Apple Music'}</span></span><button class="btn sm ghost" id="plBtn">${st.playlist ? 'Change' : 'Set up'}</button></div>
      <label class="setrow"><span class="l"><b>Shake to undo</b><span>Shake the phone to undo the last change${typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function' ? ' (iPhone asks for motion access)' : ''}</span></span><span class="switch"><input type="checkbox" id="shkT" ${st.shake ? 'checked' : ''}><i></i></span></label>
    </div>`;
}
function bindSettingsExtras() {
  const st = state.settings;
  $('#sndT').onchange = (e) => { st.sounds = e.target.checked; save(); if (st.sounds) { actx(); tone(1900, 0, 0.05, 0.06); } };
  $$('#chimeSeg button').forEach((b) => (b.onclick = () => { st.chime = b.dataset.ch; save(); actx(); playChime(st.chime); $$('#chimeSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#shkT').onchange = (e) => {
    if (!e.target.checked) { st.shake = false; save(); window.removeEventListener('devicemotion', onMotion); shakeOn = false; return; }
    enableShake(true).then((ok) => { if (ok) { st.shake = true; save(); toast('Shake to undo is on'); } else { e.target.checked = false; st.shake = false; save(); toast('Motion access was not allowed — the Undo button still works'); } });
  };
  $('#seaT').onchange = (e) => { st.seasonal = e.target.checked; save(); applySeason(); };
  $('#volR').oninput = (e) => { $('#volO').textContent = e.target.value + '%'; };
  $('#volR').onchange = (e) => { st.volume = Math.max(0.2, Math.min(1, e.target.value / 100)); save(); actx(); playChime(st.chime || 'bell'); };
  $$('#defLvSeg button').forEach((b) => (b.onclick = () => { st.defLevel = b.dataset.dl; save(); $$('#defLvSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#awkT').onchange = (e) => { st.awake = e.target.checked; save(); };
  $('#miseT').onchange = (e) => { st.mise = e.target.checked; save(); };
  $$('[data-hand]').forEach((b) => (b.onclick = () => { const [n, k] = b.dataset.hand.split(':'); st.hands = { ...(st.hands || {}), [n]: k }; save(); $$(`[data-hand^="${n}:"]`).forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#dinT').onchange = (e) => { if (e.target.value) { st.dinnerAt = e.target.value; save(); toast('Saved'); } };
  $('#plBtn').onclick = openPlaylist;
  $$('#startSeg button').forEach((b) => (b.onclick = () => { st.startTab = b.dataset.st; save(); $$('#startSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#wxT').onchange = (e) => { st.showWeather = e.target.checked; save(); };
}
// 2.4 settings for the shelves: each choice is saved as a setting AND set as the remembered view, so it takes effect now
function bindShelfSettings() {
  const st = state.settings;
  $$('#gsortSeg button').forEach((b) => (b.onclick = () => { st.grocerySort = b.dataset.gs; save(); $$('#gsortSeg button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('[data-sv]').forEach((b) => (b.onclick = () => {
    const [k, v] = b.dataset.sv.split(':');
    if (k === 'pantry') st.pantryView = v; else { st[{ spice: 'spiceView', pspice: 'pantrySpiceView', sauce: 'sauceView' }[k]] = v; setViewPref(k, v); }
    save(); $$('[data-sv^="' + k + ':"]').forEach((x) => x.classList.toggle('on', x === b));
  }));
  $('#lowT').onchange = (e) => { st.lowBadge = e.target.checked; save(); updateBadge(); };
}

// ---------------------------------------------------------------- the 2.0 update: Spice Rack and Sauce Shelf (#4, #26, #45, #50–52)
// The art is drawn once in the concept's style (art20/items.py → assets/shelf/*.webp): glass jars on a tiered wooden
// rack and squeeze bottles, all one size, in a fridge-door bin. Each jar or bottle is a button; tapping tips it and
// pops the lid (#45), then its card slides up. Sauce data is recipes/sauces.json, rebuilt by build_index.py from the
// recipes, so the amounts always match the dinner the sauce comes from.
let SAUCES = null;
async function loadSauces() { try { SAUCES = await (await fetch('recipes/sauces.json')).json(); } catch (e) { SAUCES = null; } }
const sauceById = (id) => (SAUCES ? SAUCES.sauces.find((x) => x.id === id) : null);
const HOME_SAUCES = ['ranch', 'honey-garlic', 'teriyaki', 'bbq', 'garlic-lime-crema'];
const SHELF = 'assets/shelf/';
// rack slots in the rack art's own units (366 × 290): four jars a tier, two tiers
const RACK_X = [79.2, 157.4, 235.6, 313.8].map((c) => c - 36 - 14); const RACK_Y = [304 - 106 - 180, 438 - 106 - 180];
const BIN_X = [66.8, 131.7, 196.5, 261.3, 326.2].map((c) => c - 32 - 16);
const pct = (v, of) => (v / of * 100).toFixed(3) + '%';
function blendJarsAll() { return visibleRecipes().filter((r) => r.category === 'spice-blends').sort((a, b) => a.num - b.num); }
function blendJars() { return visibleRecipes().filter((r) => r.category === 'spice-blends').sort((a, b) => a.num - b.num).slice(0, 8); }
function jarBtn(r, i) {
  const n = pad2(r.num);
  return `<button class="jar" data-blend="${r.id}" aria-label="${esc(r.title)}" style="left:${pct(RACK_X[i % 4], 366)};top:${pct(RACK_Y[Math.floor(i / 4)], 290)}">
    <img class="jb" src="${SHELF}jar-${n}.webp" alt="" decoding="async"><img class="jc" src="${SHELF}jarcap-${n}.webp" alt="" decoding="async"></button>`;
}
function bottleBtn(s, i) {
  return `<button class="bottle" data-sauce="${s.id}" aria-label="${esc(s.name)}" style="left:${pct(BIN_X[i], 362)}">
    <img class="bb" src="${SHELF}bottle-${s.id}.webp" alt="" decoding="async"><img class="bc" src="${SHELF}cap-${s.id}.webp" alt="" decoding="async"></button>`;
}
function binHTML(list) { return `<div class="bin"><img class="bk" src="${SHELF}bin-back.webp" alt="" decoding="async">${list.map(bottleBtn).join('')}<img class="bk front" src="${SHELF}bin-front.webp" alt="" decoding="async"></div>`; }
// round 2 #1: one spot for the real wooden spice rack and the fridge-door sauces (Spice Blends is no longer also a Categories tile)
// 2.4 fix: one pair of links to ALL spices and ALL sauces, used wherever they belong (Home, Pantry, a fallback when the
// Home section is hidden in Arrange Home). Display only — nothing saved changes.
const shelfTiles = () => { const nb = blendJarsAll().length; const ns = Object.values(pantryCatalog()).filter((x) => window.PantryArt.group(x.name, x.cat) === 'spices').length; const nc = SAUCES ? SAUCES.sauces.length : 0;
  return `<nav class="shelfnav hubtiles" aria-label="Spices and sauces"><a class="hubtile" href="#/spices"><i>${svg('jar')}</i><b>All spices</b><small>${nb} blends · ${ns} spices</small></a><a class="hubtile" href="#/sauces"><i>${svg('jar')}</i><b>All sauces</b><small>${nc} sauces &amp; dips</small></a></nav>`; };
const shelfNavHTML = (pantry) => `<nav class="shelfnav${pantry ? ' three' : ''}" aria-label="Spices and sauces">${pantry ? `<a class="chip" href="#/pantry/spices">${svg('pantry')}Spice rack<span>›</span></a>` : ''}<a class="chip" href="#/spices">${svg('jar')}All spices<span>›</span></a><a class="chip" href="#/sauces">${svg('jar')}All sauces<span>›</span></a></nav>`;
function spiceSauceHTML() {
  const jars = blendJars(); const list = SAUCES ? HOME_SAUCES.map(sauceById).filter(Boolean) : []; const som = SAUCES ? sauceOfMonth() : null;
  if (!jars.length && !list.length) return '';
  return `<div class="sec shelfsec" id="spiceSec"><div class="sec-title">Spice rack &amp; sauces</div>${shelfTiles()}
    ${jars.length ? `<div class="rack"><img class="rk" src="${SHELF}rack-back.webp" alt="" decoding="async">${jars.map(jarBtn).join('')}<img class="rk front" src="${SHELF}rack-front.webp" alt="" decoding="async"></div>` : ''}${list.length ? binHTML(list) : ''}
    <div class="shelflinks">${jars.length ? `<a href="#/c/spice-blends">${blendJarsAll().length} blend recipes ›</a><a href="#/wheel">The spice wheel ›</a>` : ''}${som ? `<a href="#/sauce/${som.id}">Sauce of the month: ${esc(som.name)} ›</a>` : ''}</div></div>`;
}
// #45: tip the jar or bottle and pop its lid, then open the card (straight away in Calm mode / Reduce Motion)
function popThen(btn, fn) {
  if (reducedMotion() || btn.classList.contains('pop')) { fn(); return; }
  btn.classList.add('pop'); setTimeout(fn, 320); setTimeout(() => btn.classList.remove('pop'), 900);
}
function bindShelves(root) {
  $$('[data-blend]', root).forEach((b) => (b.onclick = () => popThen(b, () => openBlendCard(b.dataset.blend))));
  $$('[data-sauce]', root).forEach((b) => (b.onclick = () => popThen(b, () => openSauceCard(b.dataset.sauce))));
}
const usedRow = (ids) => { const rs = ids.map(summary).filter((r) => r && !state.hidden[r.id] && !state.deleted[r.id]); return rs.length ? `<div class="hrow">${rs.map(miniCard).join('')}</div>` : ''; };
async function openBlendCard(id) {
  const r = await getRecipe(id); if (!r) return;
  const used = (r.pairs || []).map((p) => p[0]);
  openSheet(`<div class="qcard"><div class="qk">Spice Rack · ${esc(recipeLabel(summary(id)))}</div><h2 class="qt">${esc(r.title)}</h2>${r.subtitle ? `<p class="qs">${esc(r.subtitle)}</p>` : ''}
    <div class="qsec">What goes in</div><ul class="qings">${r.groups.flatMap((g) => g.items).map((it) => `<li>${ingLine(it, 1, false)}</li>`).join('')}</ul>
    <div class="qsec">How to make it</div><ol class="qsteps">${r.steps.map((st) => `<li>${tx(st.text)}</li>`).join('')}</ol>
    ${used.length ? `<div class="qsec">Used in</div>${usedRow(used)}` : ''}
    <a class="btn primary block" href="#/r/${id}" style="margin-top:14px">Open the full recipe</a></div>`, (el) => $$('a', el).forEach((a) => a.addEventListener('click', () => closeSheet(true))));
}
function sauceBody(s, lv) {
  const note = lv === 'basic' ? s.basic : lv === 'fancy' ? s.fancy : '';
  return `<div class="segtext qlv" role="group" aria-label="Level">${RLEVELS.map(([k, l]) => `<button data-sl="${k}" class="${lv === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${note ? `<p class="qnote"><b>${LEVEL_NAME[lv]}:</b> ${esc(note)}</p>` : ''}
    ${jarChips(s)}<div class="qsec">What goes in<span>${sauceJar(s.id) && sauceMl(s) ? `Fills a ${sauceJar(s.id)} ml jar` : esc(s.makes)}</span></div><ul class="qings">${s.items.map((it) => `<li>${ingLine(it, sauceJar(s.id) && sauceMl(s) ? sauceJar(s.id) / sauceMl(s) : 1, false)}</li>`).join('')}</ul>
    <div class="qsec">How to make it</div><ol class="qsteps">${s.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
    <div class="qsec">How long it keeps</div><p class="qkeep">Fridge: <b>${esc(s.keeps.fridge)}</b> · Freezer: <b>${s.keeps.freezer ? esc(s.keeps.freezer) : 'no'}</b>${s.keeps.tip ? `<br><span>${esc(s.keeps.tip)}</span>` : ''}</p>
    ${s.used.length ? `<div class="qsec">Used in</div>${usedRow(s.used)}` : ''}${s.goes.length ? `<div class="qsec">Great with</div>${usedRow(s.goes)}` : ''}`;
}
const sauceLv = (id) => (state.sauceLv && state.sauceLv[id]) || (state.settings.defLevel || 'classic');
function setSauceLv(id, lv) { if (!state.sauceLv) state.sauceLv = {}; if (lv === 'classic') delete state.sauceLv[id]; else state.sauceLv[id] = lv; save(); }
function openSauceCard(id) {
  const s = sauceById(id); if (!s) return;
  kSound('lid');
  const fam = (SAUCES.families.find((f) => f[0] === s.family) || [, ''])[1];
  const draw = (el) => {
    $('.qbody', el).innerHTML = sauceBody(s, sauceLv(id));
    $$('[data-sl]', el).forEach((b) => (b.onclick = () => { setSauceLv(id, b.dataset.sl); draw(el); }));
    bindJarChips(el, s, () => draw(el));
    $$('a', el).forEach((a) => a.addEventListener('click', () => closeSheet(true)));
  };
  openSheet(`<div class="qcard"><div class="qk">Sauce Shelf · ${esc(fam)}</div><h2 class="qt">${esc(s.name)}</h2><div class="qbody"></div>
    <a class="btn ghost block" href="#/sauce/${id}" style="margin-top:14px">Open the sauce page</a></div>`, draw);
}
function viewSauces() {
  setTop({ title: 'SAUCE SHELF', back: '#/' });
  if (!SAUCES) { render('<div class="wrap"><div class="empty">The Sauce Shelf could not load. Reopen the app to try again.</div></div>'); return; }
  const fams = SAUCES.families.map(([k, n]) => [k, n, SAUCES.sauces.filter((s) => s.family === k)]).filter((f) => f[2].length); const mode = viewPref('sauce', state.settings.sauceView || 'door');
  render(`<div class="wrap sauces"><div class="kicker">From every recipe<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">The Sauce Shelf</h1>
    <p class="lead" style="margin-top:6px">Every sauce, gravy, glaze and dip in our book, each one its own little recipe.</p>
    ${sauceMonthHTML()}
    ${viewSeg('sauce', mode, [['door', 'Fridge door', 'jar'], ['list', 'List', 'checks']])}
    ${jumpChips(fams.map(([k, n, list]) => [k, n, list.length]))}
    ${fams.map(([k, n, list]) => mode === 'door' ? `<div class="sec shelfsec" id="pz-${k}"><div class="sec-title">${esc(n)}<span class="act">${list.length}</span></div>
      ${Array.from({ length: Math.ceil(list.length / 5) }, (_, i) => binHTML(list.slice(i * 5, i * 5 + 5))).join('')}
      <div class="slist">${list.map((s) => `<a href="#/sauce/${s.id}">${esc(s.name)}</a>`).join('')}</div></div>`
      : `<div class="pgroup" id="pz-${k}"><div class="gh">${esc(n)}<span>${list.length}</span></div>${list.map((s) => `<a class="sprow" href="#/sauce/${s.id}"><img class="sr-btl" src="${SHELF}bottle-${s.id}.webp" alt="" decoding="async" loading="lazy"><span><b>${esc(s.name)}</b><small>${s.used.length ? 'In ' + s.used.length + ' recipe' + (s.used.length === 1 ? '' : 's') : esc(s.makes || '')}${s.keeps && s.keeps.fridge ? ' · keeps ' + esc(s.keeps.fridge) : ''}</small></span>${svg('chevR')}</a>`).join('')}</div>`).join('')}</div>`, 'sauces');
  bindShelves($('#view')); bindViewBits(viewSauces);
}
function viewSauce(id) {
  const s = sauceById(id);
  setTop({ title: 'SAUCE SHELF', back: '#/sauces' });
  if (!s) { render('<div class="wrap"><div class="empty">That sauce could not be found.</div></div>'); return; }
  const fam = (SAUCES.families.find((f) => f[0] === s.family) || [, ''])[1];
  const draw = () => {
    render(`<div class="wrap sauce1"><div class="s1head"><button class="bottle solo" data-pop aria-label="${esc(s.name)}"><img class="bb" src="${SHELF}bottle-${s.id}.webp" alt="" decoding="async"><img class="bc" src="${SHELF}cap-${s.id}.webp" alt="" decoding="async"></button>
      <div><div class="kicker">${esc(fam)}<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">${esc(s.name)}</h1><p class="lead" style="margin-top:6px">${esc(s.makes)}</p></div></div>
      <div class="qcard page">${sauceBody(s, sauceLv(id))}</div>${s.keeps ? `<button class="btn ghost block" id="jarBtn" style="margin-top:14px">${svg('jar')}We made a batch · jar label</button>` : ''}</div>`, 'sauce-' + id);
    if ($('#jarBtn')) $('#jarBtn').onclick = () => openJarLabel(s.name, s.keeps, 'sauces');
    $$('[data-sl]').forEach((b) => (b.onclick = () => { setSauceLv(id, b.dataset.sl); draw(); }));
    bindJarChips($('#view'), s, draw);
    const p = $('[data-pop]'); if (p) p.onclick = () => popThen(p, () => {});
  };
  draw(); kSound('lid');
}
// #26: a little jar beside an ingredient group that's one of our sauces or blends; tapping it shows that card here
function quickFor(r, rid, groupName, items) {
  if (SAUCES && groupName) { const s = SAUCES.sauces.find((x) => x.at[rid] === groupName); if (s) return `<button class="qjar" data-qs="${s.id}" aria-label="${esc(s.name)} card">${svg('jar')}</button>`; }
  const bid = SAUCES && SAUCES.blendIn && SAUCES.blendIn[rid] ? SAUCES.blendIn[rid][0] : null;
  if (!bid || !summary(bid)) return '';
  const core = new RegExp(summary(bid).title.replace(/^(Mild|Sweet|All-Purpose)\s+/i, '').replace(/[^\w ]/g, ''), 'i');
  return core.test(groupName || '') || items.some((it) => core.test(it.name)) ? `<button class="qjar" data-qb="${bid}" aria-label="${esc(summary(bid).title)} card">${svg('jar')}</button>` : '';
}
// a dinner our blend goes in but that lists the spices one by one gets one line above the ingredients instead
function blendLine(r, rid) {
  const e = SAUCES && SAUCES.blendIn && SAUCES.blendIn[rid]; const b = e && summary(e[0]);
  if (!b || r.groups.some((g) => quickFor(r, rid, g.name, g.items).includes('data-qb'))) return '';
  return `<button class="qline" data-qb="${b.id}">${svg('jar')}<span>Spice Rack: <b>${esc(b.title)}</b> works here, ${esc(e[1])}</span>${svg('chevR')}</button>`;
}
function bindQuick(root) {
  $$('[data-qs]', root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openSauceCard(b.dataset.qs); }));
  $$('[data-qb]', root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openBlendCard(b.dataset.qb); }));
}

// ---------------------------------------------------------------- the 2.0 update: more on Home (#116, #11, #78, #8, #19, #76, #90, #84, #87, #91, #22, #2)
// 2.0 #79: each of us has a handwriting for notes (picked once in Settings), so we can tell who wrote what without names
const HANDS = [['kalam', 'Neat print'], ['caveat', 'Loopy script'], ['patrick', 'Rounded']];
function handOf(who) { const h = state.settings.hands || {}; return who === 'Faith' ? h.Faith || 'caveat' : who === 'Corey' ? h.Corey || 'kalam' : null; }
const handCls = (who) => (handOf(who) ? ` hw-${handOf(who)}` : '');
// #116: one dinner a month is the cover, the same all month; once we cook it, it wears our photo and the date
function coverPick(dinners, mk = monthKey()) {
  const pool = dinners.filter((r) => r.image && !r.custom).sort((a, b) => (a.id < b.id ? -1 : 1)); if (!pool.length) return null;
  let h = 0; for (const ch of mk + 'our-kitchen') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}
function coverHTML(dinners) {
  const r = coverPick(dinners); if (!r) return '';
  const mk = monthKey(); const month = new Date().toLocaleDateString('en-CA', { month: 'long' });
  const c = cookedEntries(r.id).find((x) => (x.date || '').slice(0, 7) === mk);
  const ph = c && (state.photos[r.id] || []).slice(-1)[0];
  return `<div class="sec cover20"><a class="cv" href="#/r/${r.id}"><span class="cv-im">${ph ? `<img src="${ph.data}" alt="">` : img(r.image, r.title)}</span>
    <span class="cv-mast">Our Kitchen<i>The ${esc(month)} issue</i></span>
    <span class="cv-body">${c ? `<i class="cv-stamp">We made it · ${esc(new Date(c.date + 'T12:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }))}</i>` : '<small>This month’s cover</small>'}<b>${esc(r.title)}</b>${r.subtitle ? `<em>${esc(r.subtitle)}</em>` : ''}</span>
</a></div>`;
}
// #11 + #78: the fridge door: one pinned note either of us can write, and tonight's who's-cooking sign
function doorHTML() {
  const n = state.pinNote; const sg = state.cookSign && state.cookSign.date === todayISO() ? state.cookSign.who : null;
  return `<div class="sec"><div class="door"><button class="pin-note" id="pinNote"><i class="tack"></i>${n && n.text ? `<span class="pn-t${handCls(n.by)}">${esc(n.text)}</span><small>— ${esc(n.by || 'us')}</small>` : '<span class="pn-t pn-empty">Leave a note…</span>'}</button>
    <button class="flipsign ${sg ? 'set' : ''}" id="flipSign" aria-label="Who's cooking tonight"><i class="fs-cord"></i><span class="fs-board"><small>Tonight</small><b>${sg === 'Together' ? 'We’re cooking together' : sg ? `${esc(sg)}’s cooking` : 'Who’s cooking?'}</b></span></button></div></div>`;
}
function openPinNote() {
  const n = state.pinNote || {};
  openSheet(`<h2>Pinned note</h2><p class="sub">It stays on Home until one of you changes it.</p><div class="field"><textarea id="pnT" rows="3" maxlength="120" placeholder="We need eggs! · Love you">${esc(n.text || '')}</textarea></div>
    <div class="foot" style="grid-template-columns:auto 1fr"><button class="btn" id="pnClear">Take it down</button><button class="btn gold" id="pnSave">Pin it</button></div>`, (b) => {
    $('#pnSave', b).onclick = () => { const v = $('#pnT', b).value.trim(); state.pinNote = v ? { text: v, by: state.profile.me || null, at: now() } : null; save(); closeSheet(); viewHome(); };
    $('#pnClear', b).onclick = () => { state.pinNote = null; save(); closeSheet(); viewHome(); };
  });
}
const SIGNS = [null, 'Corey', 'Faith', 'Together'];
// #8: the dinners we made this week, as a film strip
function filmStripHTML() {
  const wk = isoPlus(-6); const days = Object.values(state.cooked).filter((c) => c.date >= wk && c.date <= todayISO() && summary(c.recipeId)).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!days.length) return '';
  return `<div class="sec"><div class="sec-title">Cooked this week<span class="act">${days.length}</span></div><div class="film"><div class="film-row">${days.map((c) => { const s = summary(c.recipeId); return `<a class="frame" href="#/r/${s.id}">${s.image ? img(thumb(s.image), '') : placeholderArt(s)}<small>${esc(new Date(c.date + 'T12:00').toLocaleDateString('en-CA', { weekday: 'short' }))}</small></a>`; }).join('')}</div></div></div>`;
}
// #19 + #76: another way in: by the mood. Each is a page of its own (#/set/:key)
const MOODS = [
  ['weeknight', 'Weeknight', 'Quick and easy', (r) => ((r.tags.occasion || []).includes('weeknight') || r.total <= 35)],
  ['date', 'Date night', 'Something special', (r) => (r.tags.occasion || []).includes('date-night')],
  ['crowd', 'Feed a crowd', '6 or more', (r) => (r.servings || 4) >= 6],
  ['freezer', 'Freezer-ahead', 'Make once, eat twice', (r) => (r.tags.leftovers || []).includes('freezer')],
  ['rainy', 'Rainy day', 'Soups, stews and comfort', (r) => r.category === 'comfort-soups' || (r.tags.occasion || []).includes('comfort-night')],
  ['cheap', 'Cheap & cheerful', 'Our best under $15', (r) => r.cost > 0 && r.cost < 15],
];
function moodList(key) {
  const m = MOODS.find((x) => x[0] === key); if (!m) return [];
  const list = dinnerPool(visibleRecipes()).filter((r) => m[3](r));
  const score = (r) => (state.ratings[r.id] || 0) * 2 + (state.favourites[r.id] ? 3 : 0) + cookedEntries(r.id).length;
  return key === 'cheap' ? list.sort((a, b) => score(b) - score(a) || a.cost - b.cost) : list.sort((a, b) => score(b) - score(a) || a.title.localeCompare(b.title));
}
function moodsHTML() {
  const tiles = MOODS.map(([k, n, sub]) => { const l = moodList(k); return l.length ? [k, n, sub, l] : null; }).filter(Boolean);
  if (!tiles.length) return '';
  const used = new Set(); // 2.4: each mood shows a different dish, not the same picture six times
  return `<div class="sec"><div class="sec-title">By the mood</div><div class="moodgrid">${tiles.map(([k, n, sub, l]) => { const p = l.find((r) => r.image && !used.has(r.image)) || l.find((r) => r.image); if (p) used.add(p.image); return `<a class="mtile" href="#/set/${k}">${p ? img(thumb(p.image), '') : ''}<span><b>${esc(n)}</b><small>${esc(sub)} · ${l.length}</small></span></a>`; }).join('')}</div></div>`;
}
function viewSet(key) {
  const m = MOODS.find((x) => x[0] === key); if (!m) { go('#/'); return; }
  setTop({ title: m[1].toUpperCase(), back: '#/' });
  const l = moodList(key);
  render(`<div class="wrap"><div class="kicker">By the mood<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">${esc(m[1])}</h1><p class="lead hand">${esc(m[2])}.</p>
    ${l.length ? `<div class="rlist" style="margin-top:14px">${l.map(rcard).join('')}</div>` : '<div class="empty">Nothing here yet.</div>'}</div>`);
}
// #90: what's in season in Ontario this month (winter months: from Ontario storage), each with a dinner that uses it
const IN_SEASON = [['apples', 'carrots', 'potatoes', 'onions', 'cabbage', 'squash'], ['apples', 'carrots', 'potatoes', 'onions', 'parsnips', 'squash'], ['apples', 'carrots', 'potatoes', 'onions', 'cabbage'], ['potatoes', 'carrots', 'onions', 'green onions'],
  ['asparagus', 'spinach', 'green onions', 'lettuce'], ['strawberries', 'asparagus', 'peas', 'lettuce', 'green onions'], ['zucchini', 'peas', 'green beans', 'cucumber', 'blueberries', 'corn'], ['corn', 'tomatoes', 'peaches', 'zucchini', 'peppers', 'blueberries'],
  ['apples', 'corn', 'tomatoes', 'peppers', 'squash', 'broccoli'], ['apples', 'squash', 'potatoes', 'carrots', 'broccoli', 'cauliflower'], ['apples', 'squash', 'potatoes', 'carrots', 'cabbage', 'onions'], ['apples', 'potatoes', 'carrots', 'onions', 'squash', 'cabbage']];
function seasonHTML() {
  const mo = new Date().getMonth(); const dinners = dinnerPool(visibleRecipes()); const used = new Set();
  const items = IN_SEASON[mo].map((p) => { const w = p.replace(/s$/, ''); const r = dinners.find((x) => !used.has(x.id) && (x.ingredients || []).some((n) => new RegExp('\\b' + w, 'i').test(n))); if (r) used.add(r.id); return r ? [p, r] : null; }).filter(Boolean);
  if (items.length < 2) return '';
  return `<div class="sec"><div class="sec-title">In season now<span class="act">${[0, 1, 2, 3, 10, 11].includes(mo) ? 'Ontario storage crops' : 'Ontario'}</span></div><div class="hrow inseason">${items.map(([p, r]) => `<a class="isn" href="#/r/${r.id}"><b>${esc(p[0].toUpperCase() + p.slice(1))}</b><small>${esc(r.title)}</small></a>`).join('')}</div></div>`;
}
// #84 + #87: Acura's corner: today's treats as paw prints, with one tap to log another
function pawMeter(given, max = 3) { return `<span class="paws" aria-label="${given} treat${given === 1 ? '' : 's'} today">${Array.from({ length: Math.max(max, given) }, (_, i) => `<i class="${i < given ? 'on' : ''}">${PAW('sm')}</i>`).join('')}</span>`; }
function acuraCornerHTML() {
  const given = ((state.acura || {}).given || {})[todayISO()] || 0;
  return `<div class="sec"><div class="acorner"><a class="ac-c" href="#/acura"><span class="ac-bowl">${bowlArt()}</span><span class="ac-ct"><small>Acura today</small>${pawMeter(given)}<b>${given === 0 ? 'No treats yet' : given < 2 ? 'Room for one more' : given === 2 ? 'Maybe one small one' : 'That’s plenty for today'}</b></span></a><button class="btn sm gold" id="acPlus1" aria-label="Log a treat">+ Treat</button></div></div>`;
}
// #91: a countdown sticker before a holiday's tab shows up
function holidaySticker() {
  const t = dayOnly(new Date());
  for (const [k, name] of HOLIDAYS) {
    if (!holidayRecipes(k).length || !HOLIDAY_WINDOWS[k]) continue;
    for (const y of [t.getFullYear(), t.getFullYear() + 1]) {
      const day = HOLIDAY_DAY[k] ? HOLIDAY_DAY[k](y) : null; const st = HOLIDAY_WINDOWS[k](y)[0]; if (!day) continue;
      const n = daysTo(day);
      if (t < st && n > 0 && n <= 30) return `<a class="hsticker" href="#/holidays"><b>${n}</b><span>sleep${n === 1 ? '' : 's'} to ${esc(name)}</span></a>`;
    }
  }
  return '';
}
// #22: lost and found: everything we looked at lately, of every kind (kept on this phone)
const TRAIL_KEY = 'ourkitchen.trail';
function trailAdd(h) {
  if (!/^#\/(r|sauce|acura\/t|c|set)\/|^#\/(guide|library|sauces|freezer)/.test(h || '')) return;
  let t = []; try { t = JSON.parse(localStorage.getItem(TRAIL_KEY)) || []; } catch { t = []; }
  t = [{ h, at: now() }, ...t.filter((x) => x.h !== h)].slice(0, 40); try { localStorage.setItem(TRAIL_KEY, JSON.stringify(t)); } catch { /* full */ }
}
function trailName(h) {
  let m;
  if ((m = /^#\/r\/(.+)$/.exec(h))) { const s = summary(m[1]); return s ? [s.title, 'Recipe', s.image ? thumb(s.image) : null] : null; }
  if ((m = /^#\/sauce\/(.+)$/.exec(h))) { const s = sauceById(m[1]); return s ? [s.name || s.label, 'Sauce', null] : null; }
  if ((m = /^#\/acura\/t\/(.+)$/.exec(h))) { const s = ACURA && ACURA.treats.find((x) => x.id === m[1]); return s ? [s.title, 'Acura’s treat', null] : [bookmarkTitle(h) || 'A treat', 'Acura’s treat', null]; }
  if ((m = /^#\/c\/(.+)$/.exec(h))) return [catOf(m[1]).name, 'Chapter', null];
  if ((m = /^#\/set\/(.+)$/.exec(h))) { const s = MOODS.find((x) => x[0] === m[1]); return s ? [s[1], 'By the mood', null] : null; }
  return [routeName(h), 'Kitchen Library', null];
}
function viewFound() {
  setTop({ title: 'LOST & FOUND', back: '#/' });
  let t = []; try { t = JSON.parse(localStorage.getItem(TRAIL_KEY)) || []; } catch { t = []; }
  const rows = t.map((x) => [x, trailName(x.h)]).filter(([, n]) => n);
  const day = (at) => { const d = Math.floor((dayOnly(new Date()) - dayOnly(new Date(at))) / 864e5); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : 'Earlier'; };
  let last = '';
  render(`<div class="wrap"><div class="kicker">Everything we looked at<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Lost &amp; found</h1><p class="lead hand">Recipes, sauces, guides and Acura’s treats, newest first.</p>
    ${rows.length ? rows.map(([x, [title, kind, im]]) => { const g = day(x.at); const head = g !== last ? `<div class="sec-title" style="margin-top:18px">${g}</div>` : ''; last = g; return `${head}<a class="lfrow" href="${x.h}"><span class="lf-im">${im ? img(im, '') : svg(kind === 'Sauce' ? 'jar' : kind === 'Acura’s treat' ? 'paw' : 'book')}</span><span><b>${esc(title)}</b><small>${esc(kind)}</small></span>${svg('chevR')}</a>`; }).join('') : '<div class="empty" data-art="note">Open a few recipes, sauces or guides and they’ll be waiting here.</div>'}</div>`);
}
function bindHome2() {
  $('#pinNote') && ($('#pinNote').onclick = openPinNote);
  $('#flipSign') && ($('#flipSign').onclick = (e) => { const cur = state.cookSign && state.cookSign.date === todayISO() ? state.cookSign.who : null; const nx = SIGNS[(SIGNS.indexOf(cur) + 1) % SIGNS.length]; state.cookSign = nx ? { date: todayISO(), who: nx, by: state.profile.me || null } : null; save(); const b = e.currentTarget; b.classList.toggle('set', !!nx); $('b', b).textContent = nx === 'Together' ? 'We’re cooking together' : nx ? `${nx}’s cooking` : 'Who’s cooking?'; if (!reducedMotion()) { b.classList.remove("fsflip"); void b.offsetWidth; b.classList.add("fsflip"); } });
  $('#acPlus1') && ($('#acPlus1').onclick = () => { const a = state.acura || (state.acura = {}); const g = a.given || (a.given = {}); g[todayISO()] = (g[todayISO()] || 0) + 1; save(); const c = $('.acorner'); if (c) c.parentElement.outerHTML = acuraCornerHTML(); bindHome2(); toast('Treat logged for Acura ♥'); });
}
// 2.0 #40: each chapter opens with a big line drawing in the chapter's ink
const OPENER = {
  chicken: '<path d="M8 70c3 9 20 13 52 13s49-4 52-13z"/><path d="M24 68c-8-12-4-30 14-38 14-6 34-6 47 2 13 8 17 23 10 36"/><path d="M38 40c5-5 12-7 19-7M66 34c6 0 11 2 15 5"/><path d="M93 50c5-6 13-8 17-4 3 3 1 8-3 9l-6 1"/><path d="M27 50c-6-5-14-6-17-2-2 3 0 7 4 8l6 1"/><path d="M106 44c2-3 6-3 7 0s-1 5-4 5M14 42c-2-3-6-3-7 0s1 5 4 5"/><path d="M30 60c8 4 18 6 30 6s22-2 30-6"/>',
  'pasta-italian': '<path d="M14 50h92c0 18-18 32-46 32S14 68 14 50z"/><path d="M22 50c4-10 14-14 22-10 6-8 18-10 26-2 8-6 20-4 26 4 4 2 6 5 6 8"/><path d="M34 50c2-5 8-7 12-4M58 48c3-5 10-6 14-2M80 50c2-4 7-5 10-2"/><path d="M78 6v26M84 6v26M90 6v26M76 32c0 6 4 9 8 9s8-3 8-9"/><path d="M84 41v14"/><circle cx="46" cy="44" r="3"/><circle cx="66" cy="42" r="3"/>',
  'beef-turkey': '<path d="M20 44c0-16 18-26 40-26s40 10 40 26z"/><path d="M38 28l2 2M56 24l1 2M74 27l1 2M48 34l1 2M66 33l1 2"/><path d="M16 50c6 4 12-4 18 0s12-4 18 0 12-4 18 0 12-4 18 0 12-4 18 0"/><path d="M18 58h84c4 0 4 8 0 8H18c-4 0-4-8 0-8z"/><path d="M22 66c0 10 16 14 38 14s38-4 38-14"/>',
  'steak-pork': '<path d="M20 44c0-18 22-30 46-28 24 2 38 16 36 32-2 18-22 30-46 28C30 74 20 62 20 44z"/><path d="M64 18c-4 14-4 28 2 42 3 8 2 14-2 18"/><path d="M64 38c8-2 18 0 24 6"/><circle cx="44" cy="40" r="10"/><path d="M80 56c4 2 7 5 8 9M34 58c3 4 8 7 14 8"/>',
  seafood: '<path d="M16 46c14-18 40-24 62-14 8 4 14 9 18 14-4 5-10 10-18 14-22 10-48 4-62-14z"/><path d="M96 46l16-14v28z"/><circle cx="32" cy="42" r="3"/><path d="M42 34c4 8 4 16 0 24M56 30c5 10 5 22 0 32M70 32c4 9 4 19 0 28"/><path d="M50 26c6-6 14-8 20-6M52 66c6 4 12 5 18 4"/><path d="M22 52c4 2 8 2 12 0"/>',
  'takeout-at-home': '<path d="M28 34h64l-8 46H36z"/><path d="M28 34l8-14h48l8 14"/><path d="M36 20l24 14 24-14"/><path d="M48 50h24c0 8-5 14-12 14s-12-6-12-14z"/><path d="M90 8L70 40M100 12L76 42"/>',
  'comfort-soups': '<path d="M16 44h88v24c0 8-6 14-14 14H30c-8 0-14-6-14-14z"/><path d="M10 44h100M8 52h8M104 52h8"/><path d="M50 38c0-4 4-6 10-6s10 2 10 6"/><path d="M40 26c-4-5 4-9 0-14M60 24c-4-5 4-9 0-14M80 26c-4-5 4-9 0-14"/><path d="M28 60h20"/>',
  christmas: '<path d="M60 44C46 26 22 22 12 30c10 2 14 8 12 16 8-4 16 0 18 8 6-6 14-6 18-10z"/><path d="M60 44c14-18 38-22 48-14-10 2-14 8-12 16-8-4-16 0-18 8-6-6-14-6-18-10z"/><path d="M60 44L30 34M60 44l30-10"/><circle cx="54" cy="54" r="7"/><circle cx="68" cy="56" r="7"/><circle cx="60" cy="66" r="7"/>',
  breakfast: '<circle cx="50" cy="48" r="32"/><path d="M82 48h30c3 0 3 6 0 6H82"/><path d="M30 46c-2-10 8-18 18-16 6-6 18-4 22 4 8 2 10 12 4 18-2 8-12 12-20 8-8 4-20 0-22-8-2 0-2-4-2-6z"/><circle cx="52" cy="48" r="9"/><path d="M48 44c2-2 4-2 6-1"/>',
  'spice-blends': '<path d="M38 30h44v46c0 4-3 6-6 6H44c-3 0-6-2-6-6z"/><path d="M36 20h48v10H36z"/><path d="M42 20v10M50 20v10M58 20v10M66 20v10M74 20v10"/><path d="M44 46h32v18H44z"/><path d="M50 52h20M50 58h14"/>',
  holidays: '<path d="M60 26c-24-2-40 10-40 28s16 28 40 28 40-10 40-28-16-30-40-28z"/><path d="M60 26c-10 0-16 12-16 28s6 28 16 28 16-12 16-28-6-28-16-28z"/><path d="M60 26v56"/><path d="M58 26c0-8 2-14 8-18"/><path d="M66 14c8-4 16 0 18 6-8 2-14 0-18-6z"/>',
};
const openerArt = (slug) => (OPENER[slug] ? `<svg class="opener" viewBox="0 0 120 90" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${OPENER[slug]}</svg>` : '');
// 2.0 #42: each chapter's ink colour follows you into its recipes (kicker rule, step numbers, chips, opener art)
function setInk(slug) { const v = $('#view'); if (slug && slug !== 'holidays') v.style.setProperty('--ch', catOf(slug).colour); else v.style.removeProperty('--ch'); v.classList.toggle('inked', !!slug && slug !== 'holidays'); }
// 2.0 #13: every page knows its home: a small hand-lettered trail at the top; each part is a link
const TAB_HOME = { recipes: ['#/', 'Recipes'], pantry: ['#/pantry', 'Pantry'], grocery: ['#/grocery', 'Grocery'], budget: ['#/budget', 'Budget'], us: ['#/us', 'Us'], acura: ['#/acura', 'Acura'] };
function crumbTrail(h) {
  let m; const R = TAB_HOME.recipes;
  if ((m = /^#\/c\/([\w-]+)$/.exec(h))) return [R, [null, catOf(m[1]).name]];
  if ((m = /^#\/r\/([\w-]+)$/.exec(h))) { const s = summary(m[1]); if (!s) return null; const c = catOf(s.category); return [R, [s.category === 'holidays' ? '#/holidays' : `#/c/${c.slug}`, c.name], [null, s.title]]; }
  if ((m = /^#\/sauce\/([\w-]+)$/.exec(h))) { const s = sauceById(m[1]); return [R, ['#/sauces', 'Sauce Shelf'], [null, s ? s.name || s.label : 'Sauce']]; }
  if ((m = /^#\/set\/(\w+)$/.exec(h))) { const s = MOODS.find((x) => x[0] === m[1]); return s ? [R, [null, s[1]]] : null; }
  if ((m = /^#\/acura\/t\/([\w-]+)$/.exec(h))) { const t = ACURA && ACURA.treats.find((x) => x.id === m[1]); return [TAB_HOME.acura, [null, t ? t.title : 'Treat']]; }
  if ((m = /^#\/guide\/(\w+)$/.exec(h))) { const g = $(`#g-${m[1]} h2, #g-${m[1]} .sec-title`); return [R, ['#/library', 'Library'], ['#/guide', 'Guide'], [null, g ? g.textContent.trim() : 'Guide']]; }
  if (/^#\/guide$/.test(h)) return [R, ['#/library', 'Library'], [null, 'Guide']];
  if (/^#\/acura\/safety$/.test(h)) return [TAB_HOME.acura, [null, 'Food safety']];
  if (/^#\/acura\/birthday$/.test(h)) return [TAB_HOME.acura, [null, 'Her birthday']];
  if (TAB_ROOTS[h] !== undefined || /^#\/(book|add|settings|scan|ideas|christmas|holiday|summer)/.test(h)) return null;
  const tab = TAB_HOME[tabOf(h)] || R; const names = { found: 'Lost & found', wheel: 'Spice wheel', passport: 'Dinner passport', box: 'Family recipe box', planner: 'The planner', library: 'Kitchen Library', sauces: 'Sauce Shelf', holidays: 'Holiday recipes', wish: 'Wish list', places: 'Places we love', story: 'Our story', year: 'Our year', calendar: 'Calendar', freezer: 'Freezer', menu: 'Menu', keepsake: 'Keepsake' };
  m = /^#\/([a-z]+)/.exec(h); return m && names[m[1]] ? [tab, [null, names[m[1]]]] : null;
}
function addCrumbs(h) {
  if (ui.book) return; const t = crumbTrail(h); if (!t) return;
  const host = $('#view .r-head') || $('#view .wrap'); if (!host || $('.crumbs', host)) return;
  host.insertAdjacentHTML('afterbegin', `<nav class="crumbs" aria-label="You are here">${t.map(([href, name], i) => (href && i < t.length - 1 ? `<a href="${href}">${esc(name)}</a>` : `<span${i === t.length - 1 ? ' aria-current="page"' : ''}>${esc(name)}</span>`)).join('<i aria-hidden="true">›</i>')}</nav>`);
}
// 2.0 #37: running header: once the recipe's title scrolls away, a tiny printed header carries it ("SEAFOOD · FISH TACOS")
let runObs = null;
function runningHead(cat, title) {
  if (runObs) { runObs.disconnect(); runObs = null; }
  { const vv = $('#view'); if (vv && vv._need) { vv.removeEventListener('scroll', vv._need); vv._need = null; } }
  const h1 = $('#view .r-head .h1'); const v = $('#view'); $$('.runhead', v).forEach((x) => x.remove()); if (!h1 || !('IntersectionObserver' in window)) return;
  v.insertAdjacentHTML('afterbegin', `<div class="runhead" aria-hidden="true"><span>${esc(cat)}<i>·</i>${esc(title)}</span></div>`);
  const rh = $('.runhead', v);
  runObs = new IntersectionObserver(([e]) => { rh.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < e.rootBounds.top + 40); }, { root: v, threshold: 0 });
  runObs.observe(h1);
  needNow(v, rh);
}
// 2.0 #25: while reading the method, the running head also shows what the step on screen needs (from its ingredient chips)
function needNow(v, rh) {
  const steps = $$('.checklist.steps > li', v); if (!steps.length) return;
  $('span', rh).insertAdjacentHTML('beforeend', '<b class="need" hidden></b>'); const nb = $('.need', rh); let raf = 0;
  const upd = () => { raf = 0; const top = v.getBoundingClientRect().top; const line = top + v.clientHeight * 0.4;
    const li = steps.find((x) => { const b = x.getBoundingClientRect(); return b.top <= line && b.bottom > top + 60; });
    const need = li ? $$('.use', li).filter((u) => !u.classList.contains('on')).map((u) => u.textContent) : [];
    const t = need.length ? `Step ${+li.dataset.s + 1} · ${need.slice(0, 4).join(', ')}${need.length > 4 ? ` + ${need.length - 4} more` : ''}` : ''; if (nb.textContent !== t) { nb.textContent = t; nb.hidden = !t; } };
  v._need = () => { if (!raf) raf = requestAnimationFrame(upd); }; v.addEventListener('scroll', v._need, { passive: true });
}
// 2.0 #17: hold a tab for its shortcuts (power moves without clutter); a normal tap still just opens the tab
const TAB_SHORTCUTS = {
  recipes: [['Spin for dinner', 'dice', '#/', () => openRandom()], ['Search', 'search', '#/', () => { const q = $('#q'); if (q) { q.focus(); q.scrollIntoView({ block: 'center' }); } }], ['Kitchen Library', 'book', '#/library'], ['Lost & found', 'clock', '#/found']],
  pantry: [['All spices', 'jar', '#/spices'], ['All sauces', 'jar', '#/sauces'], ['What can we make?', 'pot', '#/pantry', () => openCanMake()], ['Our staples', 'jar', '#/pantry', () => openStaples()], ['Freezer', 'snow', '#/freezer']],
  grocery: [['Scan a receipt', 'camera', '#/grocery', () => openScan()], ['Plan the week', 'calendar', '#/grocery', () => openWeekPlan()], ['The planner', 'calendar', '#/planner'], ['Price list', 'tag', '#/grocery', () => openPriceList()]],
  budget: [['Price list', 'tag', '#/budget', () => openPriceList()], ['Scan a receipt', 'camera', '#/grocery', () => openScan()]],
  us: [['Our story', 'heart', '#/story'], ['Calendar', 'calendar', '#/calendar'], ['Our year', 'star', '#/year'], ['Places we love', 'pin', '#/places'], ['Date-in menu', 'heart', '#/menu']],
  acura: [['Her profile', 'paw', '#/acura', () => openAcuraProfile()], ['Food safety', 'check', '#/acura/safety']],
  christmas: [['Christmas recipes', 'star', '#/christmas'], ['All the holidays', 'calendar', '#/holidays']],
  summer: [['Summer dinners', 'star', '#/summer'], ['All the holidays', 'calendar', '#/holidays']],
  holiday: [['This holiday', 'star', '#/holiday'], ['All the holidays', 'calendar', '#/holidays']],
};
// 2.4 part 3: the hold-a-tab menu has a header with a live line for that tab, a one-line hint under each shortcut,
// and a little pointer down to the tab it came from
const TAB_HINT = { 'Spin for dinner': 'A random dinner from the book', Search: 'Find any recipe', 'Kitchen Library': 'Guides, temps and our shelf', 'Lost & found': 'Recipes we haven\'t opened in a while',
  'All spices': 'Every jar on the rack', 'All sauces': 'Sauces we can make', 'What can we make?': 'Dinners from what we have', 'Our staples': 'Things we always keep', Freezer: 'What\'s frozen and how old',
  'Scan a receipt': 'Prices from a photo', 'Plan the week': 'Seven dinners, one list', 'The planner': 'The week at a glance', 'Price list': 'What things cost us',
  'Our story': 'Every dinner, newest first', Calendar: 'Month and week', 'Our year': 'Our year, wrapped', 'Places we love': 'Meals out to make at home', 'Date-in menu': 'Three courses for two',
  'Her profile': 'Acura\'s details', 'Food safety': 'What she can and can\'t eat', 'Christmas recipes': 'Cookies, dinners and the advent', 'Summer dinners': 'No-oven dinners', 'This holiday': 'The menu for the day', 'All the holidays': 'Every holiday, through the year' };
function tabHead(tab) {
  const n = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
  if (tab === 'recipes') return ['Recipes', n(visibleRecipes().length, 'recipe') + ' in our book'];
  if (tab === 'pantry') { const l = Object.values(state.pantry).filter((p) => p && (p.level === 'low' || p.level === 'out')).length; return ['Pantry', l ? `${l} running low or out` : 'Everything stocked']; }
  if (tab === 'grocery') { const l = Object.values(state.grocery).filter((g) => !g.checked).length; return ['Grocery', l ? n(l, 'thing') + ' to grab' : 'Nothing to grab']; }
  if (tab === 'budget') return ['Budget', `${money(monthTotal(monthKey()))} on dinners this month`];
  if (tab === 'us') { const y = realDinners().filter((c) => c.date.startsWith(String(new Date().getFullYear()))).length; return ['Us', n(y, 'dinner') + ' together this year']; }
  if (tab === 'acura') return ['Acura', 'Treats for our girl'];
  return [tab === 'christmas' ? 'Christmas' : tab === 'summer' ? 'Summer' : 'Holidays', 'Seasonal shortcuts'];
}
function closeTabMenu() { const m = $('#tabMenu'); if (m) m.remove(); }
function openTabMenu(a) {
  closeTabMenu(); const list = TAB_SHORTCUTS[a.dataset.tab]; if (!list) return;
  const r = a.getBoundingClientRect(); const W = Math.min(260, innerWidth - 16); const left = Math.max(8, Math.min(innerWidth - W - 8, r.left + r.width / 2 - W / 2));
  const cx = Math.max(16, Math.min(W - 16, r.left + r.width / 2 - left)); const [hn, hl] = tabHead(a.dataset.tab);
  document.body.insertAdjacentHTML('beforeend', `<div id="tabMenu"><div class="tm-scrim"></div><div class="tmenu tm24" role="menu" aria-label="${esc(hn)} shortcuts" style="left:${left}px;width:${W}px;bottom:${innerHeight - r.top + 12}px;--cx:${cx}px"><div class="tm-h"><b>${esc(hn)}</b><span>${esc(hl)}</span></div>${list.map(([n, ic], i) => `<button role="menuitem" data-i="${i}">${svg(ic)}<span>${esc(n)}${TAB_HINT[n] ? `<small>${esc(TAB_HINT[n])}</small>` : ''}</span></button>`).join('')}</div></div>`);
  const m = $('#tabMenu'); $('.tm-scrim', m).onclick = closeTabMenu;
  $$(".tmenu button", m).forEach((b) => { b.onclick = () => { const [, , route, fn] = list[+b.dataset.i]; closeTabMenu(); if ((location.hash || '#/') !== route) go(route); if (fn) setTimeout(fn, (location.hash || '#/') === route ? 0 : 380); }; });
  if (navigator.vibrate && state.settings.haptics !== false) try { navigator.vibrate(8); } catch { /* not allowed */ }
}
(function tabHold() {
  const bar = $('#tabbar'); if (!bar) return; let t = null; let x0 = 0, y0 = 0; let held = false;
  bar.addEventListener('pointerdown', (e) => { const a = e.target.closest('a[data-tab]'); if (!a || !TAB_SHORTCUTS[a.dataset.tab]) return; held = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(t); t = setTimeout(() => { held = true; openTabMenu(a); }, 480); });
  const cancel = () => { clearTimeout(t); t = null; };
  bar.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
  bar.addEventListener('pointerup', cancel); bar.addEventListener('pointercancel', cancel);
  bar.addEventListener('click', (e) => { if (held) { e.preventDefault(); e.stopPropagation(); held = false; } }, true);
  bar.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('hashchange', closeTabMenu);
})();
// ---------------------------------------------------------------- the 2.0 update: in the kitchen (#34, #65, #119, #60, #28)
// #34: a drawn doneness chart beside the temperature, so the number has a picture (Health Canada safe temperatures)
function donenessKind(r) {
  const t = ((r.title || '') + ' ' + (r.groups || []).map((g) => g.items.map((i) => i.name).join(' ')).join(' ')).toLowerCase();
  if (/\b(salmon|cod|tilapia|haddock|halibut|trout|fish)\b/.test(t)) return 'fish';
  if (/\b(shrimp|lobster|scallop)/.test(t)) return 'shellfish';
  if (/\b(steak|sirloin|tenderloin|ribeye|strip loin|flank)\b/.test(t) && !/ground/.test(t)) return 'steak';
  if (/ground (beef|pork|turkey|chicken)|burger|meatball|meatloaf/.test(t)) return /turkey|chicken/.test(t) ? 'groundpoultry' : 'ground';
  if (/\b(chicken|turkey)\b/.test(t)) return 'poultry';
  if (/\bpork\b|ham\b/.test(t)) return 'pork';
  return null;
}
const DONE_ART = {
  steak: [['Medium-rare', '63°C', '#B8434A', '#8A5A4A'], ['Medium', '71°C', '#C9827A', '#8A5A4A'], ['Well done', '77°C', '#9A7A68', '#7A5A48']],
  pork: [['Just done', '71°C · a blush of pink is fine', '#EBD2C2', '#B88A6A']],
  poultry: [['Pieces', '74°C', '#F2E6D6', '#C49A62'], ['Whole bird', '82°C', '#F0E2CE', '#B88A52']],
  ground: [['Burgers, meatballs', '71°C', '#A88068', '#6A4A38']],
  groundpoultry: [['Ground chicken, turkey', '74°C', '#E6D6C2', '#A8845E']],
  fish: [['Raw', 'see-through', '#E8988A', '#E8988A'], ['Done', '70°C', '#F6E8DA', '#E3B9A0']],
  shellfish: [['Raw', 'grey, see-through', '#A8A4A8', '#A8A4A8'], ['Done', 'pink, opaque', '#F2B49A', '#E8846A']],
};
function donenessArt(r) {
  const k = donenessKind(r); let a = k && DONE_ART[k]; if (!a) return '';
  if (k === 'poultry') a = a.filter(([n]) => (n === 'Whole bird') === /\bwhole\b|roast (chicken|turkey)|turkey breast roast/i.test((r.title || '') + ' ' + (r.groups || []).map((g) => g.items.map((i) => i.name).join(' ')).join(' ')));
  const shape = (inner, outer) => (k === 'fish' ? `<path d="M6 24c6-12 22-16 34-10 4 2 7 5 9 8-2 3-5 6-9 8-12 6-28 2-34-6z" fill="${inner}" stroke="${outer}" stroke-width="2"/><path d="M18 16c3 5 3 11 0 16M28 14c3 6 3 14 0 20" stroke="${outer}" stroke-width="1.4" fill="none" opacity=".7"/>`
    : k === 'shellfish' ? `<path d="M12 30c-6-8-2-20 10-22 10-2 20 6 20 16-6-2-10 0-12 4-4-2-8-2-10 2z" fill="${inner}" stroke="${outer}" stroke-width="2"/><path d="M18 14c4 2 6 6 6 10M26 12c4 3 6 8 5 12" stroke="${outer}" stroke-width="1.3" fill="none" opacity=".7"/>`
      : `<ellipse cx="27" cy="24" rx="22" ry="15" fill="${outer}"/><ellipse cx="27" cy="24" rx="17" ry="10.5" fill="${inner}"/>`);
  return `<div class="donechart" role="img" aria-label="Doneness picture guide">${a.map(([n, temp, i, o]) => `<figure><svg viewBox="0 0 54 48" aria-hidden="true">${shape(i, o)}</svg><figcaption><b>${esc(n)}</b><small>${esc(temp)}</small></figcaption></figure>`).join('')}<p class="dc-src">Safe internal temperatures from Health Canada</p></div>`;
}
// #65: cook-mode night light: a dim amber look after 9 pm (or whenever we turn it on)
function nightOn(sess) { const p = (state.settings.cook || {}).night || 'auto'; if (sess && sess.night != null) return sess.night; if (p === 'on') return true; if (p === 'off') return false; const h = new Date().getHours(); return h >= 21 || h < 5; }
// #119: the rescue button: this recipe's own fixes first, then the everyday ones (all within our food rules)
const RESCUES = [
  ['Too salty', 'Add more of everything else: a splash of unsalted broth or water, a little cream, or a peeled potato simmered 10 minutes and removed. A squeeze of lemon or a pinch of sugar also softens salt. Serve with plain rice, pasta or bread.'],
  ['Too thick', 'Loosen it a splash at a time: broth for savoury sauces and soups, milk for creamy ones, pasta water for pasta. Stir and give it a minute between splashes.'],
  ['Too thin', 'Simmer uncovered a few more minutes, or whisk 1 tsp cornstarch into 1 tbsp cold water and stir it in at a simmer until it turns glossy. Repeat once if needed.'],
  ['Burnt on the bottom', 'Don’t stir. Pour the good part into a clean pot, leaving the burnt layer behind. Taste it — if it tastes smoky, a little cream, butter or a pinch of sugar helps.'],
  ['Tastes bland', 'Salt a pinch at a time first, then a squeeze of lemon or a splash of vinegar. Then dried herbs, garlic powder or a little Parmesan. Taste after each one.'],
  ['Sauce split or curdled', 'Take it off the heat. Whisk in a spoonful of cold cream or a small knob of cold butter. For a cheese sauce, a squeeze of lemon and fast whisking brings it back.'],
  ['Meat is tough', 'Slice it thin across the grain and serve it with extra sauce or gravy. For stews, it usually needs longer, not shorter — cover and keep simmering gently.'],
  ['Not cooked in the middle', 'Lower the heat, cover, and give it a few more minutes. Check with the thermometer: chicken 74°C, pork 71°C, ground meat 71°C, fish 70°C.'],
];
function openRescue(r) {
  const own = (r && r.fixIt) || [];
  openSheet(`<h2>Don’t worry, we can fix it</h2><p class="sub">${own.length ? `First, the fixes for ${esc(r.title)}, then the everyday ones.` : 'Tap what’s happening.'}</p>
    <div class="card fix rescue-list" style="margin-top:12px">${[...own.map((x) => [x.problem, x.fix, 1]), ...RESCUES].map(([p, f, mine]) => `<details><summary>${mine ? '<i class="rmine">This recipe</i>' : ''}${esc(p)}</summary><p>${tx(f)}</p></details>`).join('')}</div>
    <div class="foot"><button class="btn primary" data-close>Back to cooking</button></div>`);
}
// #60: little drawings for the steps where words aren't enough
const STEP_ART = [
  [/\bdredg|bread(ing)? station|flour.{0,30}egg.{0,30}(crumb|panko)/i, 'Dredge', '<path d="M6 34h22c0 6-5 10-11 10S6 40 6 34zM34 34h22c0 6-5 10-11 10s-11-4-11-10zM62 34h22c0 6-5 10-11 10s-11-4-11-10z"/><path d="M10 34c2-3 5-4 7-2 2-2 5-1 7 2M38 34c3-2 8-2 14 0M66 34c2-2 4-3 6-1 2-2 5-2 8 1"/><path d="M14 22c4-6 10-6 13-2M42 16c3-4 8-4 10 0M72 20c3-5 9-5 11-1"/><path d="M27 20l9-3M52 16l9 3" stroke-dasharray="2 3"/>'],
  [/butterfl/i, 'Butterfly', '<path d="M10 30c0-12 16-20 34-20s34 8 34 20-16 16-34 16S10 42 10 30z"/><path d="M44 10v36" stroke-dasharray="3 3"/><path d="M60 6l-8 22"/><path d="M58 4l6 2"/><path d="M24 26c4-2 8-2 12 0M54 26c4-2 8-2 12 0"/>'],
  [/\bsear\b|brown (it|them|the) (on all|all over|well)/i, 'Sear', '<path d="M6 34h60c0 6-6 10-14 10H20c-8 0-14-4-14-10z"/><path d="M66 36h20"/><path d="M18 34c0-6 8-10 18-10s18 4 18 10"/><path d="M22 18c-3-4 3-6 0-10M36 16c-3-4 3-6 0-10M50 18c-3-4 3-6 0-10"/>'],
  [/\bwhisk\b/i, 'Whisk', '<path d="M10 22h52c0 14-12 22-26 22S10 36 10 22z"/><path d="M58 4L40 26"/><path d="M40 26c-6 4-10 2-8-2 2-5 8-6 10-4M40 26c-2 6-6 8-8 6"/><path d="M18 30c6 3 14 3 20 0"/>'],
  [/roll (it |the dough |them )?out|rolling pin/i, 'Roll out', '<path d="M8 40h76"/><path d="M14 40c2-8 14-12 32-12s30 4 32 12"/><rect x="18" y="10" width="56" height="12" rx="6"/><path d="M8 16h10M74 16h10"/>'],
  [/\brest\b.{0,40}(minutes|min)|tent (it )?(loosely )?with foil/i, 'Let it rest', '<path d="M6 40h80v4H6z"/><path d="M14 40c0-10 14-16 32-16s32 6 32 16"/><path d="M12 38l14-18 20-6 20 6 14 18"/><path d="M26 20l4 6M46 14v6M66 20l-4 6"/>'],
  [/fold (in|it|the)|gently fold/i, 'Fold gently', '<path d="M8 22h60c0 14-12 22-30 22S8 36 8 22z"/><path d="M72 6c-8 4-16 14-20 26"/><path d="M50 34c-8 2-16-2-18-8 6-4 14-2 18 2"/>'],
];
function stepArt(st, big) {
  const a = STEP_ART.find(([rx]) => rx.test((st.title || '') + '. ' + (st.text || ''))); if (!a) return '';
  return `<figure class="stepart${big ? ' big' : ''}"><svg viewBox="0 0 92 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${a[2]}</svg><figcaption>${esc(a[1])}</figcaption></figure>`;
}
// #28: what an unfamiliar ingredient is, and where it usually is at No Frills
const GLOSSARY = [
  [/peameal/i, 'Canada’s own back bacon, rolled in cornmeal. Lean and mild — fry slices like ham.', 'meat'],
  [/panko/i, 'Light, flaky Japanese breadcrumbs. Crunchier than regular breadcrumbs.', 'intl'],
  [/fish sauce/i, 'A thin, salty Thai sauce. Smells strong in the bottle but just tastes savoury in the dish.', 'intl'],
  [/sesame oil/i, 'Toasted sesame oil: dark and nutty, used a few drops at a time for flavour, not for frying.', 'intl'],
  [/hoisin/i, 'A thick, sweet, mild Chinese sauce, a bit like barbecue sauce.', 'intl'],
  [/oyster sauce/i, 'A thick, savoury-sweet Chinese sauce. Not fishy once it’s cooked.', 'intl'],
  [/rice vinegar/i, 'A mild, slightly sweet vinegar. Softer than white vinegar.', 'intl'],
  [/gnocchi/i, 'Little Italian potato dumplings. Shelf-stable packs boil in about 3 minutes.', 'pasta'],
  [/gruy[eè]re/i, 'A nutty Swiss cheese that melts beautifully. Often in the deli cheese case.', 'deli'],
  [/provolone/i, 'A mild Italian slicing cheese that melts well.', 'deli'],
  [/fancy molasses/i, 'The lighter, sweeter molasses (not blackstrap).', 'baking'],
  [/corn syrup/i, 'Golden (Crown) corn syrup — keeps tarts and candy smooth.', 'baking'],
  [/evaporated milk/i, 'Canned milk with some water cooked off. Unsweetened — not the same as condensed.', 'baking'],
  [/condensed milk/i, 'Thick, very sweet canned milk (Eagle Brand). Not the same as evaporated.', 'baking'],
  [/coconut milk/i, 'Canned coconut milk — shake the can well. Mild, not sweet.', 'intl'],
  [/35% cream|whipping cream/i, '35% whipping cream. It holds up to simmering without splitting.', 'dairy'],
  [/half-and-half|10% cream/i, '10% cream (half-and-half): for coffee and lighter sauces.', 'dairy'],
  [/refried beans/i, 'Cooked, mashed pinto beans in a can. Warm with a splash of water.', 'intl'],
  [/rice noodles/i, 'Flat dried rice noodles. Soak in hot water instead of boiling.', 'intl'],
  [/lo mein|egg noodles/i, 'Chinese egg noodles. Fresh ones are in the produce fridge; dried with the pasta.', 'intl'],
  [/split peas/i, 'Dried peas split in half — no soaking needed for soup.', 'baking'],
  [/pumpkin pur[eé]e/i, 'Plain cooked pumpkin (E.D. Smith). Not pumpkin pie filling, which is spiced and sweetened.', 'baking'],
  [/crispy fried onions/i, 'Crunchy fried onion pieces in a can or bag (French’s), for topping casseroles.', 'intl'],
  [/graham cracker crumbs/i, 'Ready-crushed graham crackers for pie crusts and squares.', 'baking'],
  [/bread[- ]and[- ]butter pickle/i, 'Sweet, mild pickle slices — not sour dills.', 'condiments'],
  [/arborio/i, 'Short, plump rice for risotto. It turns creamy as you stir.', 'pasta'],
  [/cornstarch/i, 'A fine white powder for thickening sauces. Mix it with cold water first.', 'baking'],
  [/tortellini/i, 'Cheese-filled pasta. The refrigerated kind cooks in about 3 minutes.', 'dairy'],
  [/stewing beef/i, 'Chunks of tougher beef (chuck) that turn tender after long, slow simmering.', 'meat'],
  [/orzo/i, 'Rice-shaped pasta.', 'pasta'],
];
const NF_AISLE = { meat: 'the meat counter, along the back wall', intl: 'the international foods aisle', pasta: 'the pasta and rice aisle', deli: 'the deli cheese case', baking: 'the baking aisle', dairy: 'the dairy wall', condiments: 'the condiments aisle, by the pickles' };
function glossFor(it) { const g = GLOSSARY.find(([rx]) => rx.test(it.name || '')); return g ? { what: g[1], where: NF_AISLE[g[2]] } : null; }
// ---------------------------------------------------------------- the 2.0 update: sauces and jars (#54, #53)
// #54: swap a recipe's sauce for another from the shelf of the same kind; the ingredients follow (state.sauceSwap[id] = { group, sauce })
function sauceGroupOf(rid, groupName) { return SAUCES && groupName ? SAUCES.sauces.find((x) => x.at[rid] === groupName) || null : null; }
function sauceSwapsFor(orig) { return SAUCES ? SAUCES.sauces.filter((x) => x.id !== orig.id && x.family === orig.family) : []; }
function applySauceSwap(r) {
  const sw = r && r.id && (state.sauceSwap || {})[r.id]; const to = sw && sauceById(sw.sauce); if (!to) return r;
  const gi = r.groups.findIndex((g) => g.name === sw.group); if (gi < 0) return r;
  const k = (r.servings || 4) / (to.serves || 4);
  const items = (to.items || []).map((it, n) => ({ ...it, qty: it.qty != null ? Math.round(it.qty * k * 100) / 100 : it.qty, ref: `ss${gi}-${n}`, swapped: true }));
  const groups = r.groups.map((g, i) => (i === gi ? { ...g, name: `${to.name} (swapped)`, items, swapFrom: sw.group } : g));
  const word = sw.group.toLowerCase().split(/\s+/).pop(); let noted = false;
  const steps = r.steps.map((st) => { if (noted || !new RegExp('\\b' + word.replace(/[^\w]/g, ''), 'i').test(st.title + ' ' + st.text)) return st; noted = true; return { ...st, lvNote: `${st.lvNote ? st.lvNote + ' · ' : ''}Swapped: make the ${to.name} here instead — ${(to.steps || []).join(' ')}` }; });
  const byRef = { ...(r.byRef || {}) }; items.forEach((it) => { byRef[it.ref] = it; });
  return { ...r, groups, steps, byRef };
}
function openSauceSwap(rid, groupName) {
  const orig = sauceGroupOf(rid, groupName); if (!orig) return;
  const cur = ((state.sauceSwap || {})[rid] || {}).sauce || null; const list = sauceSwapsFor(orig);
  openSheet(`<h2>Swap the sauce</h2><p class="sub">Use another ${esc((SAUCES.families.find((f) => f[0] === orig.family) || [, 'sauce'])[1].toLowerCase())} from our shelf. The ingredients and the step update to match.</p>
    <div class="swaplist">${[orig, ...list].map((x) => `<button class="${(cur || orig.id) === x.id ? 'on' : ''}" data-sw="${x.id}"><img src="${SHELF}cap-${x.id}.webp" alt="" decoding="async"><span><b>${esc(x.name)}</b><small>${x.id === orig.id ? 'As written' : esc(x.makes)}</small></span></button>`).join('')}</div>
    <div class="foot"><button class="btn" data-close>Cancel</button></div>`, (b) => {
    $$('[data-sw]', b).forEach((x) => (x.onclick = () => {
      const m = state.sauceSwap || (state.sauceSwap = {});
      if (x.dataset.sw === orig.id) delete m[rid]; else m[rid] = { group: groupName, sauce: x.dataset.sw, at: now() };
      save(); closeSheet(); viewRecipe(rid); toast(x.dataset.sw === orig.id ? 'Back to the sauce as written' : `Swapped for ${sauceById(x.dataset.sw).name}`);
    }));
  });
}
// #53: made a batch of a sauce or blend? A dated jar label, and the jar goes on the pantry shelf with its best-by date
function keepDays(txt) { const m = /(\d+)(?:\s*[–-]\s*(\d+))?\s*(day|week|month)/i.exec(txt || ''); if (!m) return null; const n = +(m[2] || m[1]); return n * ({ day: 1, week: 7, month: 30 }[m[3].toLowerCase()]); }
// ---------------------------------------------------------------- the 2.0 update: shelf extras (#55, #56, #57, #58)
// #55: a homemade jar (from a jar label) steps down a level each time a dinner that uses it is cooked; the rack jar
// looks emptier when it's low, and the grocery list suggests making more
const jarKey = (name) => pantryKey(name + ' homemade');
function jarLevelOf(name) { const p = state.pantry[jarKey(name)]; return p && p.jar ? p.level : null; }
function useJars(rid) {
  if (!SAUCES) return; const names = [];
  const bi = (SAUCES.blendIn || {})[rid]; if (bi && summary(bi[0])) names.push(summary(bi[0]).title);
  SAUCES.sauces.forEach((sc) => { if ((sc.at || {})[rid]) names.push(sc.name); });
  let ch = false; names.forEach((n) => { const p = state.pantry[jarKey(n)]; if (p && p.jar && LEVEL_DOWN[p.level]) { p.level = LEVEL_DOWN[p.level]; p.at = now(); ch = true; } });
  if (ch) save();
}
function lowJarsCard() {
  const l = blendJars().filter((r) => ['low', 'out'].includes(jarLevelOf(r.title))); if (!l.length) return '';
  return `<div class="sec forgot lowjars"><div class="sec-title">Jars running low</div><div class="chips">${l.map((r) => `<a class="chip" href="#/r/${r.id}">${svg('jar')}Make more ${esc(r.title)}<small>${jarLevelOf(r.title) === 'out' ? 'empty' : 'low'}</small></a>`).join('')}</div></div>`;
}
// #56: one sauce a month, the same all month, with a tip and two dinners to use it in
function sauceOfMonth(mk = monthKey()) {
  if (!SAUCES) return null; const pool = SAUCES.sauces.filter((x) => [...x.used, ...x.goes].filter((id) => summary(id) && !state.hidden[id]).length >= 1 && (x.keeps && x.keeps.tip || x.basic || x.fancy));
  if (!pool.length) return null; let h = 7; for (const ch of mk + 'sauce') h = (h * 31 + ch.charCodeAt(0)) >>> 0; return pool[h % pool.length];
}
function sauceMonthHTML() {
  const sc = sauceOfMonth(); if (!sc) return ''; const month = new Date().toLocaleDateString('en-CA', { month: 'long' });
  const ids = [...new Set([...sc.used, ...sc.goes])].filter((id) => summary(id) && !state.hidden[id]).slice(0, 2);
  return `<div class="card som"><div class="kicker">Sauce of the month · ${esc(month)}<span class="rule"></span></div>
    <a class="somh" href="#/sauce/${sc.id}"><img src="${SHELF}bottle-${sc.id}.webp" alt="" decoding="async"><span><b>${esc(sc.name)}</b><small>${esc(sc.keeps && sc.keeps.tip ? sc.keeps.tip : sc.fancy || sc.basic)}</small></span></a>
    ${ids.length ? `<div class="qsec">Try it in</div>${usedRow(ids)}` : ''}</div>`;
}
// #57: sauces measured by the jar — the amounts scale to fill a 125, 250 or 500 ml jar
const JARS_ML = [125, 250, 500];
function sauceMl(s) {
  const m = /(\d+)?\s*([½⅓¼¾⅔])?\s*cups?/i.exec(s.makes || ''); if (!m || (!m[1] && !m[2])) return null;
  return ((+m[1] || 0) + ({ '½': 0.5, '⅓': 1 / 3, '¼': 0.25, '¾': 0.75, '⅔': 2 / 3 }[m[2]] || 0)) * 250;
}
const sauceJar = (id) => (ui.sjar || {})[id] || 0;
function jarChips(s) {
  const ml = sauceMl(s); if (!ml) return ''; const j = sauceJar(s.id);
  return `<div class="jarfill" role="group" aria-label="Make enough for"><span>Fill a jar</span>${[0, ...JARS_ML].map((v) => `<button data-sj="${v}" class="${j === v ? 'on' : ''}" aria-pressed="${j === v}">${v ? v + ' ml' : 'As written'}</button>`).join('')}</div>`;
}
function bindJarChips(root, s, redraw) { $$('[data-sj]', root).forEach((b) => (b.onclick = () => { const m = ui.sjar || (ui.sjar = {}); const v = +b.dataset.sj; if (v) m[s.id] = v; else delete m[s.id]; redraw(); })); }
// #58: the spice wheel — our dried herbs and mild spices round a circle; tap one for what it goes with and how strong it is
const SPICE_WHEEL = [
  ['oregano', 'Oregano', 'h', 2, ['basil', 'thyme', 'garlic', 'onion', 'paprika', 'chili'], 'Pizza and pasta sauce, Greek chicken, tacos'],
  ['basil', 'Basil', 'h', 1, ['oregano', 'thyme', 'garlic', 'parsley'], 'Tomato sauces, soups, garlic bread'],
  ['thyme', 'Thyme', 'h', 2, ['rosemary', 'oregano', 'parsley', 'garlic', 'onion'], 'Roast chicken, gravy, stews and potatoes'],
  ['rosemary', 'Rosemary', 'h', 3, ['thyme', 'garlic', 'paprika', 'parsley'], 'Roast potatoes, pork and lamb — crush it, a little goes far'],
  ['parsley', 'Parsley', 'h', 1, ['basil', 'thyme', 'dill', 'garlic', 'rosemary'], 'Finishing pasta, potatoes and fish; it brightens anything'],
  ['dill', 'Dill', 'h', 2, ['parsley', 'garlic', 'onion'], 'Salmon, tzatziki, ranch and potato salad'],
  ['paprika', 'Paprika', 's', 1, ['cumin', 'garlic', 'onion', 'oregano', 'chili', 'rosemary'], 'Colour and gentle sweetness: chicken rubs, goulash, devilled eggs'],
  ['cumin', 'Cumin', 's', 3, ['paprika', 'chili', 'oregano', 'garlic', 'cinnamon'], 'Tacos, chili and shawarma — warm and earthy, start small'],
  ['chili', 'Chili powder', 's', 2, ['cumin', 'paprika', 'oregano', 'garlic', 'onion'], 'Our mild blend, not hot: tacos and chili'],
  ['garlic', 'Garlic', 'a', 2, ['oregano', 'basil', 'thyme', 'rosemary', 'parsley', 'dill', 'paprika', 'cumin', 'chili', 'onion'], 'Nearly everything savoury'],
  ['onion', 'Onion', 'a', 1, ['garlic', 'paprika', 'thyme', 'oregano', 'dill', 'chili'], 'Rubs, burgers, dips and gravies'],
  ['cinnamon', 'Cinnamon', 'w', 3, ['cumin'], 'Baking, oatmeal, and a pinch in chili or shawarma'],
];
const SW_KIND = { h: 'Herb', s: 'Warm spice', a: 'Allium', w: 'Sweet spice' };
// 2.4 part 3: the jar each wheel spice is in our recipes and pantry, so the wheel can show stock and where it's used
const SW_PANTRY = { oregano: 'Dried oregano', basil: 'Dried basil', thyme: 'Dried thyme', rosemary: 'Dried rosemary', parsley: 'Dried parsley', dill: 'Dried dill', paprika: 'Paprika', cumin: 'Ground cumin', chili: 'Chili powder (mild)', garlic: 'Garlic powder', onion: 'Onion powder', cinnamon: 'Ground cinnamon' };
function viewWheel() {
  setTop({ title: 'SPICE WHEEL', back: '#/' });
  const N = SPICE_WHEEL.length; const pos = (i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * 40, 50 + Math.sin(a) * 40]; };
  const idx = Object.fromEntries(SPICE_WHEEL.map((x, i) => [x[0], i]));
  let cur = ui.wheel || 'oregano';
  const draw = () => {
    const c = SPICE_WHEEL[idx[cur]]; const [cx, cy] = pos(idx[cur]);
    $('#swLines').innerHTML = c[4].map((k) => { const [x, y] = pos(idx[k]); return `<path d="M${cx} ${cy}Q50 50 ${x} ${y}"/>`; }).join('');
    $$('.swn').forEach((b) => { const k = b.dataset.sw; b.classList.toggle('on', k === cur); b.classList.toggle('pal', c[4].includes(k)); b.setAttribute('aria-pressed', String(k === cur)); });
    const pn = SW_PANTRY[cur]; const lv = levelOf(pantryKey(pn)); const uses = dinnerPool(visibleRecipes()).filter((r) => (r.pantry || []).some((x) => x.name === pn)); const cc = cookCounts();
    uses.sort((x, y) => (cc[y.id] || 0) - (cc[x.id] || 0) || x.total - y.total);
    $('#swCenter').innerHTML = `<b>${esc(c[1])}</b><span>${SW_KIND[c[2]]}</span>`;
    $('#swInfo').innerHTML = `<div class="sw-top"><h3>${esc(c[1])}</h3><span class="sw-pill k-${c[2]}">${SW_KIND[c[2]]}</span></div>
      <p class="swk"><span class="swdots" aria-label="Strength ${c[3]} of 3">${[1, 2, 3].map((n) => `<i class="${n <= c[3] ? 'on' : ''}"></i>`).join('')}</span>${c[3] === 3 ? ' Strong — use a light hand' : c[3] === 2 ? ' Medium' : ' Gentle'}${lv ? ` · <span class="sw-lv lv-${lv}">${esc((LEVELS.find((l) => l[0] === lv) || [])[2] || '')}</span>` : ''}</p>
      <p><b>Great in</b> ${esc(c[5])}</p>
      <div class="sw-k">Goes with</div><div class="sw-pals">${c[4].map((k) => `<button data-swp="${k}">${esc(SPICE_WHEEL[idx[k]][1])}</button>`).join('')}</div>
      ${uses.length ? `<div class="sw-k">In ${uses.length} of our dinners</div><div class="sw-uses">${uses.slice(0, 3).map((r) => `<a href="#/r/${r.id}">${esc(r.title)}${svg('chevR')}</a>`).join('')}</div>` : ''}`;
    $$('[data-swp]', $('#swInfo')).forEach((x) => (x.onclick = () => { cur = ui.wheel = x.dataset.swp; draw(); }));
  };
  render(`<div class="wrap wheelpg"><div class="kicker">Season with confidence<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">The spice wheel</h1>
    <p class="lead" style="margin-top:6px">Our dried herbs and mild spices. Tap one to see what it goes with. None of these bring heat.</p>
    <div class="swheel"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" class="ring"/><g id="swLines"></g></svg><div class="swcenter" id="swCenter" aria-hidden="true"></div>
      ${SPICE_WHEEL.map((x, i) => { const [l, t] = pos(i); return `<button class="swn k-${x[2]}" data-sw="${x[0]}" style="left:${l}%;top:${t}%">${esc(x[1])}</button>`; }).join('')}</div>
    <div class="swlegend24" aria-hidden="true">${Object.entries(SW_KIND).map(([k, n]) => `<span class="k-${k}"><i></i>${n}</span>`).join('')}</div>
    <div class="card swinfo sw24" id="swInfo" aria-live="polite"></div>
    <p class="small muted" style="margin-top:10px">Dried herbs are stronger than fresh, so the recipes use less. Crumble them between your fingers to wake them up.</p></div>`, 'wheel');
  $$('.swn').forEach((b) => (b.onclick = () => { cur = ui.wheel = b.dataset.sw; draw(); }));
  draw();
}
function openJarLabel(name, keeps, cat) {
  const opts = [['fridge', 'Fridge', keepDays(keeps.fridge)], ['freezer', 'Freezer', keepDays(keeps.freezer)], ['cupboard', 'Cupboard', keepDays(keeps.room)]].filter((o) => o[2]);
  if (!opts.length) return;
  let where = opts[0][0];
  const fmt = (d) => d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
  const draw = (b) => {
    const o = opts.find((x) => x[0] === where); const best = new Date(); best.setDate(best.getDate() + o[2]);
    b.innerHTML = `<h2>Jar label</h2><p class="sub">Write this on the jar, and it goes on our pantry shelf so we know when to use it.</p>
      <div class="jarlabel"><b>${esc(name)}</b><span>made ${fmt(new Date())}</span><span>best by ${fmt(best)}</span><small>${esc(o[1])}</small></div>
      ${opts.length > 1 ? `<div class="seg jarseg" role="group" aria-label="Where it's kept">${opts.map(([k, n]) => `<button data-jw="${k}" class="${k === where ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}
      <div class="foot"><button class="btn" data-close>Cancel</button><button class="btn gold" id="jarSave">Add to the pantry</button></div>`;
    $$('[data-jw]', b).forEach((x) => (x.onclick = () => { where = x.dataset.jw; draw(b); }));
    $('#jarSave', b).onclick = () => {
      const key = pantryKey(name + ' homemade'); const iso = best.toISOString().slice(0, 10);
      state.pantry[key] = { ...(state.pantry[key] || {}), name: `${name} (homemade)`, cat: where === 'freezer' ? 'frozen' : cat, level: 'lots', useBy: iso, zone: where, jar: { made: todayISO(), where }, at: now() };
      save(); closeSheet(); toast(`${name} is on the ${o[1].toLowerCase()} shelf · best by ${fmt(best)}`);
    };
  };
  openSheet('<div></div>', (b) => draw(b));
}
// ---------------------------------------------------------------- the 2.0 update: us, the planner and the box (#82, #118, #117, #120, #92)
// #82: a taste map from our hearts and loves — six flavours, one shape each
const FLAVOURS = [['creamy', 'Creamy', /cream|alfredo|chees|mac\b|macaroni|chowder|stroganoff|carbonara|rosé|butter chicken|scalloped|mash/i], ['crispy', 'Crispy', /crisp|crunch|fried|fries|air fryer|panko|schnitzel|tender|katsu|wings|breaded|fish & chips/i],
  ['sweet', 'Sweet', /honey|maple|sweet|teriyaki|bbq|orange|glaze|cranberry|apple|cake|cookie|tart|bars|toffee|fudge|muffin|roll/i], ['savoury', 'Savoury', /gravy|roast|garlic|beef|stew|meatball|bolognese|shepherd|meatloaf|sausage|bacon|ham|steak/i],
  ['fresh', 'Fresh', /lemon|lime|greek|herb|salad|tzatziki|cucumber|souvlaki|shawarma|bowl|dill|wrap/i], ['cosy', 'Cosy', /soup|pie\b|casserole|chili|stew|dumpling|bake|lasagna|ziti|chowder|pot roast/i]];
function tasteMap() {
  const sc = { Corey: {}, Faith: {} }; let pts = 0;
  const add = (id, n, w) => { const r = summary(id); if (!r) return; const t = r.title + ' ' + (r.subtitle || ''); FLAVOURS.forEach(([k, , rx]) => { if (rx.test(t)) { sc[n][k] = (sc[n][k] || 0) + w; pts++; } }); };
  realDinners().forEach((c) => Object.entries(c.hearts || {}).forEach(([n, h]) => sc[n] && h && add(c.recipeId, n, h - 2)));
  Object.entries(state.favBy || {}).forEach(([id, w]) => ['Corey', 'Faith'].forEach((n) => w[n] && add(id, n, 4)));
  if (pts < 4) return null;
  const norm = (o) => { const m = Math.max(1, ...FLAVOURS.map(([k]) => o[k] || 0)); return FLAVOURS.map(([k]) => Math.max(0.08, (o[k] || 0) / m)); };
  return { Corey: norm(sc.Corey), Faith: norm(sc.Faith) };
}
function tasteMapHTML() {
  const tm = tasteMap();
  if (!tm) return `<div class="sec"><div class="sec-title">Our taste map</div><div class="card"><p class="small">Rate a few dinners with hearts (or tap who loves it on a recipe) and a little map of what each of us loves appears here.</p></div></div>`;
  const N = FLAVOURS.length; const P = (i, v) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return [120 + Math.cos(a) * 78 * v, 105 + Math.sin(a) * 78 * v]; };
  const poly = (vals) => vals.map((v, i) => P(i, v).map((x) => x.toFixed(1)).join(',')).join(' ');
  const both = FLAVOURS.filter((_, i) => tm.Corey[i] >= 0.6 && tm.Faith[i] >= 0.6).map(([, n]) => n.toLowerCase());
  return `<div class="sec"><div class="sec-title">Our taste map</div><div class="card tmap"><svg viewBox="0 0 240 212" role="img" aria-label="Taste map${both.length ? ': we both love ' + both.join(' and ') : ''}">
    ${[0.33, 0.66, 1].map((v) => `<polygon class="grid" points="${poly(Array(N).fill(v))}"/>`).join('')}${FLAVOURS.map((_, i) => `<path class="grid" d="M120 105L${P(i, 1).map((x) => x.toFixed(1)).join(' ')}"/>`).join('')}
    <polygon class="tc" points="${poly(tm.Corey)}"/><polygon class="tf" points="${poly(tm.Faith)}"/>
    ${FLAVOURS.map(([, n], i) => { const [x, y] = P(i, 1.2); return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle">${n}</text>`; }).join('')}</svg>
    <div class="tlegend"><span><i class="tc"></i>Corey</span><span><i class="tf"></i>Faith</span></div>
    <p class="small">${both.length ? `We both love <b>${both.join(' and ')}</b> — easy wins for a night we can't decide.` : 'Different tastes — good thing we take turns picking.'}</p></div></div>`;
}
// #120 + #92: the planner page — the week as a café chalkboard, and the big-meal countdown working back from dinner
function holidayDateFor(name) {
  const t = new Date(); t.setHours(0, 0, 0, 0); const y = t.getFullYear();
  const h = HOLIDAYS.find((x) => x[1] === name || name.startsWith(x[1].split('’')[0])); let f = /christmas/i.test(name) ? (yy) => new Date(yy, 11, 25) : h && HOLIDAY_DAY[h[0]];
  if (!f) return isoPlus(7); let d = f(y); if (d < t) d = f(y + 1); return isoOf(d);
}
function chalkHTML() {
  const days = Array.from({ length: 7 }, (_, i) => isoPlus(i));
  const planned = days.filter((iso) => plannedFor(iso) && summary(plannedFor(iso))).length;
  return `<div class="chalk"><div class="ch-in"><div class="ch-h">This week's menu<small class="ch-n">${planned} of 7 planned</small></div><ul>${days.map((iso, i) => {
    const pid = plannedFor(iso); const r = pid && summary(pid); const d = dateOf(iso);
    return `${i > 0 && d.getDay() === 1 ? '<li class="ch-wk">Next week</li>' : ''}<li><span class="ch-d">${i === 0 ? 'Tonight' : esc(d.toLocaleDateString('en-CA', { weekday: 'short' })) + ' ' + d.getDate()}</span>${r ? `<a href="#/r/${r.id}">${esc(r.title)}</a>` : '<button class="ch-e ch-add" type="button" aria-label="Plan a dinner for this day">+ plan</button>'}</li>`; }).join('')}</ul>
    <div class="ch-f">♥ Corey &amp; Faith</div></div></div>`;
}
async function countdownSteps(hm) {
  const [h, m] = (hm.eat || '17:30').split(':').map(Number); const eat = dateOf(hm.date); eat.setHours(h, m || 0, 0, 0); const steps = [];
  for (const id of hm.ids) {
    const s = summary(id); if (!s) continue; const full = await getRecipe(id); const sweet = courseOf(s).includes('dessert');
    const start = sweet ? new Date(eat.getTime() - 864e5) : new Date(eat - (s.total || 30) * 6e4 - 5 * 6e4);
    if (sweet) start.setHours(14, 0, 0, 0);
    if (full && full.thaw && full.thaw.item) { const th = new Date(start.getTime() - full.thaw.hours * 36e5); th.setHours(th.getHours() < 12 ? 9 : 18, 0, 0, 0); steps.push({ at: th, t: `Move the ${full.thaw.item} to the fridge to thaw (about ${full.thaw.hours} hours)`, id }); }
    steps.push({ at: start, t: sweet ? `Make ${s.title} — it keeps until tomorrow` : `Start ${s.title}`, id });
  }
  steps.push({ at: eat, t: 'Dinner ♥' }); return steps.sort((a, b) => a.at - b.at);
}
// 2.4 part 2: the planner gets a week summary under the chalkboard (planned nights, rough cost, time at the stove)
// and three quick dinner ideas that drop straight into the next open night
function planStatsHTML() {
  const days = Array.from({ length: 7 }, (_, i) => isoPlus(i)); const ids = days.map(plannedFor);
  const got = ids.filter(Boolean).map(summary).filter(Boolean); const cost = got.reduce((a, r) => a + Number(r.cost || 0), 0); const mins = got.reduce((a, r) => a + Number(r.total || 0), 0);
  return `<div class="plstats"><div><span class="pldots">${ids.map((x) => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span><b>${got.length}<small>/7</small></b><span>nights planned</span></div>
    <div><b>${got.length ? '~' + money(cost) : '—'}</b><span>for the plan</span></div><div><b>${got.length ? (mins >= 120 ? (mins / 60).toFixed(1).replace('.0', '') + ' h' : mins + ' min') : '—'}</b><span>at the stove</span></div></div>`;
}
function gapIdeasHTML() {
  const open = Array.from({ length: 7 }, (_, i) => isoPlus(i)).find((iso) => !plannedFor(iso)); if (!open) return '';
  const week = new Set(Array.from({ length: 7 }, (_, i) => plannedFor(isoPlus(i))).filter(Boolean)); const cc = cookCounts();
  const skip = /dessert|side|breakfast|blend/; const L = visibleRecipes().filter((r) => !week.has(r.id) && !['christmas', 'holidays', 'spice-blends'].includes(r.category) && !((r.tags || {}).course || []).some((c) => skip.test(c)) && Number(r.total || 99) <= 45)
    .sort((a, b) => (cc[a.id] || 0) - (cc[b.id] || 0) || a.total - b.total || (a.id < b.id ? -1 : 1));
  const day = new Date().getDate(); const pick = L.length > 3 ? [0, 1, 2].map((k) => L[(day * 3 + k * 5) % L.length]).filter((x, i, a) => a.indexOf(x) === i) : L;
  if (!pick.length) return '';
  return `<div class="sec gapideas"><div class="sec-title">Fill ${open === todayISO() ? 'tonight' : esc(dayWord(open))}</div>${pick.map((r) => `<div class="gaprow"><a class="gi" href="#/r/${r.id}"><span class="im">${r.image ? img(thumb(r.image), r.title) : placeholderArt(r)}</span><span class="gt"><b>${esc(r.title)}</b><small>${r.total} min · ${esc(r.price || '')}</small></span></a><button class="btn sm gold" data-gap="${r.id}|${open}" aria-label="Plan ${esc(r.title)} for ${esc(dayWord(open))}">Plan</button></div>`).join('')}</div>`;
}
async function viewPlanner() {
  setTop({ title: 'THE PLANNER', back: '#/' });
  const hm = state.hmenu && state.hmenu.date >= todayISO() ? state.hmenu : null;
  render(`<div class="wrap plannerpg"><div class="kicker">The week ahead<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">The planner</h1>
    ${chalkHTML()}${planStatsHTML()}<button class="btn ghost block" id="plWeek" style="margin-top:12px">${svg('calendar')}Plan the week</button>
    ${gapIdeasHTML()}
    <div class="sec" id="plCount">${hm ? '<div class="sec-title">Countdown</div>' : `<div class="sec-title">Big meal countdown</div><div class="card"><p class="small">Planning a holiday dinner? Build the menu on the ${xmasOn() ? 'Christmas tab' : 'Holidays page'}, then tap “Put the countdown on the planner”. It works back from dinner time: thawing, make-ahead desserts and when each dish goes in.</p></div>`}</div></div>`, 'planner');
  $('#plWeek').onclick = () => openWeekPlan();
  $$('[data-gap]').forEach((b) => (b.onclick = () => { const [rid, iso] = b.dataset.gap.split('|'); if (!summary(rid) || plannedFor(iso)) return; state.plan[iso] = { recipeId: rid, by: state.profile.me || null, at: now(), ...(iso === todayISO() ? { synced: 1 } : {}) }; save(); toast(`${summary(rid).title} · ${dayWord(iso)} ♥`); viewPlanner(); }));
  $$('.ch-add').forEach((b) => (b.onclick = () => openWeekPlan()));
  if (!hm) return;
  const steps = await countdownSteps(hm); const box = $('#plCount'); if (!box || location.hash !== '#/planner') return;
  let last = ''; box.innerHTML = `<div class="sec-title">${esc(hm.name)} countdown<button class="act" id="plClear">Clear</button></div><ol class="cdown">${steps.map((x) => { const day = x.at.toDateString(); const head = day !== last ? `<li class="cd-day">${esc(x.at.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }))}</li>` : ''; last = day;
    return `${head}<li class="cd-step"><b>${esc(fmtTime(x.at))}</b>${x.id ? `<a href="#/r/${x.id}">${esc(x.t)}</a>` : `<span>${esc(x.t)}</span>`}</li>`; }).join('')}</ol>`;
  $('#plClear').onclick = () => { delete state.hmenu; save(); viewPlanner(); };
}
// #117: the family recipe box — heirlooms (family recipes, plus any we add) as handwritten index cards in a wooden box
const inBox = (r) => !!r && (r.family || !!(state.familyBox || {})[r.id]);
// 2.4 part 3: the recipe box gets a head (cards, made, the most-loved card) and an A–Z tab row that jumps to a card;
// when it's empty it suggests the dinners we've made most, the likeliest family keepers
function boxHead(list) {
  if (!list.length) return '';
  const cc = cookCounts(); const made = list.filter((r) => cc[r.id]).length; const top = list.slice().sort((a, b) => (cc[b.id] || 0) - (cc[a.id] || 0))[0];
  const letters = [...new Set(list.map((r) => r.title.charAt(0).toUpperCase()))];
  return `<div class="bxhead24"><div><b>${list.length}</b><span>card${list.length === 1 ? '' : 's'}</span></div><div><b>${made}</b><span>made</span></div>${top && cc[top.id] ? `<div class="bx-top"><span>Most loved</span><b>${esc(top.title)}</b></div>` : ''}</div>
    ${letters.length > 1 ? `<div class="bxaz24" role="group" aria-label="Jump to a letter">${letters.map((L) => `<button data-ibj="${esc(L)}">${esc(L)}</button>`).join('')}</div>` : ''}`;
}
function boxEmpty() {
  const cc = cookCounts(); const ideas = visibleRecipes().filter((r) => cc[r.id] && !inBox(r)).sort((a, b) => cc[b.id] - cc[a.id]).slice(0, 3);
  return `<div class="bxempty24"><b class="hw-kalam">The box is waiting for its first card</b><span>On any recipe, tap “Keep in the family box” under our notes.</span>
    ${ideas.length ? `<div class="bx-k">Keepers, maybe?</div>${ideas.map((r) => `<a href="#/r/${r.id}">${esc(r.title)}<small>made ${cc[r.id]}×</small></a>`).join('')}` : ''}</div>`;
}
function viewBox() {
  setTop({ title: 'FAMILY RECIPE BOX', back: '#/' });
  const list = visibleRecipes().filter(inBox).sort((a, b) => (a.family === b.family ? a.title.localeCompare(b.title) : a.family ? -1 : 1));
  render(`<div class="wrap boxpg"><div class="kicker">Handed down<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">The family recipe box</h1>
    <p class="lead" style="margin-top:6px">The recipes that came from someone we love, kept apart from the rest of the book.</p>
    ${boxHead(list)}
    <div class="rbox"><div class="rbox-lid" aria-hidden="true"></div><div class="rbox-in">${list.length ? list.map((r, i) => { const st = state.stories[r.id] != null ? state.stories[r.id] : ''; const ph = (state.photos[r.id] || [])[0]; const n = realDinners().filter((c) => c.recipeId === r.id).length;
      const L = r.title.charAt(0).toUpperCase(); const first = list.findIndex((x) => x.title.charAt(0).toUpperCase() === L) === i;
      return `<a class="icard" ${first ? `id="ib-${esc(L)}"` : ''} href="#/r/${r.id}" style="--r:${(i % 2 ? 0.6 : -0.5)}deg"><span class="itab">${esc(r.title.charAt(0))}</span>${ph ? `<img src="${ph.data}" alt="">` : r.image ? img(thumb(r.image), '') : ''}<span class="itx"><b class="hw-kalam">${esc(r.title)}</b>${st ? `<small>${esc(st.split(/(?<=[.!?])\s/)[0])}</small>` : r.subtitle ? `<small>${esc(r.subtitle)}</small>` : ''}<em>${n ? `made ${n} time${n === 1 ? '' : 's'}` : 'not made yet'}</em></span></a>`; }).join('')
      : boxEmpty()}</div><div class="rbox-front" aria-hidden="true"></div></div>
    <p class="small muted" style="margin-top:10px">Add any recipe from its page: “Keep in the family box”, under our notes.</p></div>`, 'box');
  $$('[data-ibj]').forEach((b) => (b.onclick = () => { const t = document.getElementById('ib-' + b.dataset.ibj); if (t) t.scrollIntoView({ block: 'center' }); }));
}
// #118: the dinner passport — a stamp for each cuisine we've cooked
const CUISINES = [['italian', 'Italian', /lasagna|ziti|parm|alfredo|bolognese|pizza|risotto|carbonara|tortellini|marsala|piccata|spaghetti|rigatoni|penne|garlic bread|minestrone/i, 'pasta-italian'],
  ['chinese', 'Chinese takeout', /fried rice|lo mein|chow mein|sweet and sour|cashew|ginger beef|egg roll|orange chicken|mongolian|broccoli beef|beef (and|&) broccoli|sesame/i, 'takeout-at-home'],
  ['mexican', 'Mexican', /taco|burrito|quesadilla|enchilada|fajita|nacho|tortilla/i], ['greek', 'Greek', /greek|souvlaki|tzatziki|gyro/i],
  ['canadian', 'Canadian', /poutine|maple|nanaimo|butter tart|tourti|donair|peameal|split pea/i], ['american', 'American diner', /burger|mac and cheese|macaroni|pulled pork|sloppy|meatloaf|wings|bbq|cornbread|chili\b|grilled cheese|drumstick|philly|diner|casserole/i],
  ['british', 'British', /fish & chips|fish and chips|shepherd|cottage pie|scone|pot pie|shortbread|sticky toffee|trifle|sausages & mash/i], ['indian', 'Indian', /butter chicken|tikka|curry|korma|naan/i],
  ['japanese', 'Japanese', /teriyaki|katsu|ramen|tempura/i], ['middleeast', 'Middle Eastern', /shawarma|falafel|hummus|kebab/i], ['swedish', 'Swedish', /swedish/i], ['german', 'German', /schnitzel|spaetzle|strudel/i],
  ['french', 'French', /french|gratin|crêpe|crepe|bourguignon|quiche|scalloped/i], ['thai', 'Thai', /thai|peanut|satay/i], ['eastern', 'Eastern European', /cabbage roll|perog|pierog|stroganoff|goulash/i]];
const cuisinesOf = (r) => (r ? CUISINES.filter(([, , rx, cat]) => rx.test(r.title + ' ' + (r.subtitle || '')) || (cat && r.category === cat)).map(([k]) => k) : []);
function passport() {
  const book = {}, got = {}; visibleRecipes().forEach((r) => cuisinesOf(r).forEach((k) => { book[k] = (book[k] || 0) + 1; }));
  realDinners().forEach((c) => cuisinesOf(summary(c.recipeId)).forEach((k) => { const g = got[k] || (got[k] = { n: 0, first: c.date }); g.n++; if (c.date < g.first) g.first = c.date; }));
  return CUISINES.filter(([k]) => book[k]).map(([k, n]) => ({ k, n, book: book[k], got: got[k] || null }));
}
// 2.4 part 3: the passport opens on a cover with our progress and the next stamp to earn (the quickest dinner from
// a place we haven't cooked yet); every stamp opens a dinner from that place
function viewPassport() {
  setTop({ title: 'DINNER PASSPORT', back: '#/us' });
  const l = passport(); const n = l.filter((x) => x.got).length;
  const recs = (k) => dinnerPool(visibleRecipes()).filter((r) => cuisinesOf(r).includes(k)).sort((a, b) => a.total - b.total);
  const todo = l.filter((x) => !x.got).map((x) => ({ x, r: recs(x.k)[0] })).filter((y) => y.r);
  const nx = todo.length ? todo[Math.floor(Date.now() / 6048e5) % todo.length] : null;
  render(`<div class="wrap passpg"><div class="kicker">Corey ♥ Faith<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Our dinner passport</h1>
    <div class="ppcover24"><div class="pc-k">${svg('star')}Passport of Corey &amp; Faith</div><div class="pc-n"><b>${n}</b><span>of ${l.length} stamps</span></div>
      <div class="pc-dots" aria-hidden="true">${l.map((x) => `<i class="${x.got ? 'on' : ''}"></i>`).join('')}</div>
      <p>${n === l.length ? 'Every stamp collected. World travellers, at our own table ♥' : 'Cook a dinner from a new place and it gets stamped.'}</p></div>
    ${nx ? `<a class="ppnext24" href="#/r/${nx.r.id}"><span class="pn-k">Next stamp to earn · ${esc(nx.x.n)}</span><b>${esc(nx.r.title)}</b><small>${nx.r.total} min · ${esc(nx.r.price || '')}</small>${svg('chevR')}</a>` : ''}
    <div class="ppgrid">${l.map((x, i) => { const r = recs(x.k)[0]; const inner = `<b>${esc(x.n)}</b>${x.got ? `<span>${x.got.n}× · since ${esc(dateOf(x.got.first).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' }))}</span>` : `<span>not yet · ${x.book} in the book</span>`}`;
      return r ? `<a class="stamp2 ${x.got ? 'got' : ''}" href="#/r/${r.id}" style="--r:${((i * 37) % 13) - 6}deg" aria-label="${esc(x.n)}: ${x.got ? 'stamped' : 'not yet'}, open ${esc(r.title)}">${inner}</a>` : `<div class="stamp2 ${x.got ? 'got' : ''}" style="--r:${((i * 37) % 13) - 6}deg">${inner}</div>`; }).join('')}</div></div>`, 'passport');
}
// ---------------------------------------------------------------- the 2.0 update: holiday menus and surprises (#93, #81)
// #93: pick a main, sides and a dessert from a holiday's recipes, then get one merged grocery list and one timeline
function openHolidayMenu(list, name) {
  const by = (c) => list.filter((r) => courseOf(r).includes(c));
  const mains = by('main'), sides = by('side'), sweets = by('dessert');
  const pick = { main: mains[0] ? mains[0].id : null, sides: new Set(sides.slice(0, 2).map((r) => r.id)), dessert: sweets[0] ? sweets[0].id : null };
  let eat = state.settings.dinnerAt || '17:30';
  const chosen = () => [pick.main, ...pick.sides, pick.dessert].filter(Boolean).map(summary).filter(Boolean);
  const timeline = () => { const [h, m] = eat.split(':').map(Number); const at = new Date(); at.setHours(h, m || 0, 0, 0);
    return chosen().map((s) => ({ s, start: new Date(at - (s.total || 30) * 6e4 - (courseOf(s).includes('dessert') ? 0 : 5 * 6e4)) })).sort((a, b) => a.start - b.start); };
  const row = (r, kind, on) => `<button class="hm-pick ${on ? 'on' : ''}" data-hm="${kind}:${r.id}"><span class="box">${CHECK}</span><span><b>${esc(r.title)}</b><small>${r.total} min · ${esc(r.price || '')}</small></span></button>`;
  const draw = (b) => {
    const tl = timeline();
    b.innerHTML = `<h2>${esc(name)} menu</h2><p class="sub">Pick a main, sides and something sweet. We'll make one list and a timeline.</p>
      ${mains.length ? `<div class="fgroup"><h4>The main</h4>${mains.map((r) => row(r, 'main', pick.main === r.id)).join('')}</div>` : ''}
      ${sides.length ? `<div class="fgroup"><h4>Sides</h4>${sides.map((r) => row(r, 'side', pick.sides.has(r.id))).join('')}</div>` : ''}
      ${sweets.length ? `<div class="fgroup"><h4>Something sweet</h4>${sweets.map((r) => row(r, 'dessert', pick.dessert === r.id)).join('')}</div>` : ''}
      <div class="fgroup"><h4>Timeline</h4><div class="field"><label for="hmEat">We eat at</label><input id="hmEat" type="time" value="${eat}"></div>
      ${tl.length ? `<ol class="hm-tl">${tl.map((x) => `<li><b>${esc(fmtTime(x.start))}</b><span>Start ${esc(x.s.title)}${courseOf(x.s).includes('dessert') ? ' (it can be made ahead)' : ''}</span></li>`).join('')}<li><b>${esc(fmtTime(new Date(new Date().setHours(...eat.split(':').map(Number), 0, 0))))}</b><span>Dinner ♥</span></li></ol>` : '<p class="small muted">Pick a dish to see when to start.</p>'}</div>
      ${tl.length ? `<button class="linkbtn hm-plan" id="hmPlan">${svg('calendar')}Put the countdown on the planner ›</button>` : ''}
      <div class="foot"><button class="btn" data-close>Close</button><button class="btn gold" id="hmList" ${tl.length ? '' : 'disabled'}>Add it all to the list</button></div>`;
    $('#hmPlan', b) && ($('#hmPlan', b).onclick = () => { state.hmenu = { name, ids: chosen().map((x) => x.id), eat, date: holidayDateFor(name), at: now() }; save(); closeSheet(); go('#/planner'); });
    $$('[data-hm]', b).forEach((x) => (x.onclick = () => { const [k, id] = x.dataset.hm.split(':'); if (k === 'side') { if (pick.sides.has(id)) pick.sides.delete(id); else pick.sides.add(id); } else pick[k] = pick[k] === id ? null : id; const y = b.parentElement.scrollTop; draw(b); b.parentElement.scrollTop = y; }));
    $('#hmEat', b).onchange = (e) => { if (e.target.value) { eat = e.target.value; const y = b.parentElement.scrollTop; draw(b); b.parentElement.scrollTop = y; } };
    $('#hmList', b).onclick = () => {
      let n = 0; chosen().forEach((s) => (s.pantry || []).forEach((p) => { const k = pantryKey(p.name); if (!['lots', 'have'].includes(levelOf(k)) && addGrocery(p.name, p.cat, k, s.title)) n++; }));
      save(); closeSheet(); toast(n ? `Added ${n} thing${n === 1 ? '' : 's'} for the ${name} menu` : 'Everything is already on the list or in the pantry', 'See the list', () => go('#/grocery'));
    };
  };
  openSheet('<div></div>', (b) => draw(b));
}
// ---------------------------------------------------------------- the 2.0 update: speed and reach (#110, #111)
// #110: after Home settles, quietly fetch the recipes we're most likely to open next (tonight, the pick, the open
// bookmark, the last one viewed) and decode their photos, so they open instantly
function warmNext() {
  const b = state.bookmark; const t = tonightPlan();
  const ids = [t && t.recipeId, ui.pick, b && /^#\/r\//.test(b.h) ? b.h.slice(4) : null, state.recent[0]].filter((id, i, a) => id && a.indexOf(id) === i && summary(id)).slice(0, 3);
  const run = () => ids.forEach((id) => { getBaseRecipe(id).catch(() => {}); const s = summary(id); if (s && s.image) { const im = new Image(); im.decoding = 'async'; im.src = s.image; } });
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 2500 }); else setTimeout(run, 1200);
}
// #111: whenever the cook-mode button is off screen, a small Cook button waits at thumb height
function thumbCook() {
  const old = $('#thumbCook'); if (old) old.remove();
  const src = $('#cookBtn'); const v = $('#view'); if (!src || !('IntersectionObserver' in window)) return;
  const b = document.createElement('button'); b.id = 'thumbCook'; b.className = 'thumbcook'; b.hidden = true; b.innerHTML = `${svg('play')}<span>Cook</span>`; b.setAttribute('aria-label', 'Step-by-step cook mode');
  b.onclick = () => src.click(); document.body.appendChild(b);
  const io = new IntersectionObserver(([e]) => { b.hidden = e.isIntersecting; }, { root: v });
  io.observe(src);
  const off = () => { io.disconnect(); b.remove(); window.removeEventListener('hashchange', off); };
  window.addEventListener('hashchange', off);
}
// ---------------------------------------------------------------- the 2.0 update: Pantry shelves (#66) and eat me first (#70)
// one way to set a stock level (list row or item sheet): Out adds it to the grocery list when auto-restock is on
function pantrySetLevel(x, l) {
  setLevel(x.key, x.name, x.cat, l);
  let added = false;
  if (levelOf(x.key) === 'out' && state.settings.autoRestock !== false && !onList(x.key)) { addGrocery(x.name, x.cat, x.key, 'Restock'); save(); added = true; }
  if (location.hash === '#/pantry/spices') viewPantrySpices(); else if (/^#\/pantry/.test(location.hash)) viewPantry();
  if (added) toast(`${x.name} is out — added to the grocery list`, 'Undo', () => { Object.values(state.grocery).forEach((g) => { if (g.key === x.key && !g.checked && g.from === 'Restock') delete state.grocery[g.id]; }); save(); if (location.hash === '#/pantry/spices') viewPantrySpices(); else if (/^#\/pantry/.test(location.hash)) viewPantry(); });
}
// #70: what's closest to its date, in a little basket, each with a dinner that uses it
function eatFirstHTML(cat) {
  const dinners = dinnerPool(visibleRecipes());
  const list = Object.entries(state.pantry).map(([k, p]) => ({ k, p, d: useByDays(p) })).filter((x) => x.d != null && x.d >= -2 && x.d <= 4 && cat[x.k] && x.p.level !== 'out').sort((a, b) => a.d - b.d).slice(0, 4);
  if (!list.length) return '';
  const when = (d) => (d < 0 ? 'past its date' : d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`);
  return `<div class="eatfirst"><div class="ef-k"><i class="ef-basket"></i>Eat me first</div><ul>${list.map(({ k, p, d }) => {
    const r = dinners.find((rr) => (rr.pantry || []).some((q) => pantryKey(q.name) === k));
    return `<li class="${d <= 0 ? 'due' : ''}"><button class="ef-n" data-pk="${k}"><b>${esc(p.name || cat[k].name)}</b><small>${when(d)}</small></button>${r ? `<a href="#/r/${r.id}">${esc(r.title)}${svg('chevR')}</a>` : ''}</li>`; }).join('')}</ul></div>`;
}
// #66: the pantry as drawn shelves: fridge, freezer, cupboard and spice rack, each item a little container showing how full it is
// 2.3: every pantry item stands on the shelves, drawn as the real thing at its stock level (js/pantry-art.js), grouped
// into proper shelves (produce, meat & fish, dairy & eggs…). Items with no level yet stand faded until they're set.
const PA_ZONE = { produce: 'fridge', meat: 'fridge', dairy: 'fridge', frozen: 'freezer', spices: 'rack', 'hm-fridge': 'fridge', 'hm-cupboard': 'cupboard', 'hm-freezer': 'freezer' };
// 2.4: a homemade jar keeps the spot we chose when we jarred it (pantry[k].jar.where); everything else sits on its shelf group
const PA_HOME = [['hm-fridge', 'Homemade · fridge'], ['hm-cupboard', 'Homemade · cupboard'], ['hm-freezer', 'Homemade · freezer']];
const paGroupOf = (x) => { const j = state.pantry[x.key] && state.pantry[x.key].jar; return j && j.where ? 'hm-' + j.where : window.PantryArt.group(x.name, x.cat); };
const PA_PREV = new Map(); // key -> level at the last render, so a changed level can cross-fade to its new art
const paGroups = (list) => [...PA_HOME, ...window.PantryArt.GROUPS].map(([g, label]) => [g, label, list.filter((x) => paGroupOf(x) === g).sort((a, b) => a.name.localeCompare(b.name))]).filter((x) => x[2].length);
// one drawn item on a shelf; when its level changed since the last render the old art fades out under the new
function paTile(x, attr = `data-pk="${x.key}"`, lvl, none = 'Not set') {
  const A = window.PantryArt; const l = lvl === undefined ? levelOf(x.key) : lvl; const prev = PA_PREV.get(x.key); PA_PREV.set(x.key, l);
  const lw = l ? (LEVELS.find((v) => v[0] === l) || [])[2] : none;
  const art = !reducedMotion() && prev !== undefined && prev !== l ? A.svg(x.name, x.cat, prev || 'have', 'pa-old') + A.svg(x.name, x.cat, l || 'have', 'pa-new') : A.svg(x.name, x.cat, l || 'have');
  return `<button class="pa-tile lv-${l || 'none'}" ${attr} aria-label="${esc(x.name)}: ${esc(lw)}"><i class="pa-art">${art}</i><b>${esc(x.name)}</b><small>${esc(lw)}</small></button>`;
}
// 2.3: remembered view choices (their own key, so ourkitchen.v1 is never touched by a toggle)
const VIEWS_KEY = 'ourkitchen.views';
const viewPref = (k, d) => { try { return (JSON.parse(localStorage.getItem(VIEWS_KEY) || '{}') || {})[k] || d; } catch (e) { return d; } };
const setViewPref = (k, v) => { try { const o = JSON.parse(localStorage.getItem(VIEWS_KEY) || '{}') || {}; o[k] = v; localStorage.setItem(VIEWS_KEY, JSON.stringify(o)); } catch (e) {} };
const viewSeg = (k, cur, opts) => `<div class="seg pvseg" role="group" aria-label="View">${opts.map(([v, label, ic]) => `<button data-vw="${k}:${v}" aria-pressed="${cur === v}" class="${cur === v ? 'on' : ''}">${svg(ic)}${label}</button>`).join('')}</div>`;
const jumpChips = (groups) => `<div class="pjump" role="navigation" aria-label="Jump to a shelf">${groups.map(([g, label, n, of]) => `<button class="chip" data-pj="${g}">${esc(label)}<span>${of == null ? n : n + '/' + of}</span></button>`).join('')}</div>`;
function bindViewBits(redraw) {
  $$('[data-vw]').forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.vw.split(':'); setViewPref(k, v); redraw(); }));
  $$('[data-pj]').forEach((b) => (b.onclick = () => { const z = $('#pz-' + b.dataset.pj); if (z) z.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }));
}
// 2.3: the full spice rack — every spice from our recipes and every blend, on wooden rack rows by kind
const SPICE_KINDS = [['basics', 'Everyday basics', /^(salt|black pepper|garlic powder|onion powder|sesame seeds)$/i], ['herbs', 'Dried herbs', /dried|bay leaves|italian/i], ['warm', 'Warm & sweet', /cinnamon|nutmeg|cloves|allspice|ginger/i], ['smoky', 'Smoky & savoury', /paprika|chili|cumin|coriander|taco|turmeric|garam|curry|cayenne/i]];
// 2.4: the SPICE RACK is two places. #/spices is the Home hub (like the Sauce Shelf): browse every blend and every spice,
// see which dinners use it, open its recipe. No stock anywhere on it. #/pantry/spices is the Pantry's own rack, which
// tracks how full each jar is. The two share the spice list; only the Pantry one reads or writes state.pantry levels.
const spiceCatalog = () => { const cat = pantryCatalog(); return { cat, spices: Object.values(cat).filter((x) => window.PantryArt.group(x.name, x.cat) === 'spices' && !(state.pantry[x.key] && state.pantry[x.key].jar)) }; };
const spiceKinds = (spices) => SPICE_KINDS.map(([k, label]) => [k, label, spices.filter((x) => (SPICE_KINDS.find((q) => q[2].test(x.name)) || SPICE_KINDS[0])[0] === k).sort((a, b) => a.name.localeCompare(b.name))]).filter((g) => g[2].length);
const spiceUse = (x) => { const n = x.recipes.filter((id) => summary(id) && !state.hidden[id] && !state.deleted[id]).length; return n ? 'In ' + n + ' dinner' + (n === 1 ? '' : 's') : 'Added by us'; };
function openSpiceCard(x) {
  const ids = x.recipes.filter((id) => summary(id) && !state.hidden[id] && !state.deleted[id] && summary(id).category !== 'spice-blends');
  openSheet(`<div class="qcard"><div class="qk">Spice Rack · ${esc(spiceUse(x))}</div><h2 class="qt">${esc(x.name)}</h2>
    ${ids.length ? `<div class="qsec">Used in</div>${usedRow(ids.slice(0, 24))}` : '<p class="qs">Not in any dinner yet. Add it from the Pantry if it lives in our cupboard.</p>'}
    <a class="btn ghost block" href="#/pantry/spices" style="margin-top:14px">${svg('pantry')}Is it in our cupboard? Pantry spice rack</a></div>`, (el) => $$('a', el).forEach((a) => a.addEventListener('click', () => closeSheet(true))));
}
function viewSpices() {
  setTop({ title: 'SPICE RACK', back: '#/' });
  const { spices } = spiceCatalog(); const mode = viewPref('spice', state.settings.spiceView || 'rack');
  const kinds = spiceKinds(spices); const blends = blendJarsAll();
  const all = [...(blends.length ? [['blends', 'Our blends', blends]] : []), ...kinds];
  const tile = (x) => `<button class="pa-tile lv-have" data-sp="${x.key}" aria-label="${esc(x.name)}: ${esc(spiceUse(x))}"><i class="pa-art">${window.PantryArt.svg(x.name, 'spices', 'have')}</i><b>${esc(x.name)}</b><small>${esc(spiceUse(x))}</small></button>`;
  const row = (x) => `<button class="sprow" data-sp="${x.key}"><i class="sp-ic">${window.PantryArt.svg(x.name, 'spices', 'have')}</i><span><b>${esc(x.name)}</b><small>${esc(spiceUse(x))}</small></span>${svg('chevR')}</button>`;
  const brow = (r) => `<button class="sprow" data-blend="${r.id}"><i class="sp-ic">${window.PantryArt.svg(r.title, 'spices', 'have')}</i><span><b>${esc(r.title)}</b><small>Our blend · tap for the mix</small></span>${svg('chevR')}</button>`;
  render(`<div class="wrap spicehub"><div class="kicker">Blends, jars &amp; where they go<span class="rule"></span></div><h1 class="h1">Spice Rack</h1>
    <p class="lead hand">Every blend we mix and every spice we cook with, and the dinners that use each one.</p>
    <div class="shelfnav"><a class="chip" href="#/pantry/spices">${svg('pantry')}What’s in our cupboard<span>›</span></a><a class="chip" href="#/sauces">${svg('jar')}All sauces<span>›</span></a><a class="chip" href="#/wheel">${svg('star')}Spice wheel<span>›</span></a></div>
    ${viewSeg('spice', mode, [['rack', 'Rack', 'jar'], ['list', 'List', 'checks']])}
    ${jumpChips(all.map(([g, label, its]) => [g, label, its.length]))}
    ${all.map(([g, label, its]) => mode === 'rack'
      ? (g === 'blends' ? `<section class="sec shelfsec" id="pz-blends"><div class="sec-title">${esc(label)}<span class="act">${its.length}</span></div>
          <div class="rack"><img class="rk" src="${SHELF}rack-back.webp" alt="" decoding="async">${its.slice(0, 8).map(jarBtn).join('')}<img class="rk front" src="${SHELF}rack-front.webp" alt="" decoding="async"></div>
          <div class="slist">${its.map((r) => `<a href="#/r/${r.id}">${esc(r.title)}</a>`).join('')}</div></section>`
        : `<section class="pzone pz2 z-rack sprack" id="pz-${g}"><div class="pz-k">${esc(label)}<span>${its.length} spices</span></div><div class="pa-shelf">${its.map(tile).join('')}</div></section>`)
      : `<div class="pgroup" id="pz-${g}"><div class="gh">${esc(label)}<span>${its.length}</span></div>${its.map(g === 'blends' ? brow : row).join('')}</div>`).join('')}
    <div class="shelflinks" style="margin-top:16px"><a href="#/c/spice-blends">${blends.length} blend recipes ›</a><a href="#/library">Kitchen Library ›</a></div></div>`, 'spices');
  bindViewBits(viewSpices); bindShelves($('#view'));
  const { cat } = spiceCatalog();
  $$('[data-sp]', $('#view')).forEach((b) => (b.onclick = () => openSpiceCard(cat[b.dataset.sp])));
}
// the Pantry's spice rack: stock (lots / have / low / out) for every spice, plus the homemade blend jars we've made
function viewPantrySpices() {
  setTop({ title: 'PANTRY', back: '#/pantry' });
  const { cat, spices } = spiceCatalog(); const mode = viewPref('pspice', state.settings.pantrySpiceView || 'rack');
  const jars = blendJarsAll().map((r) => ({ key: jarKey(r.title), name: r.title, cat: 'spices', recipes: [r.id], blend: 1 })).filter((x) => state.pantry[x.key] && state.pantry[x.key].jar);
  jars.forEach((x) => { cat[x.key] = cat[x.key] || x; });
  const kinds = spiceKinds(spices); const all = [...kinds, ...(jars.length ? [['jars', 'Homemade blend jars', jars]] : [])];
  const items = all.flatMap((g) => g[2]); const counts = { lots: 0, have: 0, low: 0, out: 0, none: 0 }; items.forEach((x) => { counts[levelOf(x.key) || 'none']++; });
  const inStock = (its) => its.filter((x) => ['lots', 'have', 'low'].includes(levelOf(x.key))).length;
  const needs = items.filter((x) => ['low', 'out'].includes(levelOf(x.key)) && !onList(x.key));
  const row = (x) => { const l = levelOf(x.key); return `<div class="prow" data-k="${x.key}"><div class="nm"><button class="nmbtn" data-pk="${x.key}"><i class="sp-ic">${window.PantryArt.svg(x.name, 'spices', l || 'have')}</i>${esc(x.name)}</button>${['low', 'out'].includes(l) ? (onList(x.key) ? '<span class="addl onlist">✓ On list</span>' : `<button class="addl" data-add="${x.key}">+ Grocery list</button>`) : ''}</div>
    <div class="seg">${LEVELS.map(([lk, short, long]) => `<button data-l="${lk}" class="${l === lk ? 'on' : ''}" aria-label="${long}">${short}</button>`).join('')}</div></div>`; };
  render(`<div class="wrap spicepantry"><div class="kicker">What we have<span class="rule"></span></div><h1 class="h1">Pantry Spice Rack</h1>
    <p class="lead hand">How full each jar is. Tap a jar to change it.</p>
    <div class="shelfnav"><a class="chip" href="#/spices">${svg('jar')}All spices<span>›</span></a><a class="chip" href="#/pantry">${svg('pantry')}Whole pantry<span>›</span></a></div>
    ${viewSeg('pspice', mode, [['rack', 'Rack', 'jar'], ['list', 'List', 'checks']])}
    <div class="pstock24"><div class="ps-k">Our stock<span>${counts.lots + counts.have} stocked${counts.none ? ` · ${counts.none} not set yet` : ''}</span></div>${stockBar(counts)}<div class="legend4"><div><b>${counts.lots}</b>Have lots</div><div><b>${counts.have}</b>Have it</div><div><b>${counts.low}</b>Running low</div><div><b>${counts.out}</b>Out</div></div></div>
    ${needs.length ? `<button class="btn plum block" id="addNeeds" style="margin-top:12px">${svg('cart')}Add ${needs.length} low &amp; out to grocery list</button>` : ''}
    ${jumpChips(all.map(([g, label, its]) => [g, label, inStock(its), its.length]))}
    ${all.length ? all.map(([g, label, its]) => mode === 'rack'
      ? `<section class="pzone pz2 z-rack sprack" id="pz-${g}"><div class="pz-k">${esc(label)}<span>${inStock(its)} of ${its.length} in stock</span></div><div class="pa-shelf">${its.map((x) => paTile(x)).join('')}</div></section>`
      : `<div class="pgroup" id="pz-${g}"><div class="gh">${esc(label)}<span>${inStock(its)}/${its.length}</span></div>${its.map(row).join('')}</div>`).join('')
      : '<div class="empty" data-art="shelf" style="margin-top:14px">No spices yet. Add one from the Pantry.</div>'}
    <p class="small muted" style="margin-top:16px;text-align:center">Looking for what goes in a blend or which dinners use a spice? <a href="#/spices">Open the Spice Rack ›</a></p></div>`, 'pspices');
  bindViewBits(viewPantrySpices);
  $$('.pa-tile[data-pk]', $('#view')).forEach((b) => (b.onclick = () => openPantryItem(cat[b.dataset.pk])));
  $$('.prow', $('#view')).forEach((rw) => { const x = cat[rw.dataset.k]; $$('.seg button', rw).forEach((b) => (b.onclick = () => pantrySetLevel(x, b.dataset.l))); $('.nmbtn', rw).onclick = () => openPantryItem(x); });
  $$('[data-add]', $('#view')).forEach((b) => (b.onclick = () => { const x = cat[b.dataset.add]; addGrocery(x.name, x.cat, x.key, 'Pantry'); save(); viewPantrySpices(); toast(`${x.name} added to the list`); }));
  $('#addNeeds') && ($('#addNeeds').onclick = () => { needs.forEach((x) => addGrocery(x.name, x.cat, x.key, 'Pantry')); save(); viewPantrySpices(); toast(`Added ${needs.length} to the grocery list`, 'View', () => go('#/grocery')); });
}
function pantryShelvesHTML(shown) {
  const A = window.PantryArt; const tok = (x) => paTile(x);
  const frz = Object.values(state.freezer); const portions = frz.reduce((a, x) => a + x.portions, 0);
  const groups = paGroups(shown);
  if (!groups.length) return emptyCard('shelf', ui.pantryFilter === 'need' ? 'All stocked up' : ui.pantryFilter === 'unset' ? 'Everything is set' : 'Nothing here yet', ui.pantryFilter === 'need' ? 'Nothing is low or out. The pantry is stocked ♥' : ui.pantryFilter === 'unset' ? 'Every item has a stock level.' : 'Add an item below, or scan a receipt.', ui.pantryFilter === 'all' ? '' : '<button class="chip" data-pf="all">Show everything</button>', 'margin-top:14px');
  const inStock = (its) => its.filter((x) => ['lots', 'have', 'low'].includes(levelOf(x.key))).length;
  return `<div class="pjump" role="navigation" aria-label="Jump to a shelf">${groups.map(([g, label, its]) => `<button class="chip" data-pj="${g}">${esc(label)}<span>${inStock(its)}/${its.length}</span></button>`).join('')}</div>
    ${groups.map(([g, label, its]) => `<section class="pzone pz2 z-${PA_ZONE[g] || 'cupboard'}" id="pz-${g}"><div class="pz-k">${esc(label)}<span>${inStock(its)} of ${its.length} in stock</span></div>
      <div class="pa-shelf">${its.map(tok).join('')}${g === 'frozen' && portions ? `<a class="pa-tile lv-have" href="#/freezer"><i class="pa-art">${A.svg('Frozen portions', 'frozen', 'have')}</i><b>${portions} frozen portion${portions === 1 ? '' : 's'}</b><small>Leftovers</small></a>` : ''}</div></section>`).join('')}`;
}
// ---------------------------------------------------------------- the 2.0 update: cook mode prep screen (#59) and while-you-wait jobs (#61)
// #59: before step 1, every ingredient as a little bowl to get ready. Ticks are the recipe page's own ticks
// (state.checks[id].i), so anything ticked on the page is already done here and the other way round.
function miseDraw(el, sess, d, close, draw) {
  const rr = d.r; const ck = state.checks[d.s.id] || { i: {}, s: {} }; const items = rr.groups.flatMap((g) => g.items.map((it) => [g, it]));
  const n = items.filter(([, it]) => ck.i[it.ref]).length;
  el.dataset.pos = 'prep:' + d.s.id;
  el.innerHTML = `<div class="ctop"><button class="iconbtn" id="cClose" aria-label="Close">${svg('close')}</button><div class="cstep">GET READY</div><div class="ctools"></div></div>
    <div class="cbody mise" id="cBody"><div class="k">${esc(rr.title.toUpperCase())}</div><h2>Mise en place</h2><p class="mise-sub">Measure everything into bowls first, then cooking is calm. Tap a bowl when it's ready.</p>
      ${rr.groups.map((g) => `${g.name ? `<div class="k mise-g">${esc(g.name.toUpperCase())}</div>` : ''}<div class="mbowls">${g.items.map((it) => `<button class="mbowl ${ck.i[it.ref] ? 'done' : ''}" data-mi="${it.ref}" aria-pressed="${!!ck.i[it.ref]}"><i class="mbw">${itemIc(it, 'fic mbi')}</i><span>${ingLine(it, d.f, false, false)}</span></button>`).join('')}</div>`).join('')}
    </div>
    <div class="cnav"><button class="btn" id="cSkip">Skip</button><button class="btn gold" id="cGo">${n === items.length ? 'All set · start step 1' : `Start step 1 · ${n} of ${items.length} ready`}</button></div>`;
  $('#cClose', el).onclick = close;
  const go = () => { sess.prep = false; buzz(12); draw(); };
  $('#cSkip', el).onclick = go; $('#cGo', el).onclick = go;
  $$('[data-mi]', el).forEach((b) => (b.onclick = () => {
    const c = state.checks[d.s.id] || (state.checks[d.s.id] = { i: {}, s: {} }); const k = b.dataset.mi;
    if (c.i[k]) delete c.i[k]; else c.i[k] = 1; save(); buzz(8);
    b.classList.toggle('done', !!c.i[k]); b.setAttribute('aria-pressed', String(!!c.i[k]));
    const m = items.filter(([, it]) => c.i[it.ref]).length; $('#cGo', el).textContent = m === items.length ? 'All set · start step 1' : `Start step 1 · ${m} of ${items.length} ready`;
  }));
}
// #61: during a long timer, one useful job: get a later no-heat step done now, or tidy up
const WAIT_JOBS = ['Wash the bowls and boards you’re finished with', 'Set the table and fill the water glasses', 'Wipe the counter and put the spices back', 'Load the dishwasher with what’s done', 'Put away anything you won’t need again'];
const HEATY = /\b(oven|pan|skillet|heat|boil|simmer|fry|fryer|bake|roast|grill|broil|sear|brown|microwave|cook)\w*/i;
const PREPPY = /\b(whisk|stir together|mix|chop|slice|dice|mince|toss|combine|grate|shred|make the|tear|rinse)\b/i;
function waitTip(r, i) {
  const ahead = r.steps.slice(i + 1).find((s) => PREPPY.test(s.title + ' ' + s.text) && !HEATY.test(s.title + ' ' + s.text));
  return `<div class="waitjob"><span>${svg('clock')}</span><p><b>While you wait</b>${ahead ? `Get ahead: ${esc(ahead.title.replace(/\.$/, ''))} (step ${r.steps.indexOf(ahead) + 1}).` : esc(WAIT_JOBS[(i + r.steps.length) % WAIT_JOBS.length]) + '.'}</p></div>`;
}
// ---------------------------------------------------------------- the 2.0 update: Home (#9, #95, #3, #14, #15, #103)
// #95: Home's sections in the order each of us likes. Saved on this phone only (ourkitchen.home), so Corey's and
// Faith's phones can differ; a section added later slots in after its default neighbour.
ICON.grip = '<path d="M5 8h14M5 12h14M5 16h14"/>';
ICON.thermo = '<path d="M10 4.5a2 2 0 0 1 4 0v9.3a4 4 0 1 1-4 0z"/><path d="M12 9v7"/><circle cx="12" cy="17.2" r="1.2"/>';
// round 2 #2: a shorter Home in a sensible order — today first, then browsing, the pantry, what we've cooked, then reference
const HOME_SECS = [['door', 'Pinned note & who’s cooking'], ['notes', 'Reminders & notes'], ['table', 'The Kitchen Table'], ['cats', 'Categories'], ['moods', 'By the mood'], ['favs', 'Favourites'], ['spices', 'Spice rack & sauces'], ['week', 'Recipe of the week'], ['season', 'In season now'], ['cooked', 'Lately: cooked & viewed'], ['strip', 'Cooked this week'], ['cover', 'This month’s cover'], ['acura', 'Acura’s corner'], ['contents', 'Contents'], ['library', 'Kitchen Library']];
const HOME_KEY = 'ourkitchen.home';
function homeLayout() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(HOME_KEY)) || {}; } catch { o = {}; }
  const known = HOME_SECS.map((x) => x[0]); const order = (o.v === 2 && Array.isArray(o.order) ? o.order : []).filter((k, i, a) => known.includes(k) && a.indexOf(k) === i);
  known.forEach((k, i) => { if (!order.includes(k)) { const prev = known.slice(0, i).reverse().find((p) => order.includes(p)); order.splice(prev ? order.indexOf(prev) + 1 : 0, 0, k); } });
  return { order, hide: new Set((Array.isArray(o.hide) ? o.hide : []).filter((k) => known.includes(k))) };
}
function saveHomeLayout(order, hide) { try { localStorage.setItem(HOME_KEY, JSON.stringify({ v: 2, order, hide: [...hide] })); } catch { /* private mode: keeps this visit only */ } }
// #9: everything that isn't the headline sits quietly together below it
// 2.1 #2: Recently cooked and Recently viewed share one section (a Cooked / Viewed switch), so Home is shorter
function latelyHTML(cooked, viewed) {
  if (!cooked && !viewed) return '';
  if (!cooked || !viewed) return cooked ? `<div class="sec"><div class="sec-title">Recently cooked</div>${cooked}</div>` : `<div class="sec"><div class="sec-title">Recently viewed<a class="act" href="#/found">See all</a></div>${viewed}</div>`;
  const v = ui.lately === 'viewed';
  return `<div class="sec lately"><div class="sec-title">Lately<span class="lyseg" role="tablist" aria-label="Lately"><button role="tab" data-ly="cooked" aria-selected="${!v}" class="${v ? '' : 'on'}">Cooked</button><button role="tab" data-ly="viewed" aria-selected="${v}" class="${v ? 'on' : ''}">Viewed</button></span></div>
    <div class="lypan" data-lyp="cooked" ${v ? 'hidden' : ''}>${cooked}</div><div class="lypan" data-lyp="viewed" ${v ? '' : 'hidden'}>${viewed}<a class="linkbtn lyall" href="#/found">See all ›</a></div></div>`;
}
function bindLately() {
  $$('[data-ly]').forEach((b) => (b.onclick = () => { ui.lately = b.dataset.ly; $$('[data-ly]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); }); $$('[data-lyp]').forEach((p) => (p.hidden = p.dataset.lyp !== ui.lately)); }));
}
function quietNotes(html) { return html.replace(/\s+/g, '') ? `<div class="sec quiet">${html}</div>` : ''; }
// #3: favourites in our own order (state.favOrder); a new favourite goes to the front
function favOrder(recipes) {
  const o = state.favOrder || []; const rank = (id) => { const i = o.indexOf(id); return i < 0 ? -1 : i; };
  return Object.entries(state.favourites).map(([id, t]) => [recipes.find((r) => r.id === id), t]).filter(([r]) => r)
    .sort((a, b) => { const ra = rank(a[0].id), rb = rank(b[0].id); return ra < 0 || rb < 0 ? (ra < 0 && rb < 0 ? b[1] - a[1] : ra < 0 ? -1 : 1) : ra - rb; }).map(([r]) => r);
}
function favShelfHTML(favs) {
  return `<div class="sec" id="favSec"><div class="sec-title">Favourites${favs.length > 1 ? '<span class="act fhint">Hold one to move it</span>' : ''}</div>
    ${favs.length ? `<div class="favshelf"><div class="fs-row" id="favRow">${favs.map((r) => `<a class="fs-card" href="#/r/${r.id}" data-id="${r.id}"><span class="im">${r.image ? img(thumb(r.image), '') : placeholderArt(r)}</span><b>${esc(r.title)}</b>${isCoupleFav(r.id) ? `<i class="gh" title="Both of you love this">${svg('heart')}</i>` : ''}${state.signature === r.id ? '<i class="sg">★</i>' : ''}</a>`).join('')}</div></div>`
      : emptyCard('heart', 'No favourites yet', 'Tap the ♡ on a recipe and it\'ll live here, on our shelf.', '<a class="btn ghost sm" href="#/">Browse recipes</a>')}</div>`;
}
// #3 and #95: press-and-drag to reorder a row or a list. The lifted item follows the finger; the others step aside.
// hold > 0 = long press first (so a sideways swipe still scrolls the shelf); handle = only that part starts a drag.
function dragSort(box, sel, { axis = 'y', hold = 0, handle = null, onDrop }) {
  let it = null, st = null;
  const P = (e) => { const p = e.touches ? e.touches[0] : e; return { x: p.clientX, y: p.clientY }; };
  const off = () => { const m = /translate[XY]\((-?[\d.]+)px/.exec(it.style.transform); return m ? +m[1] : 0; };
  const nat = (el) => { const r = el.getBoundingClientRect(); return (axis === 'x' ? r.left : r.top) - (el === it ? off() : 0); };
  const place = (d) => { it.style.transform = `translate${axis.toUpperCase()}(${d}px) scale(1.04)`; };
  const lift = () => { if (!it) return; st.on = true; it.classList.add('lift'); box.classList.add('sorting'); place(0); };
  const end = () => {
    if (!it) return; clearTimeout(st.t);
    if (st.on) { it.classList.remove('lift'); box.classList.remove('sorting'); it.style.transform = ''; const el = it; const stop = (e) => { e.preventDefault(); e.stopPropagation(); }; el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 400); onDrop([...box.querySelectorAll(sel)].map((x) => x.dataset.id)); }
    it = null; st = null;
  };
  const begin = (e) => {
    if (e.type === 'pointerdown' && (e.pointerType === 'touch' || e.button)) return;
    const h = e.target.closest(handle || sel); const el = h && h.closest(sel); if (!el || !box.contains(el)) return;
    const p = P(e); it = el; st = { x: p.x, y: p.y, shift: 0, on: false };
    if (hold) st.t = setTimeout(lift, hold); else { if (e.cancelable) e.preventDefault(); lift(); }
  };
  const move = (e) => {
    if (!it) return; const p = P(e);
    if (!st.on) { if (Math.abs(p.x - st.x) + Math.abs(p.y - st.y) > 8) end(); return; }
    if (e.cancelable) e.preventDefault();
    place((axis === 'x' ? p.x - st.x : p.y - st.y) - st.shift);
    const r = it.getBoundingClientRect(); const mid = axis === 'x' ? r.left + r.width / 2 : r.top + r.height / 2;
    const sibs = [...box.querySelectorAll(sel)].filter((x) => x !== it);
    const nx = sibs.find((x) => { const b = x.getBoundingClientRect(); return mid < (axis === 'x' ? b.left + b.width / 2 : b.top + b.height / 2); });
    const cur = sibs.find((x) => it.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (nx !== cur) {
      const before = nat(it); if (nx) nx.before(it); else sibs[sibs.length - 1].after(it);
      st.shift += nat(it) - before; place((axis === 'x' ? p.x - st.x : p.y - st.y) - st.shift);
    }
    if (axis === 'x' && box.scrollWidth > box.clientWidth) { const b = box.getBoundingClientRect(); if (p.x < b.left + 30) box.scrollLeft -= 6; else if (p.x > b.right - 30) box.scrollLeft += 6; }
  };
  box.addEventListener('touchstart', begin, { passive: true }); box.addEventListener('touchmove', move, { passive: false });
  box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
  box.addEventListener('pointerdown', begin);
  const pm = (e) => { if (e.pointerType !== 'touch') move(e); }; const pu = (e) => { if (e.pointerType !== 'touch') end(); };
  window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu);
  box.addEventListener('contextmenu', (e) => { if (it) e.preventDefault(); });
  return () => { window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); };
}
let homeDragOff = null;
function bindHome20() {
  if (homeDragOff) { homeDragOff(); homeDragOff = null; }
  const row = $('#favRow');
  if (row) homeDragOff = dragSort(row, '.fs-card', { axis: 'x', hold: 420, onDrop: (ids) => { state.favOrder = ids; save(); } });
  $('#arrangeBtn') && ($('#arrangeBtn').onclick = openArrange);
  warmNext();
}
function openArrange() {
  const lay = homeLayout(); const name = Object.fromEntries(HOME_SECS);
  openSheet(`<h2>Arrange Home</h2><p class="sub">Drag ≡ to move a section; switch one off to hide it. Saved on this phone only.</p><div class="arr">
    <ul class="arr-list" id="arrList">${lay.order.map((k) => `<li data-id="${k}"><span class="dh" aria-label="Move">${svg('grip')}</span><span class="an">${esc(name[k])}</span><span class="switch"><input type="checkbox" aria-label="Show ${esc(name[k])}" data-hs="${k}" ${lay.hide.has(k) ? '' : 'checked'}><i></i></span></li>`).join('')}</ul>
    <div class="btnrow" style="margin-top:14px"><button class="btn ghost" id="arrReset">Reset</button><button class="btn gold" id="arrDone">Done</button></div></div>`);
  const list = $('#arrList'); const cur = () => [...list.children].map((x) => x.dataset.id);
  const hidden = () => new Set($$('[data-hs]', list).filter((c) => !c.checked).map((c) => c.dataset.hs));
  const off = dragSort(list, 'li', { axis: 'y', handle: '.dh', onDrop: (ids) => saveHomeLayout(ids, hidden()) });
  $$('[data-hs]', list).forEach((c) => (c.onchange = () => saveHomeLayout(cur(), hidden())));
  const done = () => { off(); closeSheet(); viewHome(); };
  $('#arrDone').onclick = done;
  $('#arrReset').onclick = () => { try { localStorage.removeItem(HOME_KEY); } catch { /* nothing saved */ } off(); closeSheet(); viewHome(); toast('Home is back to the usual order'); };
}
// #14: pull down on the header (or tap its little grip) for every tucked-away spot, as small drawn cards
function drawerItems() { // 2.4 part 2: grouped into three shelves, Settings on its own row
  return [['#/spices', 'jar', 'All spices', 'Shelves'], ['#/pantry/spices', 'pantry', 'Pantry spice rack', 'Shelves'], ['#/sauces', 'jar', 'All sauces', 'Shelves'], ['#/library', 'book', 'Kitchen Library', 'Shelves'], ['#/freezer', 'snow', 'Freezer', 'Shelves'], ['#/wish', 'star', 'Wish list', 'Shelves'],
    ['#/planner', 'calendar', 'The planner', 'Plan & cook'], ['#/guide', 'thermo', 'Safe temps & guide', 'Plan & cook'], ['#/add', 'plus', 'Add a recipe', 'Plan & cook'], ['#/scan', 'camera', 'Scan a receipt', 'Plan & cook'], ...(holidayRecipes().length ? [['#/holidays', 'calendar', 'Holiday recipes', 'Plan & cook']] : []), ['#/found', 'clock', 'Lost & found', 'Plan & cook'],
    ['#/story', 'heart', 'Our story', 'Our book'], ['#/calendar', 'calendar', 'Our calendar', 'Our book'], ['#/places', 'pin', 'Places we love', 'Our book'], ['#/box', 'book', 'Family recipe box', 'Our book'], ['#/year', 'star', 'Our year', 'Our book'],
    ['#/settings', 'gear', 'Settings', '']];
}
function openDrawer() {
  if ($('#drawer') || document.body.classList.contains('book') || !$('#sheetWrap').hidden) return;
  const d = document.createElement('div'); d.id = 'drawer';
  d.innerHTML = `<div class="dr-scrim"></div><div class="dr-panel" role="dialog" aria-label="More places"><div class="dr-k">Around the kitchen</div>${(() => { const L = drawerItems(); const card = ([h, ic, t]) => `<a class="dr-card" href="${h}"><span class="dr-ic">${svg(ic)}</span><b>${t}</b></a>`;
    return [...new Set(L.map((x) => x[3]).filter(Boolean))].map((g, gi) => `<div class="dr-g">${esc(g)}</div><div class="dr-grid dg${gi}">${L.filter((x) => x[3] === g).map(card).join('')}</div>`).join('') + L.filter((x) => !x[3]).map(([h, ic, t]) => `<a class="dr-card dr-wide" href="${h}"><span class="dr-ic">${svg(ic)}</span><b>${t}</b></a>`).join(''); })()}<button class="dr-grip" aria-label="Close"></button></div>`;
  document.body.appendChild(d);
  const close = () => { if (!d.isConnected || d.classList.contains('closing')) return; d.classList.remove('open'); d.classList.add('closing'); setTimeout(() => d.remove(), reducedMotion() ? 0 : 240); window.removeEventListener('hashchange', close); };
  d.querySelector('.dr-scrim').onclick = close; d.querySelector('.dr-grip').onclick = close;
  d.querySelectorAll('.dr-card').forEach((a) => a.addEventListener('click', () => setTimeout(close, 0)));
  let y0 = null; const pn = d.querySelector('.dr-panel');
  pn.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  pn.addEventListener('touchmove', (e) => { if (y0 != null && y0 - e.touches[0].clientY > 40) { y0 = null; close(); } }, { passive: true });
  window.addEventListener('hashchange', close);
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('open')));
}
(function bindDrawerPull() {
  const tb = document.getElementById('topbar'); if (!tb) return;
  let s = null;
  tb.addEventListener('touchstart', (e) => { s = e.target.closest('a,button') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  tb.addEventListener('touchmove', (e) => { if (!s) return; const dy = e.touches[0].clientY - s.y, dx = Math.abs(e.touches[0].clientX - s.x); if (dy > 28 && dy > dx * 1.5) { s = null; openDrawer(); } }, { passive: true });
  const g = document.getElementById('drawerGrip'); if (g) g.onclick = openDrawer;
})();
// #15: the reference shelf: spices, sauces and the kitchen basics in one place
function viewLibrary() {
  setTop({ title: 'KITCHEN LIBRARY', back: '#/' });
  const nb = visibleRecipes().filter((r) => r.category === 'spice-blends').length;
  const fz = Object.values(state.freezer || {}); const fzN = fz.reduce((a, x) => a + (x.portions || 0), 0);
  const fzOld = fz.filter((x) => daysSince(x.date) > 90).length;
  const books = [
    ['#/spices', 'Spices', `Every spice + ${nb} blends`, 'b1', '<img src="assets/shelf/jar-03.webp" alt="" class="lb-jar"><img src="assets/shelf/jarcap-03.webp" alt="" class="lb-jar">'],
    ['#/sauces', 'Sauces', `${SAUCES ? SAUCES.sauces.length : 33} sauces & dips`, 'b2', '<img src="assets/shelf/bottle-ranch.webp" alt="" class="lb-btl"><img src="assets/shelf/cap-ranch.webp" alt="" class="lb-btl">'],
    ['#/guide/temps', 'Safe temps', 'Done, every time', 'b3', svg('thermo')],
    ['#/guide/thaw', 'Thawing', 'Fridge, water, microwave', 'b4', svg('thaw')],
    ['#/guide/leftovers', 'Leftovers', 'Keep, freeze, reheat', 'b5', svg('bowl')],
    ['#/freezer', 'Freezer', fzN ? `${fzN} portion${fzN === 1 ? '' : 's'} frozen` : 'Nothing frozen yet', 'b6', svg('snow')]];
  const ours = [['#/book/title', 'book', 'Our cookbook', `${visibleRecipes().length} recipes, page by page`], ['#/year', 'star', 'Year in review', 'What we cooked this year'], ['#/wish', 'heart', 'Wish list', (Object.keys(state.wish || {}).length ? `${Object.keys(state.wish).length} to try one day` : 'Nothing on it yet')], ['#/found', 'clock', 'Lost & found', 'Hidden recipes and old copies']];
  const quick = GUIDE_TEMPS.slice(0, 5);
  render(`<div class="wrap library lib24"><div class="kicker">The reference shelf<span class="rule"></span></div><h1 class="h1" style="margin-top:6px">Kitchen Library</h1>
    <p class="lead" style="margin-top:6px">Spices, sauces and the kitchen basics, all on one shelf.</p>
    <div class="lb-shelf">${books.map(([h, t, sub, c, art]) => `<a class="lb-book ${c}" href="${h}"><span class="lb-art">${art}</span><b>${t}</b><small>${sub}</small></a>`).join('')}</div>
    ${fzOld ? `<a class="lb-warn" href="#/freezer">${svg('snow')}<span><b>${fzOld} thing${fzOld === 1 ? '' : 's'}</b> in the freezer for over 3 months — use soon</span>${svg('chevR')}</a>` : ''}
    <div class="sec"><div class="sec-title">Quick look · safe temps<a class="act" href="#/guide/temps">All</a></div>
      <div class="lb-quick">${quick.map(([a, c, f]) => `<div class="lq"><b>${esc(c)}</b><small>${esc(f)}</small><span>${esc(a)}</span></div>`).join('')}</div></div>
    <div class="sec"><div class="sec-title">Our own shelf</div><div class="lb-ours">${ours.map(([h, ic, t, sub]) => `<a href="${h}"><span class="lo-ic">${svg(ic)}</span><b>${t}</b><small>${esc(String(sub))}</small></a>`).join('')}</div></div>
    <a class="librow" href="#/guide/money" style="margin-top:18px"><span class="lb-ic">${svg('coin')}</span><span><b>The $350 month</b><small>How the budget works, in the guide</small></span>${svg('chevR')}</a></div>`);
}
// ---------------------------------------------------------------- cook mode: finish two dishes together (#37)
function remainingMin(d) { return d.r.steps.slice(d.i).reduce((a, st) => a + (st.timer ? Math.min(st.timer, 240) : 3), 0); }
function alignHTML(sess) {
  if (sess.dishes.length < 2) return '';
  const [A, B] = sess.dishes; const ra = remainingMin(A), rb = remainingMin(B);
  const L = ra >= rb ? A : B, S = L === A ? B : A; const diff = Math.abs(ra - rb);
  const short = (t) => (t.length > 22 ? t.split(' ').slice(0, 3).join(' ') : t);
  const startT = cookTimers.find((t) => t.align);
  if (startT) return `<div class="align">${svg('clock')}<span>Start <b>${esc(short(startT.dish))}</b> in <b data-tleft="${startT.id}">${fmtSec(startT.left)}</b> — both finish together</span></div>`;
  if (S.done || L.done) return '';
  if (diff < 3 || S.i > 0) return `<div class="align">${svg('clock')}<span>Both dishes are on track to finish together ♥</span></div>`;
  return `<div class="align">${svg('clock')}<span>To finish together, start <b>${esc(short(S.r.title))}</b> about <b>${diff} min</b> after ${esc(short(L.r.title))}.</span><button class="btn sm gold" id="cAlign">Remind me</button></div>`;
}
function startAlign(sess) {
  const [A, B] = sess.dishes; const ra = remainingMin(A), rb = remainingMin(B);
  const S = ra >= rb ? B : A; const diff = Math.abs(ra - rb);
  cookTimers.push({ id: uid(), rid: S.s.id, dish: S.r.title, step: 0, left: diff * 60, end: now() + diff * 6e4, label: 'Start ' + S.r.title, align: true });
  ensureTick(); toast(`We'll chime when it's time to start ${S.r.title}`);
}

// ---------------------------------------------------------------- boot extras
// 2.0 #113: a small paper tag under the top bar while offline — everything's saved on the phone, so it all still works
function offlineTag() {
  const bar = $('#topbar'); if (!bar) return;
  let t = $('#offTag'); if (!t) { t = document.createElement('div'); t.id = 'offTag'; t.setAttribute('role', 'status'); t.textContent = 'Offline · everything’s still here'; bar.appendChild(t); }
  t.classList.toggle('on', navigator.onLine === false);
}
function bootExtras() {
  initSW(); offlineTag(); addEventListener('online', offlineTag); addEventListener('offline', offlineTag);
  if (state.settings.shake) {
    enableShake(false).then((ok) => { if (!ok) document.addEventListener('touchend', () => enableShake(true), { once: true }); });
  }
  let updated = false; try { updated = sessionStorage.getItem('ok-updated') === '1'; sessionStorage.removeItem('ok-updated'); } catch (e) {}
  if (updated) setTimeout(() => toast('Updated to the newest version ♥'), 400);
  return updated;
}

// ---------------------------------------------------------------- welcome + splash
function showWelcome() {
  const w = $('#welcome');
  let me = state.profile.me;
  const draw = () => {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    w.innerHTML = `<img class="cover" src="assets/img/cover.webp" alt="Our Kitchen — Corey and Faith — recipes we love">
      <div class="panel"><h2>WELCOME HOME</h2>
        <p>Our recipes, pantry, grocery list and dinner budget — all in one place, and it works offline.</p>
        <p style="margin-top:10px;font-weight:600;color:#2B2433">Whose phone is this?</p>
        <div class="who">${['Corey', 'Faith'].map((n) => `<button class="btn ${me === n ? 'on' : ''}" data-me="${n}">${n}</button>`).join('')}</div>
        <button class="btn block go" id="wGo">Let's cook ♥</button>
        ${standalone ? '' : '<p style="font-size:.78rem;margin-top:10px;color:#5E5470">Tip: in Safari tap Share → “Add to Home Screen” to install it like an app.</p>'}
        <label class="wrestore">Have a backup? <u>Restore from backup</u>${RESTORE_INPUT}</label></div>`;
    $$('[data-me]', w).forEach((b) => (b.onclick = () => { me = b.dataset.me; draw(); }));
    bindRestore(w);
    $('#wGo', w).onclick = () => { const fresh = !state.settings.welcomed && !Object.keys(state.cooked).length && !Object.keys(state.notes).length; state.profile.me = me; state.settings.welcomed = true; if (fresh) state.seenWhatsNew = WHATSNEW_ID; save(); w.hidden = true; router(); };
  };
  draw(); w.hidden = false;
}

// ---------------------------------------------------------------- boot
async function boot() {
  applyTheme();
  updateBadge();
  const updatedNow = bootExtras();
  const t0 = performance.now();
  applySeason();
  try { await Promise.all([loadIndex(), loadPrices(), loadSauces()]); } catch (e) { render('<div class="wrap"><div class="empty">Could not load recipes. Check your connection and reopen the app.</div></div>'); }
  if (INDEX) markBookSeen(); // 2.0 #12
  checkMilestones(true); syncXmasTab();
  setTimeout(() => takeSnapshot('auto'), 4000); // a safety snapshot shortly after opening (skipped if a recent one matches)
  const stT = { pantry: '#/pantry', grocery: '#/grocery', planner: '#/planner' }[state.settings.startTab];
  if (stT && (!location.hash || location.hash === '#/')) location.replace(stT);
  await router();
  if (!state.settings.welcomed) showWelcome();
  setTimeout(loadWeather, 1500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') loadWeather(); });
  const wait = updatedNow ? 0 : Math.max(0, 800 - (performance.now() - t0));
  setTimeout(() => { $('#splash').classList.add('out'); setTimeout(() => $('#splash').remove(), 700); }, wait);
}
window.OK_DEBUG = { get index() { return INDEX; }, syncSeason: () => syncXmasTab(), bookCats: () => bookCats().map((c) => c.slug), get state() { return state; }, set state(v) { state = v; save(); }, stripGuide: () => openStripMove(), snapshot: () => takeSnapshot('auto', true), pools: () => ({ spin: spinPool().pool.map((r) => r.id), dinners: dinnerPool(visibleRecipes()).map((r) => r.id), pick: ui.pick }) };
boot();
})();
