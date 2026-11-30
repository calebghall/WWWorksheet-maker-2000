/* ---------- Shapes, Measures and Data: solids and their attributes ----------
   solidattr   1.6E, 2.8B, 3.6A: flat faces and curved surfaces of a solid, pick the solid that fits a rule, name a solid from clues
   solidstack  2.8D: solids stacked into one figure; count kinds, name them top to bottom
   sqrect      K.6A: a square is a rectangle (circle every rectangle, is it a rectangle?)
   Attributes in V_SOLID are the ones the standards use: flat faces, curved surface, and whether it rolls. */

const V_SOLID = {
  cube: { n: 'cube', faces: 6, curved: false, roll: false }, rprism: { n: 'rectangular prism', faces: 6, curved: false, roll: false },
  tprism: { n: 'triangular prism', faces: 5, curved: false, roll: false }, cylinder: { n: 'cylinder', faces: 2, curved: true, roll: true },
  cone: { n: 'cone', faces: 1, curved: true, roll: false }, sphere: { n: 'sphere', faces: 0, curved: true, roll: true }
};
const V_SOLID_KEYS = Object.keys(V_SOLID);
const V_CLUE = {
  cube: ['It has 6 flat faces. All of the faces are squares.', 'I have 6 flat faces. Every face is a square.'],
  rprism: ['It has 6 flat faces. All of the faces are rectangles, but not all are squares.', 'I have 6 flat faces. Every face is a rectangle, but they are not all squares.'],
  tprism: ['It has 5 flat faces. Two are triangles and three are rectangles.', 'I have 5 flat faces. Two faces are triangles. The other three are rectangles.'],
  cylinder: ['It has 2 flat faces that are circles and 1 curved surface.', 'I have 2 flat faces. They are circles. I also have 1 curved surface.'],
  cone: ['It has 1 flat face that is a circle and 1 curved surface. It has a point.', 'I have 1 flat face. It is a circle. I have 1 curved surface and a point.'],
  sphere: ['It has no flat faces. It has 1 curved surface.', 'I have no flat faces. I have only a curved surface.']
};
const V_SOL_RULES = [
  { t: 'has a curved surface and 2 flat faces', f: k => V_SOLID[k].curved && V_SOLID[k].faces === 2 }, { t: 'has no flat faces', f: k => V_SOLID[k].faces === 0 },
  { t: 'has 5 flat faces', f: k => V_SOLID[k].faces === 5 }, { t: 'has 1 flat face and a curved surface', f: k => V_SOLID[k].curved && V_SOLID[k].faces === 1 },
  { t: 'has faces that are all squares', f: k => k === 'cube' }, { t: 'has only flat faces and 2 of them are triangles', f: k => k === 'tprism' }
];

/* A solid drawn with the existing four, plus a rectangular prism and a triangular prism. */
function vsolid2(k, cx, cy, s) {
  const st = `stroke="${VINK}" stroke-width="2" stroke-linejoin="round"`;
  if (k === 'rprism') { const w = s * .9, h = s * .46, d = s * .26, x = cx - w / 2 - d / 2, y = cy - h / 2 + d / 2;
    return `<polygon points="${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}" fill="${VFILL[1]}" ${st}/><polygon points="${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}" fill="var(--c1d)" ${st}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${VFILL[1]}" ${st}/>`; }
  if (k === 'tprism') { const w = s * .6, h = s * .55, dx = s * .34, dy = -s * .2, x = cx - w / 2 - dx / 2, y = cy - h / 2 - dy / 2 - h * 0;
    return `<polygon points="${x + w / 2},${y} ${x + w / 2 + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}" fill="var(--c3)" ${st}/><polygon points="${x},${y + h} ${x + w / 2},${y} ${x + w},${y + h}" fill="${VFILL[2]}" ${st}/>`; }
  return vsolid(k, cx, cy, s);
}

