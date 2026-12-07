/* Our Kitchen — 2.3 pantry shelf art. Every pantry item drawn as the real thing (a chicken on a foam tray, a salmon,
   an egg carton, a milk carton with its fill line…) at four stock levels: lots (more units / a bigger stack), have,
   low (visibly running out: bones showing, a few eggs left, a scraped jar, a crumpled bag) and out (an empty package
   or a dashed ghost spot). Pure SVG, built once per look and reused through <use>, so it stays light. Loaded before
   app.js; exposes window.PantryArt. */
(() => {
  const K = '#2B2433';
  let G = false; // drawing a ghost (out) version: dashed outlines in currentColor, no fills or details
  const r1 = (n) => Math.round(n * 10) / 10;
  // ---- primitives ------------------------------------------------------------------------------------------
  const st = (o) => (o.ns ? 'stroke="none"' : `stroke="${o.k || K}" stroke-width="${o.sw || 1.3}" stroke-linejoin="round" stroke-linecap="round"`);
  const gh = (tag, attrs) => `<${tag} ${attrs} fill="none" stroke="currentColor" stroke-width="1.25" stroke-dasharray="3 2.4" stroke-linejoin="round"/>`;
  function P(d, fill, o = {}) { if (G) return o.ns || o.dt ? '' : gh('path', `d="${d}"`); return `<path d="${d}" fill="${fill}" ${st(o)}${o.op ? ` opacity="${o.op}"` : ''}/>` + (o.v ? `<path d="${d}" fill="url(#pa-${o.v})" stroke="none"/>` : ''); }
  function E(cx, cy, rx, ry, fill, o = {}) { const a = `cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}"`; if (G) return o.ns || o.dt ? '' : gh('ellipse', a); return `<ellipse ${a} fill="${fill}" ${st(o)}${o.op ? ` opacity="${o.op}"` : ''}/>` + (o.v ? `<ellipse ${a} fill="url(#pa-${o.v})" stroke="none"/>` : ''); }
  function R(x, y, w, h, rx, fill, o = {}) { const a = `x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}"`; if (G) return o.ns || o.dt ? '' : gh('rect', a); return `<rect ${a} fill="${fill}" ${st(o)}${o.op ? ` opacity="${o.op}"` : ''}/>` + (o.v ? `<rect ${a} fill="url(#pa-${o.v})" stroke="none"/>` : ''); }
  const D = (s) => (G ? '' : s); // detail (texture, print, shine) — skipped on ghosts
  const L = (d, c, w = 0.9, op = 1) => D(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
  const T = (x, y, s, inner) => `<g transform="translate(${r1(x)} ${r1(y)})${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
  const dots = (pts, c, r = 0.7, op = 0.8) => D(pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${op}"/>`).join(''));
  // seeded pseudo-random so a texture is the same every time it's drawn
  const rnd = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
  const scatter = (n, x0, y0, w, h, seed) => { const f = rnd(seed); return Array.from({ length: n }, () => [r1(x0 + f() * w), r1(y0 + f() * h)]); };
  const FILL = { lots: 0.9, have: 0.72, low: 0.16, out: 0 };
  // ---- shared paints (one hidden <defs>, injected once) ---------------------------------------------------
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="pa-vol" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a1020" stop-opacity=".3"/></linearGradient>
    <radialGradient id="pa-ball" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".28" stop-color="#fff" stop-opacity=".1"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1020" stop-opacity=".34"/></radialGradient>
    <linearGradient id="pa-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1a1020" stop-opacity=".22"/></linearGradient>
    <linearGradient id="pa-glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".18" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset=".92" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#1a1020" stop-opacity=".15"/></linearGradient>
    <linearGradient id="pa-salmon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F6A7C"/><stop offset=".42" stop-color="#B9C7CE"/><stop offset=".62" stop-color="#E8D9D2"/><stop offset="1" stop-color="#F0B49A"/></linearGradient>
    <linearGradient id="pa-cod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E6A52"/><stop offset=".45" stop-color="#B9B49A"/><stop offset="1" stop-color="#F3F0E6"/></linearGradient>
    <linearGradient id="pa-foil" x1="0" x2="1"><stop offset="0" stop-color="#9AA3AD"/><stop offset=".3" stop-color="#EEF1F4"/><stop offset=".55" stop-color="#B7C0C9"/><stop offset=".8" stop-color="#F3F5F7"/><stop offset="1" stop-color="#8F98A3"/></linearGradient>
    <linearGradient id="pa-frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF4FF" stop-opacity=".7"/><stop offset="1" stop-color="#BFD8F0" stop-opacity=".25"/></linearGradient>
    <linearGradient id="pa-crust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9732F"/><stop offset="1" stop-color="#E2A65C"/></linearGradient>
  </defs></svg>`;
  // ---- layout helpers ------------------------------------------------------------------------------------
  // n loose things (fruit, veg) piled on the shelf; unit(i) draws one centred on 0,0 with its base near y=+12
  const PILES = { 1: [[40, 56, 1]], 2: [[31, 56, 0.96], [50, 57, 1]], 3: [[40, 49, 0.9], [27, 57, 1], [53, 58, 1]],
    4: [[30, 47, 0.88], [50, 47, 0.88], [27, 58, 1], [53, 58, 1]], 5: [[29, 46, 0.86], [51, 46, 0.86], [40, 50, 0.92], [24, 59, 1], [56, 59, 1]] };
  const pile = (n, unit, sc = 1) => PILES[n].map(([x, y, s], i) => T(x, y, s * sc, unit(i))).join('');
  // packaged things: lots = two (one behind), have = one, low = the depleted one
  const pair = (draw, lv, back = [-10, -3, 0.9], front = [7, 0, 1]) => (lv === 'lots' ? T(back[0], back[1], 1, `<g transform="translate(40 70) scale(${back[2]}) translate(-40 -70)">${draw('have')}</g>`) + T(front[0], front[1], 1, draw('have')) : draw(lv));
  const ground = () => D('<ellipse cx="40" cy="70.2" rx="27" ry="1.8" fill="#1a1020" opacity=".18"/>');
  // ---- produce -------------------------------------------------------------------------------------------
  const apple = (c) => () => P('M0 -10C-6 -14 -14 -9 -13 0C-12 9 -6 13 0 11C6 13 12 9 13 0C14 -9 6 -14 0 -10Z', c, { v: 'ball' }) + L('M0 -10C0 -13 1 -15 2 -17', '#5B3A1E', 1.4) + P('M2 -14C6 -18 10 -16 10 -14C7 -12 4 -12 2 -14Z', '#5E9B3A', { sw: 0.9 }) + dots([[-6, -2], [-3, 4], [5, 1], [7, -4]], '#F7E08A', 0.5, 0.7);
  const citrus = (c, rind, round) => () => (round ? E(0, 0, 12, 12, c, { v: 'ball' }) : P('M-14 0C-12 -9 12 -9 14 0C12 9 -12 9 -14 0Z', c, { v: 'ball' })) + dots(scatter(10, -9, -7, 18, 14, round ? 3 : 7), rind, 0.45, 0.55) + (round ? dots([[3, -9]], '#7A5A20', 0.9, 0.9) : '');
  const citrusHalf = (c, flesh) => () => E(0, 2, 13, 10, c, { v: 'ball' }) + E(0, -1, 11, 6.5, '#FBF6E3', { sw: 1 }) + E(0, -1, 9.5, 5.3, flesh, { sw: 0.5 }) + L('M0 -1L0 -6.3M0 -1L8 -3.6M0 -1L8 1.8M0 -1L-8 -3.6M0 -1L-8 1.8M0 -1L0 4.3', '#FBF6E3', 0.8);
  const tomato = () => P('M0 -9C-9 -11 -14 -4 -13 2C-12 9 -6 12 0 11C6 12 12 9 13 2C14 -4 9 -11 0 -9Z', '#D63A2A', { v: 'ball' }) + P('M0 -9L-5 -12L-2 -9L-6 -7L-1 -8L0 -4L1 -8L6 -7L2 -9L5 -12Z', '#4F8A2E', { sw: 0.7 });
  const onion = (c) => () => P('M0 -15C3 -10 13 -6 13 3C13 10 7 12 0 12C-7 12 -13 10 -13 3C-13 -6 -3 -10 0 -15Z', c, { v: 'ball' }) + L('M0 -13C-6 -6 -8 4 -4 11M0 -13C5 -6 8 4 4 11M0 -13L0 12', '#8A5A26', 0.6, 0.6) + L('M-3 12L-4 14M0 12L0 14.5M3 12L4 14', '#6B4A2A', 0.6);
  const onionHalf = () => P('M-13 6C-13 -6 -5 -12 0 -15C5 -12 13 -6 13 6Z', '#F5EBD6', { v: 'ball' }) + L('M-9 6C-9 -3 -4 -8 0 -10C4 -8 9 -3 9 6M-5 6C-5 -1 -2 -4 0 -6C2 -4 5 -1 5 6', '#C8A87A', 0.7) + R(-14, 6, 28, 3, 1, '#C9934F');
  const potato = (c, eye) => () => P('M-13 0C-14 -7 -6 -10 1 -9C9 -9 14 -5 13 2C12 9 4 11 -3 10C-10 10 -12 5 -13 0Z', c, { v: 'ball' }) + dots([[-6, -3], [4, -4], [7, 3], [-2, 5]], eye, 0.75, 0.8) + L('M-8 -1l1.6 .5M3 1l1.4 -.6', eye, 0.6, 0.6);
  const sweetPotato = () => P('M-16 2C-15 -5 -4 -8 5 -6C12 -5 17 -1 16 3C15 7 6 9 -3 8C-11 8 -16 6 -16 2Z', '#B4523A', { v: 'ball' }) + L('M-9 -2c3 1 6 1 9 0M2 4c3 0 6-1 8-2', '#7E3424', 0.6, 0.7);
  const avocado = () => P('M0 -13C5 -13 6 -6 9 -1C13 5 9 12 0 12C-9 12 -13 5 -9 -1C-6 -6 -5 -13 0 -13Z', '#3E5A2A', { v: 'ball' }) + dots(scatter(14, -8, -10, 16, 20, 11), '#1F3315', 0.5, 0.5);
  const garlic = () => P('M0 -13C2 -9 12 -6 12 3C12 10 6 12 0 12C-6 12 -12 10 -12 3C-12 -6 -2 -9 0 -13Z', '#F4EFE6', { v: 'ball' }) + L('M0 -11C-4 -4 -6 4 -3 11M0 -11C4 -4 6 4 3 11M-7 -3C-10 2 -9 8 -6 11M7 -3C10 2 9 8 6 11', '#B9AE9E', 0.6) + L('M-2 -2C-3 2 -3 6 -2 9M2 -2C3 2 3 6 2 9', '#B58BB0', 0.8, 0.55) + L('M0 -13L0 -16', '#B9AE9E', 1.6);
  const clove = () => P('M-4 6C-6 0 -3 -6 0 -8C2 -4 5 1 4 6C2 8 -2 8 -4 6Z', '#F4EFE6', { v: 'ball' }) + L('M0 -7C-1 -2 -1 3 0 7', '#C8BBA8', 0.5);
  const ginger = () => P('M-15 3C-15 -2 -10 -3 -7 -2C-6 -7 -2 -9 1 -6C3 -9 8 -9 9 -5C13 -6 16 -2 14 2C13 6 6 7 0 6C-5 8 -15 8 -15 3Z', '#D9B47C', { v: 'ball' }) + L('M-9 1c2 -1 4 -1 6 0M3 0c2 -1 4 -1 5 0', '#A07A44', 0.6, 0.8);
  const root = (c, top) => () => P('M-17 -7C-12 -10 10 -3 17 4C10 5 -8 1 -17 -2Z', c, { v: 'vol' }) + L('M-9 -6l1 2M-2 -4l1 2M5 -1l1 2', '#00000055', 0.6) + (top ? P('M-17 -6C-21 -10 -22 -14 -20 -16C-18 -12 -17 -10 -16 -8C-17 -12 -15 -16 -13 -17C-13 -13 -14 -10 -15 -7Z', '#5E9B3A', { sw: 0.8 }) : P('M-17 -6C-19 -7 -20 -9 -19 -10C-17 -9 -16 -8 -16 -7Z', '#8C9B5A', { sw: 0.7 }));
  const banana = (spots) => () => P('M-16 -5C-11 8 11 8 16 -7L13.5 -8.5C8 3 -8 3 -12.5 -7.5Z', '#F1D04A', { v: 'vol' }) + L('M-13 -5C-8 3 8 3 13 -6', '#C9A22A', 0.6, 0.7) + L('M16 -7l2 -2.5', '#5B4520', 1.6) + L('M-16 -5l-1 1', '#3A2A1A', 1.4) + D(spots ? dots(scatter(7, -11, -1, 22, 4, 5), '#6B4A1E', 0.9, 0.85) : '');
  const bananas = (n, spots) => T(40, 60, 1, Array.from({ length: n }, (_, i) => T((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.5, -i * 3.4, 1, banana(spots)())).join('')) + ground();
  const broccoli = () => P('M-3 2L-4 12H4L3 2Z', '#9BC46A', { v: 'vol' }) + [[-8, -2, 6.5], [7, -2, 6.5], [-3, -8, 7], [4, -9, 6.5], [0, -3, 6]].map(([x, y, r]) => E(x, y, r, r * 0.9, '#3F7A36', { v: 'ball' })).join('') + dots(scatter(18, -13, -15, 26, 16, 21), '#2A5523', 0.7, 0.8);
  const headVeg = (c, vein) => () => E(0, 0, 14, 12.5, c, { v: 'ball' }) + L('M-2 -12C-8 -6 -9 4 -4 12M3 -12C8 -5 9 4 5 12M0 -12L0 12M-12 -3C-6 -1 6 -1 12 -3', vein, 0.7, 0.75);
  const romaine = () => P('M-6 13C-12 2 -10 -12 -3 -16C2 -12 3 -5 0 13Z', '#4E8A34', { v: 'vol' }) + P('M6 13C12 2 10 -12 3 -16C-2 -12 -3 -5 0 13Z', '#6FA845', { v: 'vol' }) + P('M-2 13C-4 0 -2 -12 1 -17C4 -12 4 0 2 13Z', '#A9CF73', { v: 'vol' }) + L('M0 12L0 -14', '#EDF5D8', 0.9);
  const celery = () => [-5, -1, 3, 7].map((x, i) => P(`M${x - 2} 13L${x - 3} -6L${x + 1} -6L${x + 2} 13Z`, i % 2 ? '#B8D88A' : '#A3CB76', { v: 'vol', sw: 0.9 })).join('') + P('M-9 -6C-12 -12 -8 -16 -3 -14C-1 -18 5 -18 6 -13C10 -15 13 -10 10 -6Z', '#6FA845', { sw: 0.9 });
  const corn = () => P('M-15 6C-12 -4 4 -9 15 -6C12 2 -2 9 -15 6Z', '#F2CF4A', { v: 'vol' }) + D(scatter(16, -12, -6, 24, 9, 31).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#E0B232"/>`).join('')) + P('M-15 6C-8 8 0 7 6 2C-2 10 -10 11 -16 9Z', '#7EAE4A', { sw: 0.8 }) + P('M-15 6C-10 0 -2 -3 4 -3C-4 -1 -10 3 -16 9Z', '#9BC46A', { sw: 0.8 });
  const cucumber = () => P('M-17 4C-17 -2 10 -7 16 -4C19 -1 16 4 10 5C0 8 -17 9 -17 4Z', '#2F5A2A', { v: 'vol' }) + dots(scatter(10, -13, -3, 26, 6, 41), '#A9CF73', 0.5, 0.7);
  const beans = () => [-6, -2, 2, 6].map((y, i) => P(`M-15 ${y}C-8 ${y - 3 + i} 8 ${y - 3} 15 ${y - 1}C8 ${y + 1} -8 ${y + 1} -15 ${y + 1}Z`, i % 2 ? '#5E9B3A' : '#4F8A2E', { sw: 0.8, v: 'vol' })).join('');
  const sprout = () => E(0, 0, 6.5, 6, '#7FAE48', { v: 'ball' }) + L('M-4 -3C-1 0 1 0 4 -3M-5 2C-1 4 2 4 5 2', '#4E7E2E', 0.6);
  // berries in a clear clamshell; how many berries left shows the level
  function clam(berry, lv, seed) {
    const n = { lots: 14, have: 10, low: 3, out: 0 }[lv]; const pts = scatter(n, 26, 50, 28, 12, seed);
    return P('M22 46H58L55 70H25Z', '#F3F7FA', { op: 0.55 }) + pts.map(([x, y]) => berry(x, y)).join('') + P('M22 46H58L55 70H25Z', 'url(#pa-glass)', {}) + L('M24 52H56M25 58H55', '#ffffff', 0.6, 0.7);
  }
  const strawberry = (x, y) => (G ? '' : `<path d="M${x} ${y + 5}C${x - 5} ${y + 1} ${x - 4} ${y - 4} ${x} ${y - 3}C${x + 4} ${y - 4} ${x + 5} ${y + 1} ${x} ${y + 5}Z" fill="#D7303A" stroke="${K}" stroke-width=".7"/><path d="M${x - 2.5} ${y - 3.4}L${x} ${y - 5}L${x + 2.5} ${y - 3.4}" fill="#4F8A2E" stroke="none"/><circle cx="${x - 1}" cy="${y}" r=".35" fill="#F7E08A"/><circle cx="${x + 1.2}" cy="${y + 1.5}" r=".35" fill="#F7E08A"/>`);
  const cranberry = (x, y) => (G ? '' : `<circle cx="${x}" cy="${y}" r="2.6" fill="#A3202E" stroke="${K}" stroke-width=".6"/><circle cx="${x - .8}" cy="${y - .9}" r=".8" fill="#fff" opacity=".45"/>`);
  // ---- packaging -----------------------------------------------------------------------------------------
  // a stand-up bag; low = crumpled, folded over and slumped; window shows the contents
  function bag(o, lv) {
    const one = (l) => {
      const low = l === 'low'; const top = low ? 44 : 20; const w = o.w || 26; const x0 = 40 - w / 2, x1 = 40 + w / 2;
      const body = low ? `M${x0 + 1} 70L${x0 - 1} 56C${x0 + 2} 52 ${x0} 48 ${x0 + 3} ${top}L${x1 - 2} ${top + 2}C${x1 + 1} 50 ${x1 - 1} 54 ${x1 + 1} 58L${x1 - 1} 70Z`
        : `M${x0 + 1} 70C${x0 - 1} 56 ${x0} 34 ${x0 + 2} ${top}H${x1 - 2}C${x1} 34 ${x1 + 1} 56 ${x1 - 1} 70Z`;
      let s = P(body, o.c, { v: 'vol' });
      if (!low) s += P(`M${x0 + 2} ${top}H${x1 - 2}V${top - 4}H${x0 + 2}Z`, o.c2 || o.c, { sw: 1 }) + L(`M${x0 + 3} ${top - 2.5}H${x1 - 3}`, '#00000040', 0.5);
      else s += P(`M${x0 + 3} ${top}L${x1 - 2} ${top + 2}L${x1 - 6} ${top - 3}L${x0 + 6} ${top - 4}Z`, o.c2 || o.c, { sw: 1 }) + L(`M${x0 + 4} ${top + 7}l6 3l4 -2M${x1 - 4} ${top + 9}l-5 4M${x0 + 3} 62l5 -2l3 3`, '#00000055', 0.7);
      if (o.band) s += D(`<rect x="${x0 + 2}" y="${low ? top + 6 : top + 9}" width="${w - 4}" height="${low ? 5 : 8}" fill="${o.band}" opacity=".95"/>`) + L(`M${x0 + 5} ${low ? top + 8.5 : top + 13}H${x1 - 8}`, '#ffffff', 0.9, 0.85);
      if (o.win) { const wy = low ? 60 : top + 22, wh = low ? 7 : 70 - top - 28; s += R(x0 + 5, wy, w - 10, wh, 3, o.win, { sw: 0.8 }); if (o.bits) s += o.bits(x0 + 6, wy + 1, w - 12, wh - 2, low); s += D(`<rect x="${x0 + 5}" y="${wy}" width="${w - 10}" height="${wh}" rx="3" fill="url(#pa-glass)"/>`); }
      if (o.frost) s += D(`<path d="${body}" fill="url(#pa-frost)"/>`) + dots(scatter(7, x0 + 3, top + 4, w - 6, 70 - top - 8, 77), '#ffffff', 0.8, 0.9);
      return s;
    };
    return pair(one, lv);
  }
  const grains = (c, seed, n = 40) => (x, y, w, h, low) => dots(scatter(low ? 10 : n, x, low ? y + h * 0.4 : y, w, low ? h * 0.6 : h, seed), c, 0.8, 0.95);
  const shreds = (c) => (x, y, w, h, low) => L(scatter(low ? 4 : 12, x, y, w - 3, h - 2, 9).map(([a, b]) => `M${a} ${b}l3 1.2`).join(''), c, 1.1);
  // a box (pasta, baking soda); window shows contents; low = flap open, a few pieces left
  function box(o, lv) {
    const one = (l) => {
      const low = l === 'low'; const top = o.top || 26, x0 = 28, x1 = 50;
      let s = P(`M${x1} ${top}L${x1 + 6} ${top - 4}V66L${x1} 70Z`, o.side || o.c, { op: 1 }) + D(`<path d="M${x1} ${top}L${x1 + 6} ${top - 4}V66L${x1} 70Z" fill="#1a1020" opacity=".22"/>`);
      s += R(x0, top, x1 - x0, 70 - top, 1, o.c, { v: 'vol' });
      s += low ? P(`M${x0} ${top}L${x0 - 5} ${top - 9}L${x1 - 6} ${top - 11}L${x1} ${top}Z`, o.c, { sw: 1 }) : P(`M${x0} ${top}L${x0 + 6} ${top - 4}H${x1 + 6}L${x1} ${top}Z`, o.c, { v: 'top', sw: 1 });
      if (o.band) s += D(`<rect x="${x0}" y="${top + 4}" width="${x1 - x0}" height="7" fill="${o.band}"/>`) + L(`M${x0 + 3} ${top + 7.5}H${x1 - 6}`, '#ffffff', 0.9, 0.9);
      if (o.win) { const wy = top + 14, wh = 70 - top - 20; s += R(x0 + 3, wy, x1 - x0 - 6, wh, 2, '#F6F0E4', { sw: 0.8 }); if (o.bits) s += o.bits(x0 + 4, wy + 1, x1 - x0 - 8, wh - 2, low); s += D(`<rect x="${x0 + 3}" y="${wy}" width="${x1 - x0 - 6}" height="${wh}" rx="2" fill="url(#pa-glass)"/>`); }
      if (o.logo) s += D(o.logo(x0, top));
      return s;
    };
    return lv === 'low' ? `<g transform="rotate(-9 40 70)">${one('low')}</g>` : pair(one, lv);
  }
  const pastaBits = (kind, c = '#E9C46A') => (x, y, w, h, low) => {
    if (kind === 'long') { const n = low ? 3 : 9; return L(Array.from({ length: n }, (_, i) => `M${x + 1 + i * (w - 2) / Math.max(1, n - 1)} ${low ? y + h - 4 : y}V${y + h}`).join(''), c, 1.1); }
    const pts = scatter(low ? 3 : 12, x + 1, low ? y + h - 5 : y + 1, w - 4, low ? 4 : h - 4, kind.length * 7);
    const shape = { tube: (a, b) => `<rect x="${a}" y="${b}" width="4" height="2.2" rx=".6" transform="rotate(-25 ${a} ${b})" fill="${c}" stroke="#B9893A" stroke-width=".4"/>`,
      shell: (a, b) => `<path d="M${a} ${b + 2}c0 -3 4 -3 4 0z" fill="${c}" stroke="#B9893A" stroke-width=".4"/>`,
      twist: (a, b) => `<path d="M${a} ${b}l1 2l1 -2l1 2l1 -2" fill="none" stroke="${c}" stroke-width="1.2"/>`,
      elbow: (a, b) => `<path d="M${a} ${b}q2 3 4 0" fill="none" stroke="${c}" stroke-width="1.4"/>`,
      pillow: (a, b) => `<ellipse cx="${a + 1.5}" cy="${b + 1}" rx="2" ry="1.3" fill="${c}" stroke="#B9893A" stroke-width=".4"/>`,
      nest: (a, b) => `<circle cx="${a + 2}" cy="${b + 1.5}" r="2" fill="none" stroke="${c}" stroke-width="1"/>` }[kind];
    return D(pts.map(([a, b]) => shape(a, b)).join(''));
  };
  // a tin can; lots = a little pyramid, low = one opened can with its lid peeled back
  function can(o, lv) {
    const one = (x, y, s, open) => T(x, y, s, (() => {
      const w = o.w || 18, h = o.h || 22, x0 = -w / 2;
      let c = R(x0, -h, w, h, 1.5, o.label, { v: 'vol' }) + E(0, -h, w / 2, 2.4, '#C9CED4', { v: 'top' }) + D(`<rect x="${x0}" y="${-h + 1.5}" width="${w}" height="1.6" fill="url(#pa-foil)"/><rect x="${x0}" y="-2.6" width="${w}" height="1.6" fill="url(#pa-foil)"/>`);
      if (o.art) c += D(o.art(x0, -h, w, h));
      if (open) c += P(`M${x0 + 2} ${-h}C${x0 + 1} ${-h - 9} ${x0 + 11} ${-h - 11} ${x0 + 13} ${-h - 4}`, 'url(#pa-foil)', { sw: 0.9 }) + E(0, -h, w / 2 - 1.2, 1.6, o.inside || '#7A3A2A', { sw: 0.5 });
      return c;
    })());
    if (lv === 'lots') return one(30, 70, 1, false) + one(50, 70, 1, false) + one(40, 70 - (o.h || 22) - 0.5, 1, false);
    if (lv === 'have') return one(32, 70, 1, false) + one(49, 70, 1, false);
    return one(40, 70, 1, lv === 'low');
  }
  const canArt = (fruit, c) => (x0, y, w, h) => `<rect x="${x0}" y="${y + h * 0.3}" width="${w}" height="${h * 0.38}" fill="#F6F0E4" opacity=".92"/>` + ({ tomato: `<circle cx="0" cy="${y + h * 0.5}" r="3.4" fill="#D63A2A"/><path d="M-1.5 ${y + h * 0.5 - 3.3}l1.5 1l1.5 -1" stroke="#4F8A2E" fill="none"/>`,
    bean: `<ellipse cx="-2" cy="${y + h * 0.5}" rx="2.2" ry="1.4" fill="${c}"/><ellipse cx="2.2" cy="${y + h * 0.52}" rx="2.2" ry="1.4" fill="${c}"/>`,
    fish: `<path d="M-5 ${y + h * 0.5}c3 -3 7 -3 9 0l2 -2v4l-2 -2c-2 3 -6 3 -9 0z" fill="${c}"/>`,
    dot: `<circle cx="0" cy="${y + h * 0.5}" r="3.2" fill="${c}"/>`,
    pine: `<path d="M-3 ${y + h * 0.5}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z" fill="#F2CF4A"/><path d="M0 ${y + h * 0.5 - 2}v4" stroke="#C99A2A"/>` }[fruit] || '');
  // a gable-top carton (milk, cream, juice) with a side strip that shows the fill line
  function carton(o, lv) {
    const one = (l) => {
      const f = l === 'low' ? 0.14 : l === 'out' ? 0 : 0.86; const top = o.small ? 34 : 24, x0 = o.small ? 31 : 29, x1 = o.small ? 49 : 51;
      let s = P(`M${x1} ${top}L${x1 + 5} ${top - 3}V67L${x1} 70Z`, o.side || '#E6E1D8', {}) + D(`<path d="M${x1} ${top}L${x1 + 5} ${top - 3}V67L${x1} 70Z" fill="#1a1020" opacity=".18"/>`);
      s += R(x0, top, x1 - x0, 70 - top, 0.5, o.c || '#F7F5F0', { v: 'vol' });
      s += P(`M${x0} ${top}L${x0 + 4} ${top - 9}H${x1 - 4}L${x1} ${top}Z`, o.c || '#F7F5F0', { v: 'top' }) + P(`M${x0 + 4} ${top - 9}V${top - 12}H${x1 - 4}V${top - 9}Z`, o.c || '#F7F5F0', { sw: 1 }) + P(`M${x1 - 4} ${top - 9}L${x1 + 1} ${top - 12}L${x1 + 5} ${top - 3}L${x1} ${top}Z`, o.side || '#E6E1D8', { sw: 1 });
      s += D(`<rect x="${x0}" y="${top + 6}" width="${x1 - x0}" height="${(70 - top) * 0.34}" fill="${o.band}"/>`) + (o.mark ? D(o.mark(x0, top + 6, x1 - x0, (70 - top) * 0.34)) : L(`M${x0 + 3} ${top + 10}H${x1 - 5}M${x0 + 3} ${top + 13}H${x1 - 9}`, '#ffffff', 1, 0.9));
      const wx = x0 + 2.5, wy = top + 4, wh = 70 - top - 7; // the see-through fill strip
      s += D(`<rect x="${wx}" y="${wy}" width="3" height="${wh}" rx="1.4" fill="#ffffff" opacity=".9" stroke="${K}" stroke-width=".5"/><rect x="${wx + .4}" y="${r1(wy + wh * (1 - f))}" width="2.2" height="${r1(wh * f)}" rx="1" fill="${o.liq || '#FFFFFF'}" stroke="${o.liqk || '#B9C3CC'}" stroke-width=".4"/>`);
      if (l === 'low') s += L(`M${x0 + 6} ${top + 20}l4 3l-3 4M${x1 - 3} ${top + 26}l-4 2`, '#00000045', 0.7);
      return s;
    };
    if (lv === 'out') return T(0, 0, 1, `<g transform="rotate(-8 40 70)">${one('out')}</g>`);
    return pair(one, lv);
  }
  // a brick carton (broth)
  function brick(o, lv) { return box({ c: o.c, side: o.side, band: o.band, top: 22, logo: o.logo }, lv); }
  // glass/plastic bottle with liquid at the fill line
  const BOT = {
    oil: { b: 'M33 70V40C33 34 37 32 37 26V16H43V26C43 32 47 34 47 40V70Z', top: 26, cap: [36.5, 11, 7, 5.5], x0: 33, x1: 47 },
    tall: { b: 'M32 70V36C32 31 36 29 37 23V15H43V23C44 29 48 31 48 36V70Z', top: 24, cap: [36.5, 10, 7, 5.5], x0: 32, x1: 48 },
    squeeze: { b: 'M31 70C29 58 30 40 33 32C34 29 36 28 37 27V22H43V27C44 28 46 29 47 32C50 40 51 58 49 70Z', top: 30, cap: [35.5, 14, 9, 8], x0: 31, x1: 49 },
    small: { b: 'M34 70V46C34 42 37 41 37.5 37V31H42.5V37C43 41 46 42 46 46V70Z', top: 37, cap: [37, 26, 6, 5.5], x0: 34, x1: 46 },
    wine: { b: 'M33 70V36C33 30 37.5 28 37.5 21V9H42.5V21C42.5 28 47 30 47 36V70Z', top: 22, cap: [37.3, 7, 5.4, 6], x0: 33, x1: 47 },
    jug: { b: 'M30 70V42C30 36 33 33 37 31V24H43V31C47 33 50 36 50 42V70Z', top: 31, cap: [36, 19, 8, 5.5], x0: 30, x1: 50 },
  };
  function bottle(o, lv) {
    const one = (l) => {
      const b = BOT[o.shape || 'oil']; const f = FILL[l]; const yb = 68, yt = b.top + 4; const ly = r1(yb - (yb - yt) * Math.min(1, f));
      let s = P(b.b, o.glass || '#EEF3F2', { op: o.opaque ? 1 : 0.9 });
      if (!o.opaque && f > 0) s += D(`<rect x="${b.x0 + 1}" y="${ly}" width="${b.x1 - b.x0 - 2}" height="${r1(69.3 - ly)}" rx="1.5" fill="${o.liq}"/>`) + L(`M${b.x0 + 1} ${ly}H${b.x1 - 1}`, '#ffffff', 0.7, 0.8);
      if (o.opaque) s = P(b.b, o.liq, { v: 'vol' });
      if (l === 'low' && o.opaque) s += L(`M${b.x0 + 3} 52l4 2l-2 4M${b.x1 - 3} 58l-4 1`, '#00000055', 0.7); // squeezed
      s += D(`<path d="${b.b}" fill="url(#pa-glass)"/>`) + P(b.b, 'none', {});
      const [cx, cy, cw, ch] = b.cap; s += R(cx, cy, cw, ch, 1.2, o.cap || '#C9A24A', { v: 'vol', sw: 1 });
      if (o.label) { const lt = Math.max(b.top + 12, 44); s += R(b.x0 + 0.7, lt, b.x1 - b.x0 - 1.4, 14, 0.5, o.label, { sw: 0.8 }) + (o.mark ? D(o.mark(b.x0, lt, b.x1 - b.x0)) : L(`M${b.x0 + 3} ${lt + 5}H${b.x1 - 4}M${b.x0 + 3} ${lt + 9}H${b.x1 - 6}`, o.ink || '#ffffff', 1, 0.85)); }
      return s;
    };
    return pair(one, lv, [-9, -2, 0.92], [7, 0, 1]);
  }
  // a jar (jam, salsa, peanut butter, spices). low = scraped: a little left and streaks up the glass
  function jar(o, lv) {
    const one = (l) => {
      const sp = o.spice; const x0 = sp ? 33 : 28, x1 = sp ? 47 : 52, top = sp ? 34 : 32; const f = FILL[l];
      const body = `M${x0} ${top + 3}C${x0} ${top} ${x0 + 2} ${top} ${x0 + 3} ${top}H${x1 - 3}C${x1 - 2} ${top} ${x1} ${top} ${x1} ${top + 3}V67C${x1} 69 ${x1 - 1} 70 ${x1 - 3} 70H${x0 + 3}C${x0 + 1} 70 ${x0} 69 ${x0} 67Z`;
      let s = P(body, '#F2F5F4', { op: 0.85 });
      const ly = r1(69 - (69 - top - 3) * f);
      if (f > 0) s += D(`<rect x="${x0 + 1}" y="${ly}" width="${x1 - x0 - 2}" height="${r1(69.4 - ly)}" rx="2" fill="${o.c}"/>`) + (o.bits ? o.bits(x0 + 1, ly, x1 - x0 - 2, 69 - ly) : '');
      if (l === 'low') s += D(`<path d="M${x0 + 2} ${ly}C${x0 + 3} ${ly - 8} ${x0 + 2} ${ly - 14} ${x0 + 3} ${ly - 18}M${x1 - 3} ${ly}C${x1 - 2} ${ly - 6} ${x1 - 4} ${ly - 11} ${x1 - 3} ${ly - 15}M${x0 + 7} ${ly}c1 -4 0 -6 1 -9" fill="none" stroke="${o.c}" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>`);
      if (o.label && l !== 'low') s += R(x0 + 1, top + 12, x1 - x0 - 2, sp ? 12 : 13, 0.5, o.label, { sw: 0.7 }) + L(`M${x0 + 4} ${top + 17}H${x1 - 5}`, o.ink || K, 0.9, 0.8);
      s += D(`<path d="${body}" fill="url(#pa-glass)"/>`) + P(body, 'none', {});
      s += sp ? R(x0 - 0.5, top - 7, x1 - x0 + 1, 7, 1.5, o.lid || '#E9E3D6', { v: 'vol', sw: 1 }) + dots([[37.5, top - 5], [40, top - 5], [42.5, top - 5]], K, 0.5, 0.6) : R(x0 - 1, top - 6, x1 - x0 + 2, 6.5, 1.5, o.lid || '#C9A24A', { v: 'vol', sw: 1 }) + L(`M${x0 + 1} ${top - 3.5}H${x1 - 1}`, '#00000040', 0.5);
      return s;
    };
    return pair(one, lv, [-9, -2, 0.9], [7, 0, 1]);
  }
  const flecks = (c, c2, seed) => (x, y, w, h) => D(scatter(Math.max(4, Math.round(w * h / 10)), x + 0.5, y + 0.5, w - 1, Math.max(0.5, h - 1), seed).map(([a, b], i) => `<path d="M${a} ${b}l1.3 ${i % 2 ? -0.6 : 0.6}" stroke="${i % 3 ? c : c2}" stroke-width=".9" stroke-linecap="round"/>`).join(''));
  const chunky = (c) => (x, y, w, h) => dots(scatter(Math.round(w * h / 9), x + 1, y + 1, w - 2, Math.max(1, h - 2), 13), c, 0.9, 0.9);
  // a tub (sour cream, ricotta); low = lid off, scraped inside
  function tub(o, lv) {
    const one = (l) => {
      const low = l === 'low';
      let s = P('M27 46L30 70H50L53 46Z', o.c || '#FFFFFF', { v: 'vol' }) + D(`<rect x="29" y="54" width="22" height="8" fill="${o.band}" opacity=".95"/>`) + L('M32 58H47', '#ffffff', 0.9);
      s += low ? E(40, 46, 13, 3.2, '#F2EEE6', {}) + E(40, 47, 10.5, 2, o.in || '#FBF8F1', { sw: 0.5 }) + L('M33 46.5c2 1 4 1 6 0M42 47c2 .6 4 .4 5 -.3', '#C9C2B5', 0.6) + T(52, 66, 1, '<g transform="rotate(60)">' + E(0, 0, 13, 3, o.lid || o.band, { v: 'vol' }) + '</g>')
        : E(40, 46, 13.2, 3.4, o.lid || o.band, { v: 'top' }) + P('M26.8 46V44.6C26.8 43 53.2 43 53.2 44.6V46', o.lid || o.band, { sw: 1 });
      return s;
    };
    return pair(one, lv);
  }
  // ---- meat & fish -------------------------------------------------------------------------------------
  const tray = (w = 44) => P(`M${40 - w / 2} 61L${40 - w / 2 + 4} 70H${40 + w / 2 - 4}L${40 + w / 2} 61Z`, '#F5F2EC', { v: 'top' }) + L(`M${40 - w / 2 + 2} 63H${40 + w / 2 - 2}`, '#D9D3C8', 0.6);
  const film = (w = 44, top = 44) => D(`<path d="M${40 - w / 2} 61C${40 - w / 2} ${top} ${40 + w / 2} ${top} ${40 + w / 2} 61" fill="#ffffff" opacity=".18" stroke="#ffffff" stroke-width=".7"/><path d="M${40 - w / 2 + 6} ${top + 6}c4 -2 9 -2 13 -1" stroke="#ffffff" stroke-width="1.1" fill="none" opacity=".8"/>`);
  const RAW = '#F2BBA8', RAWS = '#E59C88';
  const breast = () => P('M-12 4C-14 -6 -3 -10 6 -8C14 -6 14 4 6 7C0 9 -10 9 -12 4Z', RAW, { v: 'ball' }) + L('M-8 2c4 -3 9 -4 14 -3M-6 5c4 -2 8 -2 11 -1', RAWS, 0.6, 0.8);
  const thigh = () => P('M-11 2C-12 -6 -4 -9 3 -8C11 -7 13 0 9 5C5 9 -8 9 -11 2Z', '#EFC2AE', { v: 'ball' }) + dots(scatter(9, -8, -6, 16, 11, 3), '#D99E86', 0.6, 0.7);
  const drum = () => P('M-12 -1C-12 -8 -2 -10 4 -5L12 2L10 5L1 3C-5 7 -12 6 -12 -1Z', '#EDBDA6', { v: 'ball' }) + P('M10 1L15 -1C17 -2 18 1 16 2C18 3 17 6 15 5L10 5Z', '#F3EADB', { sw: 1 });
  const wing = () => P('M-12 2L-6 -7L1 -2L9 -8L13 -4L5 4L-4 6Z', '#EFC2AE', { v: 'ball' }) + L('M-6 -6L-3 4M3 -3l5 4', '#D99E86', 0.6);
  const bone = () => P('M-8 2L8 -2C10 -4 13 -2 12 0C14 1 12 4 10 3L-6 6C-8 8 -11 6 -10 4C-12 3 -10 0 -8 2Z', '#F3EADB', { sw: 1 }) + D('<path d="M-4 3.6c2 -.6 4 -1 6 -1.3" stroke="#E7A08C" stroke-width="1.6" stroke-linecap="round"/>');
  function chickenTray(piece, lv) {
    const one = (l) => tray() + (l === 'low' ? T(32, 60, 0.6, piece()) + T(48, 62, 0.75, bone()) : T(31, 57, 0.9, piece()) + T(49, 58, 0.9, piece())) + film();
    if (lv === 'lots') return T(-6, -8, 1, `<g transform="translate(40 70) scale(.88) translate(-40 -70)">${one('have')}</g>`) + T(4, 0, 1, tray() + T(28, 58, 0.85, piece()) + T(40, 55, 0.85, piece()) + T(52, 58, 0.85, piece()) + film());
    return one(lv);
  }
  function wholeChicken(lv) {
    const bird = () => P('M-16 6C-18 -4 -8 -12 3 -11C13 -10 18 -3 16 5C14 10 -12 11 -16 6Z', '#F0C7AD', { v: 'ball' }) + P('M10 4C14 1 18 2 18 6C16 9 12 9 10 7Z', '#ECBDA2', { v: 'ball' }) + P('M-14 3C-18 1 -21 3 -20 6C-18 8 -15 8 -13 6Z', '#ECBDA2', { v: 'ball' }) + dots(scatter(10, -10, -8, 22, 12, 8), '#D9A288', 0.6, 0.7) + L('M-6 -9c4 2 8 2 12 0', '#D9A288', 0.7);
    const carcass = () => P('M-12 6C-13 -2 -6 -8 2 -8C10 -8 14 -2 12 6Z', '#F6EEE2', { op: 0.95 }) + L('M-8 6C-8 0 -6 -4 -4 -6M-3 6C-3 -1 -2 -5 0 -7M2 6C2 -1 3 -5 5 -6M7 6C7 0 8 -3 10 -4', '#D8CBB6', 1.1) + P('M-12 6C-10 2 -6 3 -5 6Z', '#EBB79E', { sw: 0.7 });
    if (lv === 'low') return tray(40) + T(40, 58, 0.9, carcass()) + film(40, 46);
    if (lv === 'lots') return T(28, 60, 0.82, bird()) + T(50, 61, 0.95, bird()) + ground();
    return tray(42) + T(40, 56, 1, bird()) + film(42, 42);
  }
  // a fish: low shows its bones (head, spine, ribs and tail, a little flesh left)
  function fish(o, lv) {
    const body = 'M-22 0C-14 -10 6 -11 14 -4L22 -10L20 0L22 10L14 4C6 11 -14 10 -22 0Z';
    const whole = () => P(body, `url(#pa-${o.g})`, {}) + D(`<path d="${body}" fill="url(#pa-top)"/>`) + L('M-12 -3c2 2 2 5 0 7M-6 -6c1 1 1 2 0 3M-2 -6c1 1 1 2 0 3M2 -6c1 1 1 2 0 3M6 -5c1 1 1 2 0 3M-4 -1c1 1 1 2 0 3M0 -1c1 1 1 2 0 3M4 -1c1 1 1 2 0 3', '#ffffff', 0.5, 0.6) + P('M-2 -8C1 -13 6 -12 8 -7Z', o.fin || '#7A8E9A', { sw: 0.8 }) + D('<circle cx="-16" cy="-1.5" r="1.6" fill="#fff" stroke="#2B2433" stroke-width=".6"/><circle cx="-15.8" cy="-1.5" r=".8" fill="#2B2433"/>') + L('M-12 -6C-10 -2 -10 2 -12 6', '#2B243380', 0.8) + (o.frozen ? D(`<path d="${body}" fill="url(#pa-frost)"/>`) + dots([[-6, -3], [3, 2], [10, -2], [-10, 3]], '#ffffff', 0.8, 0.9) : '');
    const skeleton = () => P('M-22 0C-19 -7 -14 -8 -11 -6V6C-14 8 -19 7 -22 0Z', `url(#pa-${o.g})`, {}) + D('<circle cx="-17" cy="-1.5" r="1.4" fill="#fff" stroke="#2B2433" stroke-width=".6"/><circle cx="-16.8" cy="-1.5" r=".7" fill="#2B2433"/>') + L('M-11 0H15', '#EFE6D6', 1.8) + L('M-11 0H15', K, 0.5, 0.6) + L('M-8 0l-2 -6M-8 0l-2 6M-4 0l-2 -6.5M-4 0l-2 6.5M0 0l-2 -6.5M0 0l-2 6.5M4 0l-2 -6M4 0l-2 6M8 0l-2 -5M8 0l-2 5M11 0l-1.5 -4M11 0l-1.5 4', '#EFE6D6', 1) + P('M14 -2L22 -9L20 0L22 9L14 2Z', o.fin || '#7A8E9A', { sw: 0.8 }) + P('M-11 -5C-7 -6 -5 -3 -6 0C-7 3 -9 5 -11 5Z', o.flesh || '#F2A07E', { sw: 0.6 });
    const paper = D('<path d="M14 62L20 70H62L66 62Z" fill="#EFE7D8" stroke="#2B2433" stroke-width=".9"/>');
    if (lv === 'low') return paper + T(40, 57, 1, skeleton());
    if (lv === 'lots') return paper + T(38, 52, 0.85, whole()) + T(42, 60, 0.95, whole());
    return paper + T(40, 57, 1, whole());
  }
  // 2.4: salmon fillets as fillets (coral flesh with fat lines, silver skin edge) on a tray; low is one small tail piece
  function salmonFillet(lv) {
    const f = (w = 1) => P(`M${-14 * w} -3C${-9 * w} -8 ${9 * w} -8 ${14 * w} -4L${15 * w} 3C${8 * w} 6 ${-8 * w} 6 ${-14 * w} 3Z`, '#F08A66', { v: 'ball' }) + L(`M${-9 * w} -5c2 3 2 6 0 8M${-4 * w} -6c2 3 2 7 0 10M${1 * w} -6c2 3 2 7 0 10M${6 * w} -6c2 3 2 6 0 9M${10 * w} -5c1.5 2 1.5 5 0 7`, '#FBE2D4', 0.9, 0.85) + L(`M${-14 * w} 3C${-8 * w} 6 ${8 * w} 6 ${15 * w} 3`, '#8FA3B0', 1.4, 0.9);
    const tail = () => P('M-9 -3C-5 -6 4 -5 8 -1L12 -4L11 2L8 3C3 5 -5 5 -9 2Z', '#F08A66', { v: 'ball' }) + L('M-5 -4c1.5 2 1.5 5 0 7M0 -4c1.5 2 1.5 5 0 7', '#FBE2D4', 0.8, 0.85) + L('M-9 2C-4 5 3 5 8 3', '#8FA3B0', 1.2, 0.9);
    if (lv === 'low') return tray(40) + T(40, 60, 0.9, tail()) + film(40, 48);
    if (lv === 'lots') return T(-5, -8, 1, `<g transform="translate(40 70) scale(.88) translate(-40 -70)">${tray() + T(40, 57, 1, f()) + film()}</g>`) + T(4, 0, 1, tray() + T(40, 55, 0.95, f()) + T(40, 61, 1, f()) + film());
    return tray() + T(40, 55, 0.95, f()) + T(40, 61, 1, f()) + film();
  }
  const shrimp = () => P('M6 -6C-2 -10 -10 -4 -9 3C-8 8 -2 9 2 6C-2 6 -4 3 -3 0C-2 -3 3 -4 6 -2Z', '#F09A7A', { v: 'ball' }) + L('M-6 -5l2 3M-8 0l3 1M-6 5l2 -2M0 -8l0 3', '#C8664A', 0.6) + P('M6 -6L10 -9L9 -4Z', '#E07A5A', { sw: 0.6 });
  const lobster = () => P('M-12 -4C-6 -8 6 -8 10 -3L14 -6L15 0L14 6L10 3C6 8 -6 8 -12 4Z', '#C8402E', { v: 'ball' }) + L('M-6 -6V6M-1 -7V7M4 -6V6', '#8C2A1E', 0.7) + P('M-12 -4C-15 -2 -15 2 -12 4Z', '#F3E6D6', { sw: 0.7 });
  const steak = (fat = '#F3E1D0', meat = '#B23A3E') => () => P('M-15 2C-16 -6 -6 -10 4 -9C13 -8 16 -2 14 4C12 9 -12 10 -15 2Z', fat, { v: 'ball' }) + P('M-12 2C-12 -4 -5 -7 3 -6C10 -5 13 -1 11 3C9 7 -10 8 -12 2Z', meat, {}) + L('M-8 0c3 -2 6 1 9 -1M-4 3c2 -1 5 0 7 -1M2 -4c2 0 3 1 5 0', '#F3E1D0', 0.7, 0.85) + D('<path d="M-12 2C-12 -4 -5 -7 3 -6C10 -5 13 -1 11 3C9 7 -10 8 -12 2Z" fill="url(#pa-ball)"/>');
  const roast = (c, net) => () => P('M-17 -6C-17 -10 17 -10 17 -6V6C17 10 -17 10 -17 6Z', c, { v: 'vol' }) + E(-17, 0, 3, 6, '#C8574E', {}) + L(net ? 'M-10 -9V9M-4 -9V9M2 -9V9M8 -9V9M14 -8V8M-17 -2H17M-17 3H17' : 'M-10 -9V9M-2 -9V9M6 -9V9M13 -8V8', '#F3EADB', 0.9, 0.95);
  function meatPack(unit, lv, n2 = 2) {
    const one = (l) => tray() + (l === 'low' ? T(40, 61, 0.55, unit()) : n2 === 1 ? T(40, 57, 0.95, unit()) : T(32, 58, 0.78, unit()) + T(48, 59, 0.8, unit())) + film();
    if (lv === 'lots') return T(-6, -8, 1, `<g transform="translate(40 70) scale(.88) translate(-40 -70)">${one('have')}</g>`) + T(4, 0, 1, one('have'));
    return one(lv);
  }
  function mince(lvl, c) {
    const mound = (w, h) => P(`M${40 - w} 62C${40 - w} ${62 - h} ${40 + w} ${62 - h} ${40 + w} 62Z`, c, { v: 'ball' }) + dots(scatter(Math.round(w * h / 3), 40 - w + 2, 62 - h + 2, w * 2 - 4, h - 2, 17), '#00000035', 0.6, 0.9) + dots(scatter(Math.round(w * h / 5), 40 - w + 2, 62 - h + 2, w * 2 - 4, h - 2, 19), '#F6D6CF', 0.5, 0.9);
    const one = (l) => tray() + (l === 'low' ? mound(7, 5) : mound(17, 12)) + film();
    if (lvl === 'lots') return T(-6, -8, 1, `<g transform="translate(40 70) scale(.88) translate(-40 -70)">${one('have')}</g>`) + T(4, 0, 1, one('have'));
    return one(lvl);
  }
  const bacon = (lv) => { const n = { lots: 5, have: 4, low: 1, out: 0 }[lv]; const strip = (y) => P(`M18 ${y}C24 ${y - 3} 30 ${y + 3} 36 ${y}C42 ${y - 3} 48 ${y + 3} 54 ${y}C58 ${y - 2} 61 ${y} 62 ${y}V${y + 4}C58 ${y + 4} 56 ${y + 2} 54 ${y + 4}C48 ${y + 7} 42 ${y + 1} 36 ${y + 4}C30 ${y + 7} 24 ${y + 1} 18 ${y + 4}Z`, '#C94A44', { sw: 0.9 }) + L(`M19 ${y + 2}C25 ${y - 1} 30 ${y + 4} 36 ${y + 2}C42 ${y - 1} 48 ${y + 4} 54 ${y + 2}`, '#F6E2D2', 1.1); return P('M14 50H66V70H14Z', '#F6F0E4', { v: 'vol' }) + Array.from({ length: n }, (_, i) => strip(52 + i * 3.4)).join('') + D('<rect x="14" y="50" width="52" height="20" fill="url(#pa-glass)"/>') + (lv === 'lots' ? T(0, -6, 1, '') : ''); };
  const sausages = (lv) => { const n = { lots: 5, have: 3, low: 1, out: 0 }[lv]; return tray() + Array.from({ length: n }, (_, i) => T(40 + (i - (n - 1) / 2) * 7, 60 - (i % 2) * 2, 1, P('M-3 -9C-6 -9 -6 9 -3 9H3C6 9 6 -9 3 -9Z', '#C9785E', { v: 'vol' }) + L('M-1 -6c1 3 1 9 0 12', '#ffffff', 0.6, 0.5))).join('') + film(); };
  const ham = (lv) => { const h = (s) => P('M-16 6C-16 -8 -6 -13 3 -12C12 -11 16 -4 16 6Z', '#E58E93', { v: 'ball' }) + L('M-10 -2l6 -6M-4 2l10 -10M2 4l10 -9M-12 4l14 -14M-10 -6l14 10M-4 -10l14 12', '#C9686E', 0.5, 0.7) + P('M-16 6C-15 -2 -10 -8 -4 -11C-9 -6 -12 0 -12 6Z', '#B65A3A', { sw: 0.6 }); return lv === 'low' ? T(40, 64, 0.6, '<g transform="scale(.9 1)">' + P('M0 6V-12C9 -11 16 -4 16 6Z', '#E58E93', { v: 'ball' }) + E(2, 6, 2, 1, '#F3EADB', {}) + '</g>') + ground() : lv === 'lots' ? T(30, 62, 0.8, h()) + T(48, 64, 0.95, h()) : T(40, 63, 1, h()); };
  const ribs = (lv) => { const one = (s, n) => T(40, 60, s, P('M-18 -4C-10 -8 10 -8 18 -4V6C10 9 -10 9 -18 6Z', '#A8473A', { v: 'vol' }) + Array.from({ length: n }, (_, i) => P(`M${-15 + i * 5} 6V10C${-15 + i * 5} 11.5 ${-13 + i * 5} 11.5 ${-13 + i * 5} 10V6Z`, '#F3EADB', { sw: 0.6 })).join('') + L('M-14 -2c6 2 16 2 26 0', '#6E2A20', 0.8, 0.8)); return lv === 'low' ? one(0.5, 3) : lv === 'lots' ? T(-2, -10, 1, one(0.9, 7)) + one(1, 7) : one(1, 7); };
  const sliced = (c, rim, holes) => (lv) => { const n = { lots: 7, have: 5, low: 1, out: 0 }[lv]; return Array.from({ length: n }, (_, i) => P(`M${24 + i * 0.6} ${66 - i * 2.2}L${40} ${61 - i * 2.2}L${56 - i * 0.4} ${66 - i * 2.2}L${40} ${70 - i * 2.2}Z`, c, { sw: 0.8 }) + (i === n - 1 && holes ? dots([[34, 65 - i * 2.2], [43, 64 - i * 2.2], [47, 66.5 - i * 2.2]], rim, 1, 0.9) : '') + L(`M${24 + i * 0.6} ${66 - i * 2.2}L40 ${70 - i * 2.2}`, rim, 0.7, 0.8)).join('') + (n === 0 ? P('M24 66L40 61L56 66L40 70Z', 'none', {}) : '') + ground(); };
  const pepperoni = (lv) => { const n = { lots: 9, have: 6, low: 2, out: 0 }[lv]; return Array.from({ length: n }, (_, i) => T(28 + (i % 3) * 12, 66 - Math.floor(i / 3) * 4, 1, E(0, 0, 6, 3, '#B8392F', { v: 'ball', sw: 0.8 }) + dots([[-2, 0], [2, -1], [1, 1]], '#F2C7B0', 0.6, 0.9))).join(''); };
  // ---- dairy & eggs -------------------------------------------------------------------------------------
  function eggs(lv) {
    const n = { lots: 12, have: 8, low: 2, out: 0 }[lv];
    const big = lv === 'low';
    const cup = (x, y, filled) => E(x, y, 3.6, 1.6, big ? '#A9A396' : '#C9C4B6', { sw: 0.6 }) + (filled ? E(x, y - (big ? 3.4 : 2.6), big ? 4.2 : 3.2, big ? 5.2 : 4, big ? '#EBCDA4' : '#F2E3CC', { v: 'ball', sw: big ? 1 : 0.8 }) : '');
    let s = P('M14 56L18 70H62L66 56Z', '#D8D3C6', { v: 'top' }) + L('M20 63H60M24 56V70M32 56V70M40 56V70M48 56V70M56 56V70', '#B9B3A3', 0.6);
    const back = Array.from({ length: 6 }, (_, i) => [21 + i * 7.6, 55]), front = Array.from({ length: 6 }, (_, i) => [19 + i * 8.4, 58.5]);
    const order = [...back.map((p) => [...p, 0]), ...front.map((p) => [...p, 1])];
    const fillOrder = lv === 'low' ? [8, 9] : [6, 7, 0, 1, 8, 9, 2, 3, 10, 11, 4, 5]; const has = new Set(fillOrder.slice(0, n));
    s += order.map(([x, y], i) => cup(x, y, has.has(i))).join('');
    s += lv === 'lots' || lv === 'low' ? '' : P('M14 56L10 40C30 37 50 37 70 40L66 56', '#DCD7CA', { op: 0.95, sw: 1 }) + L('M18 44c14 -2 30 -2 46 0', '#B9B3A3', 0.6);
    if (lv === 'lots') s = T(0, -12, 1, `<g transform="translate(40 70) scale(.92) translate(-40 -70)">${P('M14 56L18 70H62L66 56Z', '#D8D3C6', { v: 'top' }) + P('M14 56L18 46H62L66 56Z', '#E3DED2', { v: 'top' })}</g>`) + s;
    return s;
  }
  function butter(lv) {
    const blk = (w) => P(`M${40 - w} 58L${40 - w + 6} 52H${40 + w + 6}L${40 + w} 58Z`, '#F7E7A6', { v: 'top' }) + P(`M${40 + w} 58L${40 + w + 6} 52V64L${40 + w} 70Z`, '#E9D58A', {}) + R(40 - w, 58, w * 2, 12, 0.5, '#F7E7A6', { v: 'vol' });
    const wrap = (w) => R(40 - w + w * 0.6, 58, w * 1.4, 12, 0.5, 'url(#pa-foil)', { sw: 1 }) + D(`<rect x="${40 - w + w * 0.6 + 2}" y="61" width="${w * 1.4 - 4}" height="5" fill="#3E5A9E" opacity=".75"/>`);
    if (lv === 'low') return R(28, 63, 28, 7, 0.5, 'url(#pa-foil)', { sw: 0.8 }) + blk(5) + ground();
    if (lv === 'lots') return T(0, -12, 1, blk(14) + wrap(14)) + blk(14) + wrap(14);
    return blk(14) + wrap(14);
  }
  function cheeseBlock(c, rind, holes, lv) {
    const wedge = (s) => T(40, 70, s, P('M-18 0V-10L14 -18V0Z', c, { v: 'vol' }) + P('M-18 -10L14 -18L18 -14L-14 -7Z', c, { v: 'top' }) + P('M14 -18L18 -14V2L14 0Z', rind, {}) + (holes ? D('<ellipse cx="-8" cy="-5" rx="2.2" ry="1.6" fill="#00000030"/><ellipse cx="2" cy="-9" rx="1.6" ry="1.2" fill="#00000030"/><ellipse cx="8" cy="-4" rx="2.4" ry="1.8" fill="#00000030"/>') : L('M-12 -4l3 -1M0 -7l4 -1', '#00000025', 0.6)));
    return lv === 'low' ? T(4, 0, 1, `<g transform="translate(40 70) scale(.45 .7) translate(-40 -70)">${wedge(1)}</g>`) + ground() : lv === 'lots' ? T(-6, -6, 1, wedge(0.85)) + T(6, 0, 1, wedge(0.9)) : wedge(1);
  }
  const shaker = (lv) => {
    const one = () => R(31, 44, 18, 26, 2, '#2F6B3A', { v: 'vol' }) + D('<rect x="31" y="52" width="18" height="10" fill="#F2CF4A"/><path d="M33 57h14" stroke="#2F6B3A" stroke-width="1.3"/>') + R(30, 40, 20, 5, 1.5, '#F2EBD6', { v: 'top' }) + P('M33 40V38.5C33 37.6 41 37.6 41 38.5V40Z', '#E3D9BF', { sw: 0.7 }) + dots([[44, 42], [46.5, 42], [45.2, 43.4]], '#2B2433', 0.5, 0.7);
    if (lv === 'low') return T(40, 60, 1, '<g transform="rotate(90) translate(-40 -55)">' + one() + '</g>') + dots([[22, 69], [24.5, 68.6], [21, 67.8], [26, 69.2]], '#F2E8C8', 0.9, 1) + ground();
    return pair(one, lv);
  };
  // ---- bread ---------------------------------------------------------------------------------------------
  function loaf(lv) {
    const one = (l) => (l === 'low'
      ? P('M24 70V60C24 56 32 55 34 58V70Z', '#E8C88E', { v: 'vol' }) + P('M36 70V60C36 56 44 55 46 58V70Z', '#EDD3A0', { v: 'vol' }) + P('M22 70C20 64 22 58 30 57H52C58 58 60 64 58 70Z', '#F3F7FA', { op: 0.35 }) + D('<path d="M22 70C20 64 22 58 30 57H52C58 58 60 64 58 70Z" fill="url(#pa-glass)"/>') + P('M56 60l5 -3l1 4Z', '#3E5A9E', { sw: 0.7 })
      : P('M20 70V46C20 38 28 36 34 38C38 34 46 34 50 38C56 36 62 40 62 46V70Z', 'url(#pa-crust)', {}) + P('M22 70V48C22 42 28 40 34 42C38 38 46 38 50 42C56 40 60 44 60 48V70Z', '#F2E2C2', { op: 0.25, ns: true }) + D('<path d="M20 70V46C20 38 28 36 34 38C38 34 46 34 50 38C56 36 62 40 62 46V70Z" fill="url(#pa-glass)"/>') + P('M62 46L67 42L68 47Z', '#3E5A9E', { sw: 0.7 }) + D('<rect x="24" y="54" width="34" height="7" fill="#C9372C" opacity=".85"/><path d="M27 57.5H50" stroke="#fff" stroke-width="1"/>'));
    return pair(one, lv);
  }
  function baguette(lv) {
    const b = (len) => P(`M${40 - len} 66C${40 - len - 3} 60 ${40 - len + 2} 56 ${40 - len + 6} 56L${40 + len - 2} 50C${40 + len + 3} 50 ${40 + len + 4} 56 ${40 + len} 58Z`, 'url(#pa-crust)', { v: 'vol' }) + L(Array.from({ length: Math.max(1, Math.round(len / 6)) }, (_, i) => `M${40 - len + 8 + i * 9} 58l5 -3`).join(''), '#F3D9A6', 1.2);
    return lv === 'low' ? T(10, 4, 1, b(8)) + ground() : lv === 'lots' ? T(0, -8, 1, b(22)) + b(22) : b(22);
  }
  const bun = (c = '#D9984E') => () => P('M-12 4C-12 -6 12 -6 12 4Z', c, { v: 'ball' }) + R(-12, 4, 24, 4, 1.5, '#E8C08A', { sw: 0.8 }) + dots([[-4, -2], [1, -3], [5, -1], [-1, 0]], '#F6EFD8', 0.5, 0.9);
  const disc = (c, edge, th = 1.6) => (lv) => { const n = { lots: 10, have: 6, low: 1, out: 0 }[lv]; return Array.from({ length: Math.max(n, lv === 'out' ? 1 : 0) }, (_, i) => E(40, 67 - i * th, 17, 4, c, { sw: 0.8 }) + (i === n - 1 ? dots(scatter(6, 28, 64 - i * th, 22, 4, 5), edge, 0.7, 0.8) : '')).join(''); };
  // ---- generic packs -------------------------------------------------------------------------------------
  const canister = (o) => (lv) => { const one = (l) => R(31, 38, 18, 32, 2, o.c, { v: 'vol' }) + E(40, 38, 9, 2.4, o.lid || '#E9E3D6', { v: 'top' }) + D(`<rect x="31" y="48" width="18" height="10" fill="${o.band || '#F6F0E4'}"/>`) + L('M34 53H46', o.ink || K, 0.9, 0.8) + (l === 'low' ? L('M33 42l3 2M46 62l-3 1', '#00000040', 0.7) : ''); return pair(one, lv); };
  const choc = (lv) => { const sq = { lots: 12, have: 8, low: 2, out: 0 }[lv]; let s = R(22, 58, 36, 12, 1, '#C9A24A', { sw: 0.8 }); for (let i = 0; i < sq; i++) { const x = 23 + (i % 6) * 5.8, y = 59 + Math.floor(i / 6) * 5.6 - 6; s += R(x, y + 6, 5.2, 5, 0.8, '#5A3220', { v: 'top', sw: 0.6 }); } return s; };
  const sachet = (lv) => { const n = { lots: 3, have: 2, low: 1, out: 0 }[lv]; return Array.from({ length: Math.max(1, n) }, (_, i) => R(28 + i * 5, 46 + i * 3, 18, 24 - i * 3, 1, '#E9D9A8', { v: 'vol', sw: 0.9 }) + D(`<rect x="${28 + i * 5}" y="${50 + i * 3}" width="18" height="5" fill="#C9372C"/>`)).join(''); };
  const piecrust = (lv) => { const n = { lots: 3, have: 2, low: 1, out: 0 }[lv]; return Array.from({ length: Math.max(1, n) }, (_, i) => P(`M20 ${66 - i * 4}L24 ${70 - i * 4}H56L60 ${66 - i * 4}Z`, 'url(#pa-foil)', { sw: 0.9 }) + E(40, 66 - i * 4, 20, 3, '#E7B676', { sw: 0.8 }) + L(`M24 ${65 - i * 4}h32`, '#C98A48', 0.6)).join(''); };
  // ---- what each item is --------------------------------------------------------------------------------
  const WHITE_PAPER = '#F4EFE4';
  const RULES = [
    // produce
    [/^apples/i, (l) => pr(l, apple('#C8312E'))], [/^oranges?$/i, (l) => prc(l, citrus('#F28C28', '#C96A12', true), citrusHalf('#F28C28', '#F7A54A'))],
    [/\blemons?\b(?! juice)/i, (l) => prc(l, citrus('#F4D03F', '#C9A22A'), citrusHalf('#F4D03F', '#F8E58A'))], [/\blimes?\b/i, (l) => prc(l, citrus('#7DBB42', '#4F8A2E'), citrusHalf('#7DBB42', '#BFE08A'))],
    [/\btomatoes\b(?!.*(canned|crushed|paste|sauce))|^tomato$/i, (l) => pr(l, tomato)], [/sweet potato/i, (l) => pr(l, sweetPotato, 0.85)],
    [/russet/i, (l) => pr(l, potato('#A57A4E', '#6B4A2A'))], [/yukon/i, (l) => pr(l, potato('#E2C27A', '#9C7A3A'))], [/baby potato/i, (l) => pr(l, potato('#D9B06E', '#8A6A3A'), 0.72, true)], [/potato(?!.*(gnocchi|chips))/i, (l) => pr(l, potato('#C9A06A', '#7A5A30'))],
    [/yellow onion|^onions?$/i, (l) => prc(l, onion('#D29A55'), onionHalf)], [/avocado/i, (l) => pr(l, avocado)],
    [/garlic(?! powder)/i, (l) => (l === 'low' ? T(34, 60, 1, clove()) + T(46, 62, 0.9, clove()) + ground() : pr(l, garlic))], [/fresh ginger/i, (l) => pr(l, ginger, 0.95, false, [2, 1, 1])],
    [/^carrots?$/i, (l) => pr(l, root('#E8792B', true), 0.95)], [/parsnip/i, (l) => pr(l, root('#EAD9AE', false), 0.95)],
    [/banana/i, (l) => (l === 'low' ? bananas(1, true) : bananas(l === 'lots' ? 5 : 3, false))], [/broccoli/i, (l) => pr(l, broccoli, 1, false, [2, 1, 1])],
    [/iceberg|lettuce/i, (l) => (l === 'low' ? T(40, 60, 0.6, headVeg('#C6E09A', '#8FB866')()) + ground() : pr(l, headVeg('#C6E09A', '#8FB866'), 1, false, [2, 1, 1]))],
    [/cabbage/i, (l) => (l === 'low' ? T(40, 60, 0.6, headVeg('#A9CB7E', '#E8F2D2')()) + ground() : pr(l, headVeg('#A9CB7E', '#E8F2D2'), 1, false, [2, 1, 1]))],
    [/romaine/i, (l) => pr(l, romaine, 1, false, [3, 2, 1])], [/celery/i, (l) => pr(l, celery, 1, false, [2, 1, 1])], [/corn on the cob/i, (l) => pr(l, corn, 0.95, false, [3, 2, 1])],
    [/cucumber/i, (l) => pr(l, cucumber, 0.95, false, [3, 2, 1])], [/green beans/i, (l) => pr(l, beans, 1, false, [2, 1, 1])], [/brussels/i, (l) => pr(l, sprout, 0.9, false, [5, 4, 2])],
    [/strawberr/i, (l) => clam(strawberry, l, 3)], [/cranberr/i, (l) => clam(cranberry, l, 5)],
    [/bean sprouts/i, (l) => bag({ c: '#F3F7FA', win: '#FBFBF4', bits: shreds('#EDE8C8'), band: '#5E9B3A' }, l)], [/coleslaw/i, (l) => bag({ c: '#F3F7FA', win: '#F3F7EA', bits: shreds('#A9CB7E'), band: '#7A4A96' }, l)],
    // meat & fish
    [/whole chicken/i, (l) => wholeChicken(l)], [/chicken breast/i, (l) => chickenTray(breast, l)], [/chicken drum/i, (l) => chickenTray(drum, l)], [/chicken wing/i, (l) => chickenTray(wing, l)], [/chicken thigh|turkey thigh/i, (l) => chickenTray(thigh, l)],
    [/salmon fillet/i, (l) => salmonFillet(l)], [/cod|haddock/i, (l) => fish({ g: 'cod', flesh: '#F6EEE2', fin: '#8D8A6E', frozen: true }, l)],
    [/shrimp/i, (l) => tray() + pile({ lots: 5, have: 3, low: 1, out: 1 }[l], shrimp, 0.75) + film()], [/lobster/i, (l) => pile({ lots: 3, have: 2, low: 1, out: 1 }[l], lobster, 0.85) + ground()],
    [/ground (beef|pork|turkey)/i, (l, n) => mince(l, /turkey/i.test(n) ? '#E9A9A0' : /pork/i.test(n) ? '#E39A98' : '#C8565A')],
    [/sirloin steak|striploin steak|tenderloin steaks/i, (l) => meatPack(steak(), l, 1)], [/pork chop/i, (l) => meatPack(steak('#F6EADF', '#E7A3A0'), l)], [/stewing beef/i, (l) => meatPack(() => [[-6, -2], [4, -3], [-1, 3], [7, 3]].map(([x, y]) => R(x - 3.5, y - 3, 7, 6, 1.5, '#A8343A', { v: 'ball', sw: 0.8 })).join(''), l, 1)],
    [/pork tenderloin/i, (l) => meatPack(() => P('M-17 0C-17 -5 17 -5 17 0C17 5 -17 5 -17 0Z', '#E39A98', { v: 'vol' }), l, 1)],
    [/beef blade roast|leg of lamb|pork (loin|shoulder)|turkey breast roast/i, (l, n) => meatPack(roast(/turkey/i.test(n) ? '#F1C9B0' : /pork/i.test(n) ? '#E8A7A0' : /lamb/i.test(n) ? '#B85A52' : '#A8343A', /lamb|turkey|shoulder/i.test(n)), l, 1)],
    [/peameal/i, (l) => meatPack(() => E(0, 0, 14, 7, '#F0B49A', { v: 'ball' }) + E(0, 0, 10.5, 5, '#E58E93', {}) + dots(scatter(10, -13, -6, 26, 12, 3), '#F2CF4A', 0.6, 0.9), l, 1)],
    [/bacon/i, (l) => bacon(l)], [/sausage/i, (l) => sausages(l)], [/back ribs/i, (l) => ribs(l)], [/deli ham/i, (l) => sliced('#F0A0A6', '#D07A80')(l)], [/\bham\b/i, (l) => ham(l)], [/pepperoni/i, (l) => pepperoni(l)],
    // dairy & eggs
    [/^eggs?$/i, (l) => eggs(l)], [/^butter$/i, (l) => butter(l)],
    [/^milk$|buttermilk|half-and-half|whipping cream/i, (l, n) => carton({ band: /whipping/i.test(n) ? '#7A4A96' : /half/i.test(n) ? '#C9A24A' : /butter/i.test(n) ? '#4F8A2E' : '#3E5A9E', small: /whipping|half/i.test(n) }, l)],
    [/orange juice/i, (l) => carton({ band: '#F28C28', liq: '#F7B24A', liqk: '#E08A1A', mark: (x, y, w, h) => `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h / 2.6}" fill="#F7B24A" stroke="#fff" stroke-width=".8"/>` }, l)],
    [/cheese.*shredded|cheddar \(shredded|mozzarella/i, (l, n) => bag({ c: '#F3F7FA', win: '#FFF8E8', bits: shreds(/mozz/i.test(n) ? '#F3EEDD' : /tex/i.test(n) ? '#F2A33A' : '#F2A33A'), band: /mozz/i.test(n) ? '#3E5A9E' : /tex/i.test(n) ? '#C9372C' : '#C9A24A', c2: '#2F6B3A' }, l)],
    [/cheddar slices/i, (l) => sliced('#F2A33A', '#D5862A')(l)], [/provolone/i, (l) => sliced('#F6EBC8', '#D9CCA0')(l)], [/swiss/i, (l) => sliced('#F6E6A8', '#C9B77A', true)(l)],
    [/gruyere/i, (l) => cheeseBlock('#F3D98A', '#C9A65A', true, l)], [/parmesan/i, (l) => shaker(l)], [/cream cheese/i, (l) => box({ c: 'url(#pa-foil)', side: '#9AA3AD', band: '#3E5A9E', top: 52 }, l)],
    [/sour cream/i, (l) => tub({ band: '#3E5A9E', lid: '#E9EEF3' }, l)], [/ricotta/i, (l) => tub({ band: '#4F8A2E', lid: '#F2F2EC' }, l)],
    [/tortellini/i, (l) => bag({ c: '#F3F7FA', win: '#FBF4E2', bits: pastaBits('pillow', '#F2D488'), band: '#C9372C' }, l)],
    // grains, pasta & bread
    [/spaghetti|linguine|fettuccine/i, (l) => box({ c: '#3E5A9E', band: '#C9A24A', win: true, bits: pastaBits('long'), top: 22 }, l)], [/penne|rigatoni/i, (l) => box({ c: '#2F4F8A', band: '#C9A24A', win: true, bits: pastaBits('tube') }, l)],
    [/shells/i, (l) => box({ c: '#7A4A96', band: '#F6F0E4', win: true, bits: pastaBits('shell') }, l)], [/rotini/i, (l) => box({ c: '#2F6B3A', band: '#F6F0E4', win: true, bits: pastaBits('twist') }, l)], [/macaroni/i, (l) => box({ c: '#C9372C', band: '#F2CF4A', win: true, bits: pastaBits('elbow') }, l)],
    [/lasagna/i, (l) => box({ c: '#C9372C', band: '#F6F0E4', win: true, bits: pastaBits('long', '#E9C46A'), top: 30 }, l)], [/egg noodles|rice noodles/i, (l) => bag({ c: '#F3F7FA', win: '#FBF4E2', bits: pastaBits('nest', '#E9C46A'), band: '#C9372C' }, l)],
    [/gnocchi/i, (l) => bag({ c: '#F3F7FA', win: '#FBF4E2', bits: pastaBits('pillow', '#EED9A0'), band: '#4F8A2E' }, l)], [/jasmine rice|^rice$/i, (l) => bag({ c: '#F6F0E4', win: '#FBFAF4', bits: grains('#EDE6D3', 3), band: '#4F8A2E', w: 28 }, l)],
    [/rolled oats/i, (l) => canister({ c: '#C9372C', band: '#F6F0E4' })(l)], [/split peas/i, (l) => bag({ c: '#F3F7FA', win: '#FBF4E2', bits: grains('#E2C24A', 4), band: '#C9A24A' }, l)],
    [/panko|breadcrumbs|graham/i, (l) => bag({ c: '#F6F0E4', win: '#FBF4E2', bits: grains('#E7C27A', 6, 60), band: '#C9372C' }, l)], [/tortilla chips/i, (l) => bag({ c: '#E5B23A', band: '#C9372C', c2: '#C9372C', w: 30 }, l)],
    [/taco shells/i, (l) => box({ c: '#F2CF4A', band: '#C9372C', top: 40 }, l)], [/tortillas/i, (l) => disc('#F3E2BE', '#C99A5A')(l)], [/pitas/i, (l) => disc('#EED8A8', '#C99A5A', 2.4)(l)], [/english muffin/i, (l) => disc('#E6C48C', '#B98A4E', 3.6)(l)],
    [/baguette/i, (l) => baguette(l)], [/hamburger buns|kaiser|hoagie/i, (l, n) => pile({ lots: 4, have: 3, low: 1, out: 1 }[l], bun(/kaiser/i.test(n) ? '#C9853E' : '#D9984E'), /hoagie/i.test(n) ? 0.95 : 0.9) + ground()],
    [/crusty bread/i, (l) => pr(l, () => E(0, 0, 14, 10, '#C9853E', { v: 'ball' }) + L('M-8 -4l5 6M-1 -7l5 8M6 -5l4 6', '#F3D9A6', 1.1), 1, false, [2, 1, 1])], [/sandwich bread|loaf/i, (l) => loaf(l)],
    // canned & broth
    [/broth/i, (l, n) => brick({ c: /beef/i.test(n) ? '#7A3A2A' : '#C9A24A', side: /beef/i.test(n) ? '#5E2A1E' : '#A8852F', band: '#F6F0E4' }, l)],
    [/crushed tomatoes|tomato sauce/i, (l) => can({ label: '#C9372C', art: canArt('tomato'), inside: '#B8322A' }, l)], [/tomato paste/i, (l) => can({ label: '#C9372C', art: canArt('tomato'), inside: '#9E2A22', w: 14, h: 15 }, l)],
    [/black beans|kidney|refried/i, (l, n) => can({ label: /refried/i.test(n) ? '#C9853E' : /kidney/i.test(n) ? '#8C2A30' : '#2B2433', art: canArt('bean', /kidney/i.test(n) ? '#8C2A30' : '#3A2A2A'), inside: '#4A2A22' }, l)],
    [/tuna|canned salmon/i, (l, n) => can({ label: /salmon/i.test(n) ? '#C9372C' : '#3E5A9E', art: canArt('fish', /salmon/i.test(n) ? '#F2A07E' : '#9AA3AD'), inside: '#D9B49A', w: 18, h: 10 }, l)],
    [/coconut milk|evaporated|condensed/i, (l) => can({ label: '#F6F0E4', art: canArt('dot', '#3E5A9E'), inside: '#F6F2EA' }, l)], [/pineapple/i, (l) => can({ label: '#F2CF4A', art: canArt('pine'), inside: '#F2CF4A' }, l)],
    [/pumpkin/i, (l) => can({ label: '#E8792B', art: canArt('dot', '#E8792B'), inside: '#D9681E' }, l)],
    // oils & vinegars
    [/olive oil/i, (l) => bottle({ shape: 'tall', glass: '#DDE6CF', liq: '#9BA53A', cap: '#2F6B3A', label: '#F6F0E4', ink: '#2F6B3A' }, l)], [/sesame oil/i, (l) => bottle({ shape: 'small', liq: '#B5651D', cap: '#C9372C', label: '#F6F0E4', ink: '#C9372C' }, l)],
    [/canola|vegetable oil/i, (l) => bottle({ shape: 'jug', liq: '#F2CF4A', cap: '#F2CF4A', label: '#2F6B3A' }, l)], [/vinegar/i, (l, n) => bottle({ shape: 'tall', liq: /cider/i.test(n) ? '#D9A040' : '#F3F1E6', cap: '#C9372C', label: '#F6F0E4', ink: '#C9372C' }, l)],
    // sauces
    [/ketchup/i, (l) => bottle({ shape: 'squeeze', opaque: true, liq: '#C9271E', cap: '#C9271E', label: '#F6F0E4', ink: '#4F8A2E' }, l)], [/mayonnaise/i, (l) => jar({ c: '#FBF6E6', lid: '#3E5A9E', label: '#3E5A9E', ink: '#ffffff' }, l)],
    [/soy sauce/i, (l) => bottle({ shape: 'small', liq: '#3A1E14', cap: '#C9372C', label: '#C9372C' }, l)], [/fish sauce/i, (l) => bottle({ shape: 'small', liq: '#B5651D', cap: '#2F6B3A', label: '#F2CF4A', ink: '#2F6B3A' }, l)],
    [/oyster sauce/i, (l) => bottle({ shape: 'small', liq: '#3A2418', cap: '#C9372C', label: '#F2CF4A', ink: '#C9372C' }, l)], [/worcestershire/i, (l) => bottle({ shape: 'small', liq: '#3A1E14', cap: '#2B2433', label: '#E8C67A', ink: '#7A3A2A' }, l)],
    [/honey/i, (l) => jar({ c: '#E0A02A', lid: '#C9A24A', label: '#F6F0E4', ink: '#C9852A' }, l)], [/jam|marmalade/i, (l, n) => jar({ c: /marmalade/i.test(n) ? '#E8862A' : '#A3202E', lid: '#E9D9B8', label: '#F6F0E4', bits: chunky(/marmalade/i.test(n) ? '#F7B24A' : '#7A1520') }, l)],
    [/salsa|marinara/i, (l, n) => jar({ c: '#C9372C', lid: /salsa/i.test(n) ? '#2F6B3A' : '#C9A24A', label: '#F6F0E4', bits: chunky(/salsa/i.test(n) ? '#F2CF4A' : '#8C2A20') }, l)],
    [/pickles/i, (l) => jar({ c: '#B9C46A', lid: '#2F6B3A', label: '#F6F0E4', bits: (x, y, w, h) => dots(scatter(Math.round(w * h / 14), x + 2, y + 2, w - 4, Math.max(1, h - 3), 4), '#6E8A2A', 1.6, 0.85) }, l)],
    [/lemon juice/i, (l) => bottle({ shape: 'squeeze', liq: '#F4E07A', glass: '#F7F2C8', cap: '#4F8A2E', label: '#F4D03F', ink: '#4F8A2E' }, l)], [/red wine/i, (l) => bottle({ shape: 'wine', glass: '#3A4A34', liq: '#5A1A2A', cap: '#7A1F2E', label: '#F6F0E4', ink: '#7A1F2E' }, l)],
    [/peanut butter/i, (l) => jar({ c: '#B9803E', lid: '#C9372C', label: '#F6F0E4', ink: '#C9372C' }, l)],
    // baking
    [/all-purpose flour|flour$/i, (l) => bag({ c: WHITE_PAPER, band: '#3E5A9E', c2: WHITE_PAPER, w: 28 }, l)], [/granulated sugar|icing sugar/i, (l, n) => bag({ c: WHITE_PAPER, band: /icing/i.test(n) ? '#7A4A96' : '#C9372C', c2: WHITE_PAPER, w: 26 }, l)],
    [/brown sugar/i, (l) => bag({ c: '#F3F7FA', win: '#F6EADA', bits: grains('#9A6A3A', 8, 60), band: '#7A3A2A' }, l)], [/baking soda/i, (l) => box({ c: '#E8792B', band: '#F6F0E4', top: 42 }, l)], [/cornstarch|custard powder/i, (l, n) => box({ c: /custard/i.test(n) ? '#C9372C' : '#F2CF4A', band: '#3E5A9E', top: 36 }, l)],
    [/baking powder|cocoa/i, (l, n) => canister({ c: /cocoa/i.test(n) ? '#5A3220' : '#C9372C', band: '#F6F0E4' })(l)], [/yeast/i, (l) => sachet(l)], [/vanilla|food colouring/i, (l, n) => bottle({ shape: 'small', liq: /colour/i.test(n) ? '#C9271E' : '#3A1E14', cap: '#2B2433', label: '#F6F0E4', ink: '#7A4A96' }, l)],
    [/chocolate chips/i, (l) => bag({ c: '#5A3220', band: '#C9A24A', c2: '#5A3220' }, l)], [/semi-sweet chocolate/i, (l) => choc(l)],
    [/cashews|peanuts|pecan|almonds/i, (l, n) => bag({ c: '#F3F7FA', win: '#FBF4E2', bits: grains(/pecan/i.test(n) ? '#7A4A2A' : /almond/i.test(n) ? '#E8D2A8' : '#D9B47C', 9, 26), band: '#C9853E' }, l)],
    [/coconut/i, (l) => bag({ c: '#F3F7FA', win: '#FFFFFF', bits: shreds('#E9E3D6'), band: '#3E5A9E' }, l)], [/raisins|dates/i, (l, n) => box({ c: /raisins/i.test(n) ? '#C9372C' : '#7A4A2A', band: '#F2CF4A', top: 44 }, l)],
    [/maple syrup/i, (l) => bottle({ shape: 'jug', liq: '#B5651D', cap: '#C9372C', label: '#C9372C', ink: '#F6F0E4' }, l)], [/corn syrup/i, (l) => bottle({ shape: 'oil', liq: '#F2CF4A', cap: '#C9A24A', label: '#F6F0E4', ink: '#C9852A' }, l)],
    [/molasses/i, (l) => jar({ c: '#2A1810', lid: '#C9A24A', label: '#F2CF4A', ink: '#7A3A2A' }, l)], [/crispy fried onions/i, (l) => canister({ c: '#E8792B', band: '#F6F0E4' })(l)],
    // spices (dried herbs only)
    [/^salt$/i, (l) => canister({ c: '#3E5A9E', band: '#F6F0E4', lid: '#3E5A9E' })(l)], [/bay leaves/i, (l) => jar({ spice: true, c: '#F6F2E6', lid: '#2F6B3A', bits: (x, y, w, h) => D(scatter(Math.max(2, Math.round(h / 4)), x + 2, y + 1, w - 6, Math.max(1, h - 3), 6).map(([a, b]) => `<path d="M${a} ${b}c2 -2 5 -2 6 0c-2 2 -5 2 -6 0z" fill="#8C9B5A" stroke="#5E6A3A" stroke-width=".4"/>`).join('')) }, l)],
    [/black pepper/i, (l) => jar({ spice: true, c: '#3A3330', lid: '#2B2433', bits: flecks('#7A6A60', '#1A1412', 2) }, l)], [/sesame seeds/i, (l) => jar({ spice: true, c: '#E9D9B0', lid: '#C9A24A', bits: flecks('#C9B07A', '#FFF8E0', 3) }, l)],
    [/dried|italian seasoning/i, (l) => jar({ spice: true, c: '#7E8A4A', lid: '#2F6B3A', bits: flecks('#5E6A2E', '#A9B46A', 5) }, l)],
    [/paprika|chili|taco|cayenne/i, (l) => jar({ spice: true, c: '#B8392F', lid: '#C9372C', bits: flecks('#8C2A20', '#D9583A', 7) }, l)], [/turmeric|curry/i, (l) => jar({ spice: true, c: '#E3A21A', lid: '#C9A24A', bits: flecks('#C98A12', '#F2C24A', 8) }, l)],
    [/cinnamon|nutmeg|cloves|allspice|garam|cumin|coriander|ginger/i, (l, n) => jar({ spice: true, c: /cumin|coriander/i.test(n) ? '#9A7A4A' : /cloves/i.test(n) ? '#5A3A2A' : '#8C5A30', lid: '#7A3A2A', bits: flecks('#6A4020', '#B98A5A', 9) }, l)],
    [/garlic powder|onion powder/i, (l) => jar({ spice: true, c: '#EDE2C8', lid: '#E9E3D6', bits: flecks('#D9C9A0', '#FFFFFF', 10) }, l)],
    // frozen
    [/fries/i, (l) => bag({ c: '#C9372C', band: '#F2CF4A', frost: true, win: '#FBF4E2', bits: (x, y, w, h, low) => L(scatter(low ? 3 : 9, x, y + 1, w - 2, h - 4, 3).map(([a, b]) => `M${a} ${b}l1.5 3.5`).join(''), '#F2CF4A', 1.4) }, l)],
    [/peas & carrots/i, (l) => bag({ c: '#2F6B3A', frost: true, win: '#EAF4FF', bits: (x, y, w, h, low) => grains('#6FA845', 3, 22)(x, y, w, h, low) + grains('#E8792B', 4, 10)(x, y, w, h, low), band: '#F6F0E4' }, l)],
    [/frozen peas/i, (l) => bag({ c: '#2F6B3A', frost: true, win: '#EAF4FF', bits: grains('#6FA845', 3, 30), band: '#F6F0E4' }, l)], [/frozen corn/i, (l) => bag({ c: '#3E5A9E', frost: true, win: '#EAF4FF', bits: grains('#F2CF4A', 5, 30), band: '#F2CF4A' }, l)],
    [/blueberr|mixed berries/i, (l) => bag({ c: '#4A3A8C', frost: true, win: '#EAF4FF', bits: grains('#3A2A6A', 6, 24), band: '#C9372C' }, l)],
    [/pie shells|tart shells/i, (l) => piecrust(l)], [/puff pastry/i, (l) => box({ c: '#3E5A9E', band: '#F2CF4A', top: 48 }, l)], [/pound cake/i, (l) => box({ c: '#C9A24A', band: '#7A3A2A', top: 46 }, l)],
  ];
  // loose things: lots / have / low counts
  function pr(l, unit, sc = 1, small = false, counts) { const [a, b, c] = counts || (small ? [5, 4, 1] : [5, 3, 1]); return pile({ lots: a, have: b, low: c, out: c }[l], unit, sc) + ground(); }
  function prc(l, unit, half) { return l === 'low' ? T(40, 59, 0.95, half()) + ground() : pr(l, unit); }
  // anything we haven't drawn (or added by hand) gets a good stand-in for its aisle that still shows its level
  const FALLBACK = {
    produce: (l) => pr(l, apple('#7DBB42')), meat: (l) => meatPack(steak(), l, 1), dairy: (l) => carton({ band: '#3E5A9E' }, l), grains: (l) => bag({ c: WHITE_PAPER, band: '#C9A24A', c2: WHITE_PAPER }, l),
    sauces: (l) => bottle({ shape: 'small', liq: '#8C2A20', cap: '#C9372C', label: '#F6F0E4', ink: '#C9372C' }, l), spices: (l) => jar({ spice: true, c: '#9A7A4A', lid: '#7A3A2A', bits: flecks('#6A4020', '#B98A5A', 9) }, l),
    baking: (l) => bag({ c: WHITE_PAPER, band: '#7A4A96', c2: WHITE_PAPER }, l), frozen: (l) => bag({ c: '#3E5A9E', frost: true, band: '#F6F0E4' }, l), canned: (l) => can({ label: '#3E5A9E', art: canArt('dot', '#C9A24A') }, l),
    other: (l) => box({ c: '#7A4A96', band: '#F6F0E4', top: 34 }, l),
  };
  // which shelf it lives on (display grouping only; the saved category is untouched)
  const GROUPS = [['produce', 'Produce'], ['meat', 'Meat & fish'], ['dairy', 'Dairy & eggs'], ['grains', 'Grains, pasta & bread'], ['canned', 'Canned & broth'], ['baking', 'Baking'], ['oils', 'Oils & vinegars'], ['sauces', 'Sauces'], ['spices', 'Spices & dried herbs'], ['frozen', 'Frozen'], ['other', 'Everything else']];
  function group(name, cat) {
    const n = String(name || '');
    if (/\b(oil|vinegar)\b/i.test(n)) return 'oils';
    if (/canned|tomato paste|evaporated|condensed|pumpkin puree|broth|tuna/i.test(n)) return 'canned';
    if (/shrimp|lobster|cod|haddock|salmon fillet/i.test(n)) return 'meat';
    if (/tortellini/i.test(n)) return 'grains';
    return ({ produce: 'produce', meat: 'meat', dairy: 'dairy', grains: 'grains', sauces: 'sauces', spices: 'spices', baking: 'baking', frozen: 'frozen', canned: 'canned' })[cat] || 'other';
  }
  function kindOf(name, cat) { for (let i = 0; i < RULES.length; i++) if (RULES[i][0].test(name)) return i; return -1 - Math.max(0, Object.keys(FALLBACK).indexOf(FALLBACK[group(name, cat)] ? group(name, cat) : cat in FALLBACK ? cat : 'other')); }
  function draw(name, cat, lv) {
    const i = kindOf(name, cat); const g = group(name, cat);
    const fn = i >= 0 ? RULES[i][1] : (FALLBACK[g] || FALLBACK[cat] || FALLBACK.other);
    G = lv === 'out';
    let s; try { s = fn(G ? 'have' : lv, name); } finally { G = false; }
    return s;
  }
  // built once per look, kept as <symbol>s in one hidden sprite and drawn with <use>
  const made = new Map(); let sprite = null;
  function symbolFor(name, cat, lv) {
    const key = kindKey(name, cat) + '|' + lv; let id = made.get(key);
    if (id) return id;
    if (!sprite) { const host = document.createElement('div'); host.innerHTML = DEFS.replace('</defs></svg>', '</defs><g id="pa-syms"></g></svg>'); sprite = host.firstChild; document.body.appendChild(sprite); }
    id = 'pa-' + made.size; made.set(key, id);
    const sym = document.createElementNS('http://www.w3.org/2000/svg', 'symbol'); sym.setAttribute('id', id); sym.setAttribute('viewBox', '0 0 80 72'); sym.innerHTML = draw(name, cat, lv); sprite.querySelector('defs').appendChild(sym);
    return id;
  }
  // items drawn the same way share a symbol (rules with name-dependent colours key on the name)
  function kindKey(name, cat) { const i = kindOf(name, cat); return i >= 0 && RULES[i][1].length > 1 ? 'r' + i + ':' + name.toLowerCase() : i >= 0 ? 'r' + i : 'f:' + group(name, cat) + ':' + cat; }
  function svg(name, cat, lv, cls = '') { const l = ['lots', 'have', 'low', 'out'].includes(lv) ? lv : 'have'; return `<svg class="pa ${cls}" viewBox="${cat === 'spices' ? '21 26 36 45' : '6 12 68 60'}" aria-hidden="true" focusable="false"><use href="#${symbolFor(name, cat, l)}"${cat === 'spices' ? ' width="80" height="72"' : ''}/></svg>`; }
  // 2.4: spice jars are tall and thin, so a spice shelf zooms in on the jar (symbol drawn at its own 80×72 size, cropped to the jar)
  window.PantryArt = { svg, group, GROUPS, draw, drawn: (name, cat) => kindOf(name, cat) >= 0, DEFS };
})();
