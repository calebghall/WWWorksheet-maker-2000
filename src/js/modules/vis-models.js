/* ---------- Shapes, Measures and Data: models for fractions and decimals ----------
   eighths   2.3A, 2.3D: name, shade and count eighths; which shares are larger when the whole is cut into more parts
   decmodel  4.2E: tenths strips, hundredths grids and money (dollars, dimes, pennies) written as decimals
   decops    5.3D, 5.3F: decimal products and quotients with strips, groups and a 10 by 10 area model
   fshare    3.3E: equal sharing of one object or a set; the answer is a fraction
   All use the existing partition drawing (vpart) or small SVG grids. Answers are recomputed in tests/logic-models.js. */

const VM_NAME = { 2: 'halves', 4: 'fourths', 8: 'eighths' };
const vmPad2 = n => (n < 10 ? '0' : '') + n;

function visEighths(rng, L) {
  const shape = pick(rng, ['circle', 'rectangle']), ang = shape === 'circle' ? ri(rng, 0, 60) : ri(rng, 0, 9), as = shape === 'circle' ? ang : ang % 2;
  const kind = pick(rng, L === 1 ? ['name', 'whole', 'shade'] : ['name', 'whole', 'shade', 'more', 'more']);
  if (kind === 'more') {
    let pair = pick(rng, [[2, 4], [2, 8], [4, 8]]); if (rng() < 0.5) pair = [pair[1], pair[0]];
    const larger = rng() < 0.5, ai = pair[0] < pair[1] ? 0 : 1, ans = larger ? 'AB'[ai] : 'AB'[1 - ai];
    return vp('eighths', larger ? 'Which shares are larger, A or B?' : 'Which shares are smaller, A or B?', { kind, shape: 'circle', pair, larger, ang: 0, opts: ['A', 'B'], ans, sig: `em${pair}${larger}` }, 2.8, 1.65, 0);
  }
  if (kind === 'shade') { const k = L === 1 ? 1 : ri(rng, 1, 7); return vp('eighths', `Shade ${k} ${k === 1 ? 'eighth' : 'eighths'}.`, { kind, shape, n: 8, k, ang, ans: String(k), sig: `es${shape}${k}${as}` }, 1.4, 0.95, 0); }
  const n = pick(rng, L === 1 ? [4, 8] : [2, 4, 8]);
  if (kind === 'whole') return vp('eighths', 'How many shares make the whole?', { kind, shape, n, ang, ans: String(n), sig: `ew${shape}${n}${as}` }, 2.6, 1.3, 0);
  return vp('eighths', 'Name the equal shares.', { kind, shape, n, ang, opts: ['halves', 'fourths', 'eighths'], ans: VM_NAME[n], sig: `en${shape}${n}${as}` }, 2.9, 0.95, 0);
}
function visEighthsHtml(p, key, x) {
  if (p.kind === 'more') {
    const o = `<g>${vpart('circle', p.pair[0], true, 0, [], false)}</g><g transform="translate(140,0)">${vpart('circle', p.pair[1], true, 0, [], false)}</g>` + vtxt(60, 104, 'A', { b: 1, s: 13 }) + vtxt(200, 104, 'B', { b: 1, s: 13 });
    return vsvg(2.8, 1.12, o, 'Two equal wholes cut into different numbers of shares') + `<div>${vopts(p.opts, p.ans, key)}</div>`;
  }
  if (p.kind === 'shade') return vsvg(1.25, 0.95, vpart(p.shape, 8, true, p.ang, key ? Array.from({ length: p.k }, (_, i) => i) : [], key), 'A shape in eighths');
  const g = vsvg(1.25, 0.95, vpart(p.shape, p.n, true, p.ang, [], false), 'A shape in equal shares');
  if (p.kind === 'whole') return g + `<div>The whole is ${x(p.n, 1.6)} ${VM_NAME[p.n]}.</div>`;
  return `<div style="display:flex;align-items:center;gap:.5em">${g}<div style="white-space:normal">${vopts(p.opts, p.ans, key)}</div></div>`;
}