function visSolidattr(rng, L) {
  if (L === 3) {
    const k = pick(rng, V_SOLID_KEYS), opts = shuffle(rng, shuffle(rng, V_SOLID_KEYS.filter(v => v !== k)).slice(0, 2).concat(k)).map(v => V_SOLID[v].n), ci = ri(rng, 0, 1), clue = V_CLUE[k][ci];
    return vp('solidattr', 'Which solid am I?', { variant: 'name', k, clue, opts, ans: V_SOLID[k].n, sig: `sa3${k}${ci}` }, 3.1, 0.25 + vwrapH(clue, 3.0) + 0.7, 0);
  }
  if (L === 2) {
    const rule = pick(rng, V_SOL_RULES), yes = V_SOLID_KEYS.filter(rule.f), no = V_SOLID_KEYS.filter(k => !rule.f(k)), t = pick(rng, yes);
    const list = shuffle(rng, shuffle(rng, no).slice(0, 2).concat(t));
    const txt = `It ${rule.t}.`;
    return vp('solidattr', 'Circle the solid that fits this rule.', { variant: 'pick', list, rule: rule.t, txt, ans: String(list.indexOf(t)), sig: `sa2${list}${rule.t}` }, 2.9, 1.15 + vwrapH(txt, 2.9), 0);
  }
  const k = pick(rng, V_SOLID_KEYS), v = pick(rng, ['faces', 'curved', 'roll']);
  const ans = v === 'faces' ? String(V_SOLID[k].faces) : (v === 'curved' ? V_SOLID[k].curved : V_SOLID[k].roll) ? 'yes' : 'no';
  const q = v === 'faces' ? 'How many flat faces does it have?' : v === 'curved' ? 'Does it have a curved surface?' : 'Can it roll?';
  if (v === 'roll' && k === 'cone') return visSolidattr(rng, L);
  return vp('solidattr', q, { variant: v, k, ans, sig: `sa1${k}${v}` }, 2.8, 1.15, 0);
}
function visSolidattrHtml(p, key, x) {
  if (p.variant === 'name') return `<div style="white-space:normal;width:3.0in">${esc(p.clue)}</div><div style="white-space:normal">${vopts(p.opts, p.ans, key)}</div>`;
  if (p.variant === 'pick') {
    let o = p.list.map((k, i) => vsolid2(k, 50 + 92 * i, 45, 66) + vtxt(50 + 92 * i, 102, V_LET[i], { b: 1, s: 12 })).join('');
    if (key) o += vring(50 + 92 * +p.ans - 40, 4, 80, 80);
    return vwrap(p.txt, 2.9) + vsvg(2.9, 1.1, o, 'Three solids');
  }
  const pic = vsvg(0.95, 0.9, vsolid2(p.k, 48, 45, 66), 'A solid');
  return `<div style="display:flex;align-items:center;gap:.5em">${pic}<div style="white-space:normal">${p.variant === 'faces' ? x(p.ans, 1.6) : vopts(['yes', 'no'], p.ans, key)}</div></div>`;
}

function visSolidstack(rng, L) {
  const n = L + 1, base = ['cube', 'rprism', 'cylinder'], list = [];
  for (let i = 0; i < n - 1; i++) list.push(pick(rng, base));
  list.push(pick(rng, V_SOLID_KEYS));
  const top = list.slice().reverse(), kinds = [...new Set(top)];
  let variant = L === 1 ? pick(rng, ['top', 'count']) : L === 2 ? pick(rng, ['count', 'names']) : pick(rng, ['names', 'curved']);
  let q, ans, extra = {};
  if (variant === 'top') { q = 'Which solid is on top?'; ans = V_SOLID[top[0]].n; extra.opts = shuffle(rng, shuffle(rng, V_SOLID_KEYS.filter(v => v !== top[0])).slice(0, 2).concat(top[0])).map(v => V_SOLID[v].n); }
  else if (variant === 'count') { const k = pick(rng, kinds); q = `How many ${V_SOLID[k].n}s are in the stack?`; ans = String(top.filter(v => v === k).length); extra.kind = k; }
  else if (variant === 'curved') { q = 'How many solids have a curved surface?'; ans = String(top.filter(v => V_SOLID[v].curved).length); }
  else { q = 'Name the solids from top to bottom.'; ans = top.map(v => V_SOLID[v].n).join(', '); }
  return vp('solidstack', 'Look at the stack of solids.', Object.assign({ variant, list, top, q, ans, sig: `ss${L}${list}${variant}${extra.kind || ''}` }, extra), 3.1, Math.max((n * 52 + 24) / 100, 0.6 + 0.35 * (variant === 'names' ? n : 1)) + 0.1, 0);
}
function visSolidstackHtml(p, key, x) {
  const n = p.list.length, h = n * 52 + 24;
  let o = ''; p.list.forEach((k, i) => { o += vsolid2(k, 50, h - 30 - i * 52, 56); });
  const svg = vsvg(1.0, h / 100, o, 'Solids stacked in a tower');
  let right = `<div style="white-space:normal">${esc(p.q)}</div>`;
  if (p.variant === 'top') right += `<div style="white-space:normal">${vopts(p.opts, p.ans, key)}</div>`;
  else if (p.variant === 'names') right += p.top.map((k, i) => `<div style="white-space:nowrap">${i + 1}. ${x(V_SOLID[k].n, 5.6)}</div>`).join('');
  else right += `<div>${x(p.ans, 2)}</div>`;
  return `<div style="display:flex;gap:.3in;align-items:flex-start">${svg}<div style="width:2.0in">${right}</div></div>`;
}

