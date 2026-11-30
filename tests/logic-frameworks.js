/* Import validation for every framework under standards/: required fields, unique codes and GUIDs, grades K-5, text present,
   annotations that point at real rows with the row's GUID, and the shipped payload (standards/dist) free of markup.
   Crosswalk completeness is checked by logic-crosswalk.js. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), dir = path.join(root, 'standards'), bad = [];
const GRADES = ['K', '1', '2', '3', '4', '5'];
const REQUIRED = ['grade', 'domain', 'cluster', 'text', 'guid', 'asn'];
const META = ['title', 'valid', 'publicationStatus', 'sourceURL', 'license', 'framework', 'imported'];
const TAG = /<\/?[a-zA-Z][^>]*>/, ENTITY = /&(#\d+|[a-z]+);/i;

/* the payload files the page loads (and the single-file build embeds) */
execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), [path.join(root, 'tools', 'build_fw.py')], { stdio: 'ignore' });
const payloads = {};
for (const f of fs.readdirSync(path.join(dir, 'dist')).filter(f => f.endsWith('.js'))) {
  const m = fs.readFileSync(path.join(dir, 'dist', f), 'utf8').match(/^stdRegister\('(\w+)',(.*)\);\s*$/s);
  if (!m) { bad.push(f + ' is not a stdRegister call'); continue; }
  payloads[m[1]] = JSON.parse(m[2]);
}

let rows = 0, fws = 0;
for (const file of fs.readdirSync(dir).filter(f => /^[a-z]+\.json$/.test(f))) {
  const fw = file.replace('.json', ''); fws++;
  const d = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  if (d.meta?.framework !== fw) bad.push(`${fw}: meta.framework is ${d.meta?.framework}`);
  for (const k of META) if (d.meta?.[k] === undefined || d.meta[k] === '' || d.meta[k] === null) bad.push(`${fw}: meta.${k} missing`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.meta?.imported || '')) bad.push(`${fw}: meta.imported is not a date`);
  if (!d.meta?.license?.rightsHolder) bad.push(`${fw}: meta.license.rightsHolder missing`);
  const guids = new Map(), codes = Object.keys(d.rows);
  if (!codes.length) bad.push(`${fw}: no rows`);
  for (const code of codes) {
    rows++;
    const r = d.rows[code];
    for (const k of REQUIRED) if (typeof r[k] !== 'string' || !r[k].trim()) bad.push(`${fw} ${code}: ${k} missing or empty`);
    if (!GRADES.includes(r.grade)) bad.push(`${fw} ${code}: grade ${r.grade} is outside K-5`);
    if (r.practice) bad.push(`${fw} ${code}: practice rows do not belong in the framework file`);
    if (!Array.isArray(r.components) || r.components.some(c => typeof c !== 'string' || !c.trim())) bad.push(`${fw} ${code}: components`);
    if (code !== code.trim() || /\s/.test(code)) bad.push(`${fw} ${code}: code has whitespace`);
    if (r.guid) { if (guids.has(r.guid)) bad.push(`${fw}: GUID of ${code} repeats ${guids.get(r.guid)}`); guids.set(r.guid, code); }
  }
  /* annotations: keyed by code, carrying the row's GUID */
  const ann = JSON.parse(fs.readFileSync(path.join(dir, fw + '.annotations.json'), 'utf8'));
  for (const [code, a] of Object.entries(ann)) {
    if (!d.rows[code]) bad.push(`${fw}: annotation for unknown code ${code}`);
    else if (a.guid && a.guid !== d.rows[code].guid) bad.push(`${fw} ${code}: annotation GUID differs from the row`);
  }
  /* shipped payload: one list row per standard, same grade, flat text */
  const P = payloads[fw];
  if (!P) { bad.push(`${fw}: no payload built`); continue; }
  if (P.list.length !== codes.length) bad.push(`${fw}: payload has ${P.list.length} rows, file has ${codes.length}`);
  for (const [code, focus, cluster, grade, full] of P.list) {
    if (!d.rows[code]) { bad.push(`${fw}: payload row ${code} is not in the file`); continue; }
    if (grade !== d.rows[code].grade) bad.push(`${fw} ${code}: payload grade`);
    for (const [name, v] of [['focus', focus], ['cluster', cluster], ['full text', full]]) {
      if (!v || !v.trim()) bad.push(`${fw} ${code}: payload ${name} empty`);
      else if (TAG.test(v) || ENTITY.test(v)) bad.push(`${fw} ${code}: payload ${name} holds markup: ${v.slice(0, 50)}`);
    }
  }
}
console.log('framework files', fws, 'rows', rows, 'issues', bad.length ? bad : []);
process.exit(bad.length ? 1 : 0);