/* a 10 by 10 grid with N cells filled column by column; cell size c */
function vmGrid(n, c, ox, oy, fillCol, shadeKey) {
  let o = '';
  for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10, on = i < n;
    o += `<rect x="${ox + col * c}" y="${oy + row * c}" width="${c}" height="${c}" fill="${on ? fillCol : '#fff'}" ${on && shadeKey ? 'fill-opacity=".45" ' : ''}stroke="${VINK}" stroke-width="1"/>`; }
  return o + vrect(ox, oy, c * 10, c * 10, 'none', { c: VINK, w: 2 });
}

function visDecmodel(rng, L) {
  if (L === 1) {
    const t = ri(rng, 1, 9), shade = rng() < 0.35;
    return vp('decmodel', shade ? `Shade 0.${t} of the strip.` : 'Write the decimal that is shaded.', { kind: shade ? 'shadet' : 'tenths', t, ans: `0.${t}`, sig: `dt${t}${shade}` }, 3.0, 0.9, 0);
  }
  if (L === 2) {
    const N = pick(rng, [ri(rng, 1, 9), ri(rng, 11, 99)].filter(v => v % 10)), shade = rng() < 0.3;
    return vp('decmodel', shade ? `Shade 0.${vmPad2(N)} of the grid.` : 'Write the decimal that is shaded.', { kind: shade ? 'shadeg' : 'grid', N, ans: `0.${vmPad2(N)}`, sig: `dg${N}${shade}` }, 2.9, 1.45, 0);
  }
  if (rng() < 0.5) { const N = pick(rng, [ri(rng, 5, 9), ri(rng, 11, 95)].filter(v => v % 10)); return vp('decmodel', 'Write the decimal that is shaded.', { kind: 'grid2', N, ans: `1.${vmPad2(N)}`, sig: `d2${N}` }, 2.9, 1.4, 0); }
  const d = ri(rng, 0, 2), di = ri(rng, 1, 8), pe = ri(rng, 1, 8);
  return vp('decmodel', 'Write the money amount as a decimal.', { kind: 'money', d, di, pe, ans: `${d}.${di}${pe}`, sig: `dm${d}${di}${pe}` }, 3.0, 1.55, 0);
}
function visDecmodelHtml(p, key, x) {
  if (p.kind === 'tenths' || p.kind === 'shadet') {
    const on = p.kind === 'tenths' ? p.t : (key ? p.t : 0); let o = '';
    for (let i = 0; i < 10; i++) o += `<rect x="${12 + i * 26}" y="10" width="26" height="30" fill="${i < on ? (p.kind === 'shadet' ? VKEY : VFILL[1]) : '#fff'}" ${p.kind === 'shadet' && i < on ? 'fill-opacity=".45" ' : ''}stroke="${VINK}" stroke-width="1.5"/>`;
    return vsvg(2.9, 0.5, o, 'A strip of ten equal parts') + (p.kind === 'tenths' ? `<div>Decimal ${x(p.ans, 2.4)}</div>` : '');
  }
  if (p.kind === 'grid' || p.kind === 'shadeg') {
    const on = p.kind === 'grid' ? p.N : (key ? p.N : 0), g = vsvg(1.2, 1.2, vmGrid(on, 11, 5, 5, p.kind === 'grid' ? VFILL[1] : VKEY, p.kind === 'shadeg'), 'A grid of one hundred squares');
    return p.kind === 'grid' ? `<div style="display:flex;align-items:center;gap:.4in">${g}<div>Decimal ${x(p.ans, 2.4)}</div></div>` : g;
  }
  if (p.kind === 'grid2') {
    const o = vmGrid(100, 9, 4, 4, VFILL[1], false) + vmGrid(p.N, 9, 108, 4, VFILL[1], false);
    return vsvg(2.1, 1.0, o, 'One full grid and part of a second grid') + `<div>Decimal ${x(p.ans, 2.4)}</div>`;
  }
  let o = '';
  for (let i = 0; i < p.d; i++) o += vrect(14 + i * 52, 6, 44, 24, VFILL[2], { c: VINK, w: 1.5 }) + vtxt(36 + i * 52, 23, '$1', { b: 1, s: 12 });
  let cs = ''; /* coins are drawn at half of their size on the coin sheets so eight fit across a cell */
  for (let i = 0; i < p.di; i++) cs += vcoin('dime', 36 + i * 72, 108);
  for (let i = 0; i < p.pe; i++) cs += vcoin('penny', 36 + i * 72, 180);
  o += `<g transform="scale(.5)">${cs}</g>`;
  return vsvg(2.9, 1.1, o, 'Dollars (plain labeled rectangles), dimes and pennies') + `<div>Amount $${x(p.ans, 2.4)}</div>`;
}