const V_RECTS = ['square', 'rectangle'], V_NOTRECT = ['triangle', 'circle', 'rhombus', 'trapezoid', 'hexagon', 'pentagon'];
function visSqrect(rng, L) {
  if (L === 1 || rng() < 0.5) {
    const items = shuffle(rng, ['square', pick(rng, V_RECTS), 'rectangle'].slice(0, 1).concat(shuffle(rng, V_NOTRECT).slice(0, 2), [pick(rng, ['rectangle', 'square'])]));
    if (!items.includes('square') || !items.includes('rectangle')) { items[0] = 'square'; items[1] = 'rectangle'; }
    const rots = items.map(() => L === 1 ? 0 : ri(rng, 0, 80)), ans = items.map((k, i) => V_RECTS.includes(k) ? i : -1).filter(i => i >= 0).join(' ');
    return vp('sqrect', 'Circle every rectangle.', { variant: 'ring', items, rots, ans, sig: `sr1${items}${rots}` }, 3.1, 0.95, 0);
  }
  const k = pick(rng, ['square', 'square', 'rectangle', 'rhombus', 'trapezoid', 'triangle']), rot = ri(rng, 0, 80);
  return vp('sqrect', 'Is this shape a rectangle?', { variant: 'yn', shape: k, rot, ans: V_RECTS.includes(k) ? 'yes' : 'no', sig: `sr2${k}${rot}` }, 2.8, 1.0, 0);
}
function visSqrectHtml(p, key, x) {
  if (p.variant === 'ring') {
    let o = p.items.map((k, i) => vshape(k, 40 + 76 * i, 42, k === 'rectangle' ? 60 : 50, V_SHFILL(k), p.rots[i])).join('');
    if (key) p.ans.split(' ').filter(Boolean).forEach(i => { o += vring(40 + 76 * +i - 36, 4, 72, 76); });
    return vsvg(3.1, 0.95, o, 'Four shapes');
  }
  return `<div style="display:flex;align-items:center;gap:.5em">${vsvg(0.95, 0.9, vshape(p.shape, 48, 45, p.shape === 'rectangle' ? 66 : 56, V_SHFILL(p.shape), p.rot), 'A shape')}<div style="white-space:normal">${vopts(['yes', 'no'], p.ans, key)}</div></div>`;
}

defTypes("vis", "Shapes and solids", [
  { id: "solidattr", label: "Solids and their attributes", blurb: "Flat faces and curved surfaces, pick the solid that fits a rule, and name a solid from clues.", on: false, gen: visSolidattr, html: visSolidattrHtml },
  { id: "solidstack", label: "Solids stacked together", blurb: "Solids in a tower: name the one on top, count a kind, name them top to bottom.", on: false, gen: visSolidstack, html: visSolidstackHtml },
  { id: "sqrect", label: "Squares are rectangles", blurb: "Circle every rectangle in a group, or tell whether a shape is a rectangle.", on: false, gen: visSqrect, html: visSqrectHtml }
]);