function visDecops(rng, L) {
  if (L === 1) {
    if (rng() < 0.5) { const k = ri(rng, 2, 4), t = ri(rng, 2, 4), ans = (k * t / 10).toFixed(1);
      return vp('decops', 'Use the model to multiply.', { kind: 'bars', k, t, ans, sig: `ob${k}${t}` }, 3.0, 0.3 + (k * 24 + 6) / 100 + 0.2, 0); }
    const g = ri(rng, 2, 4), q = ri(rng, 2, 6), per = Math.max(1, Math.floor(270 / (g * 22 + 10))), rows = Math.ceil(q / per);
    return vp('decops', 'Use the model to divide.', { kind: 'group', g, q, per, ans: String(q), dividend: (g * q / 10).toFixed(1), sig: `og${g}${q}` }, 3.0, 0.3 + (rows * 28 + 4) / 100 + 0.2, 0);
  }
  const r = ri(rng, 2, 9), c = ri(rng, 2, 9), ans = (r * c / 100).toFixed(2);
  if (L === 2) return vp('decops', 'Use the area model to multiply.', { kind: 'area', r, c, ans, sig: `oa${r}${c}` }, 2.9, 1.65, 0);
  return vp('decops', 'Shade the model, then multiply.', { kind: 'make', r, c, ans, sig: `om${r}${c}` }, 2.9, 1.65, 0);
}
function visDecopsHtml(p, key, x) {
  if (p.kind === 'bars') {
    let o = ''; for (let s = 0; s < p.k; s++) for (let i = 0; i < 10; i++) o += `<rect x="${10 + i * 26}" y="${4 + s * 24}" width="26" height="20" fill="${i < p.t ? VFILL[1] : '#fff'}" stroke="${VINK}" stroke-width="1.2"/>`;
    return `<div style="white-space:nowrap">${p.k} × 0.${p.t} = ${x(p.ans, 2.0)}</div>` + vsvg(2.9, (p.k * 24 + 6) / 100, o, 'Strips of ten parts with some shaded');
  }
  if (p.kind === 'group') {
    let o = ''; for (let gi = 0; gi < p.q; gi++) { const rw = Math.floor(gi / p.per), cl = gi % p.per, gx = 8 + cl * (p.g * 22 + 10), gy = 2 + rw * 28;
      for (let i = 0; i < p.g; i++) o += `<rect x="${gx + i * 22}" y="${gy + 3}" width="22" height="18" fill="${VFILL[1]}" stroke="${VINK}" stroke-width="1.2"/>`;
      o += vrect(gx - 3, gy, p.g * 22 + 6, 24, 'none', { c: VINK, w: 2, r: 5 }); }
    return `<div style="white-space:nowrap">${p.dividend} ÷ 0.${p.g} = ${x(p.ans, 1.6)}</div>` + vsvg(2.9, (Math.ceil(p.q / p.per) * 28 + 4) / 100, o, 'Groups of tenths, each in a box') + `<div style="font-size:.8em">Each small square is 0.1.</div>`;
  }
  const c = 11, ox = 40, oy = 22; let o = '';
  const area = p.kind === 'area' || key;
  for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10, on = area && row < p.r && col < p.c;
    o += `<rect x="${ox + col * c}" y="${oy + row * c}" width="${c}" height="${c}" fill="${on ? (p.kind === 'area' ? VFILL[1] : VKEY) : '#fff'}" ${on && p.kind === 'make' ? 'fill-opacity=".45" ' : ''}stroke="${VINK}" stroke-width="1"/>`; }
  o += vrect(ox, oy, 110, 110, 'none', { c: VINK, w: 2 });
  if (p.kind === 'area') o += vtxt(ox + p.c * c / 2, 14, `0.${p.c}`, { b: 1, s: 12 }) + vtxt(ox - 18, oy + p.r * c / 2 + 4, `0.${p.r}`, { b: 1, s: 12 });
  const g = vsvg(1.65, 1.45, o, 'A ten by ten grid');
  return `<div style="display:flex;align-items:center;gap:.25in">${g}<div style="white-space:nowrap">0.${p.r} × 0.${p.c}<br>= ${x(p.ans, 2.0)}</div></div>`;
}

function visFshare(rng, L) {
  const set = L === 3 || (L === 2 && rng() < 0.5), shape = pick(rng, ['circle', 'rectangle']), ang = shape === 'circle' ? ri(rng, 0, 60) : ri(rng, 0, 9), as = shape === 'circle' ? ang : ang % 2;
  const thing = pick(rng, ['pizza', 'pie', 'sandwich', 'banner']);
  if (!set) { const n = pick(rng, L === 1 ? [2, 3, 4] : [2, 3, 4, 6, 8]), txt = `${n} friends share 1 ${thing} equally. Draw lines to show the shares.`;
    return vp('fshare', 'Share the whole equally.', { kind: 'one', n, thing, shape, ang, txt, ans: `1/${n}`, sig: `fo${n}${shape}${thing}` }, 3.1, 0.3 + vwrapH(txt, 3.0) + 1.0 + 0.45, 0); }
  const n = pick(rng, L === 2 ? [2, 3, 4] : [3, 4, 6, 8]), k = ri(rng, 2, Math.min(5, Math.floor(24 / n))), m = n * k, txt = `${n} friends share ${m} counters equally.`;
  return vp('fshare', 'Share the set equally.', { kind: 'set', n, k, m, txt, ans: `${k} 1/${n}`, sig: `fs${n}${k}` }, 3.1, 0.3 + vwrapH(txt, 3.0) + Math.ceil(m / 10) * 0.3 + 0.1 + 0.7, 0);
}
function visFshareHtml(p, key, x) {
  if (p.kind === 'one') {
    const sh = key ? vpart(p.shape, p.n, true, p.ang, [0], true) : p.shape === 'circle' ? `<circle cx="60" cy="50" r="40" fill="#fff" stroke="${VINK}" stroke-width="2"/>` : vrect(8, 8, 110, 74, '#fff', { c: VINK, w: 2 });
    return vwrap(p.txt, 3.0) + vsvg(1.25, 0.95, sh, 'A whole to share') + `<div>Each friend gets ${ansTpl({ w: 0, n: 1, d: p.n }, key)} of the ${esc(p.thing)}.</div>`;
  }
  let o = ''; for (let i = 0; i < p.m; i++) o += `<circle cx="${16 + (i % 10) * 28}" cy="${14 + Math.floor(i / 10) * 28}" r="10" fill="${VFILL[1]}" stroke="${VINK}" stroke-width="1.5"/>`;
  return vwrap(p.txt, 3.0) + vsvg(2.9, (Math.ceil(p.m / 10) * 28 + 2) / 100, o, 'A set of counters') + `<div style="white-space:nowrap">Each gets ${x(p.k, 1.2)} counters, or ${ansTpl({ w: 0, n: 1, d: p.n }, key)} of the set.</div>`;
}

defTypes("vis", "Visual models and number lines", [
  { id: "eighths", label: "Halves, fourths and eighths", blurb: "Name, shade and count eighths, and compare the size of shares.", on: false, gen: visEighths, html: visEighthsHtml },
  { id: "fshare", label: "Equal sharing", blurb: "Share one object or a set among friends and name each share as a fraction.", on: false, gen: visFshare, html: visFshareHtml }
]);
defTypes("vis", "Decimals and models", [
  { id: "decmodel", label: "Decimals from models", blurb: "Tenths strips, hundredths grids and money written as decimals.", on: false, gen: visDecmodel, html: visDecmodelHtml },
  { id: "decops", label: "Decimal operations with models", blurb: "Multiply and divide decimals with strips, groups and an area model.", on: false, gen: visDecops, html: visDecopsHtml }
]);
