#!/usr/bin/env python3
"""Fetch Common Standards Project data into raw-csp/ (gitignored) for tools/import_standards.py.

usage:
  fetch_csp.py jurisdictions                    -> raw-csp/_jurisdictions.json  (every jurisdiction: id, title, type)
  fetch_csp.py jurisdiction <id>                -> raw-csp/_<name>.json         (its standard sets)
  fetch_csp.py list <raw-csp/_<name>.json>      print the Mathematics sets for grades K-5: set id, grade, document, year, status
  fetch_csp.py sets <set-id> [<set-id> ...]     -> raw-csp/<set-id>.json        (one file per grade; the importer reads the
                                                   grade from the `grade-<k|n>.json` ending of the file name)
  options: --out DIR (default raw-csp next to this tool's repo)

The API key is read from the environment variable CSP_API_KEY and is never written to disk or printed. Keep it on the
maintainer's machine; do not commit it or put it in CI. Standard-set ids are listed by `list`.
Next steps for a new state: fetch, then
  python3 tools/import_standards.py <fw> <rows.json> raw-csp/<set>_grade-*.json
  python3 tools/build_framework.py <fw> <rows.json> standards
  python3 tools/diff_import.py <fw> standards/<fw>.json <previous copy of standards/<fw>.json>
Written from the public API description (https://api.commonstandardsproject.com/api/v1, header `Api-Key`); not run against the
live service in the session that created it, so check the first call's output.

Attribution: CSP data is licensed CC BY 3.0 US (D2L Corporation); see tools/import_standards.py."""
import json, os, re, sys, time, urllib.error, urllib.request

BASE = 'https://api.commonstandardsproject.com/api/v1'
GRADES = {'KG': 'k', 'K': 'k', '01': '1', '02': '2', '03': '3', '04': '4', '05': '5'}


def get(path):
    key = os.environ.get('CSP_API_KEY')
    if not key: sys.exit('CSP_API_KEY is not set')
    req = urllib.request.Request(BASE + path, headers={'Api-Key': key, 'Accept': 'application/json'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 2: time.sleep(2 * (attempt + 1)); continue
            sys.exit(f'GET {path}: HTTP {e.code}')
        except urllib.error.URLError as e:
            sys.exit(f'GET {path}: {e.reason}')


def save(out, name, data):
    os.makedirs(out, exist_ok=True)
    p = os.path.join(out, name)
    with open(p, 'w', encoding='utf-8', newline='\n') as f: json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print('wrote', p)


def grade_of(s):
    lv = (s.get('educationLevels') or [''])[0]
    return GRADES.get(lv.upper())


def list_sets(path):
    d = json.load(open(path, encoding='utf-8'))['data']
    rows = []
    for s in d.get('standardSets', []):
        if 'math' not in (s.get('subject') or '').lower(): continue
        g = grade_of(s)
        if not g: continue
        doc = s.get('document') or {}
        rows.append((doc.get('title', ''), doc.get('valid', ''), doc.get('publicationStatus', ''), s.get('subject', ''), g, s['id']))
    for r in sorted(rows): print(' | '.join(str(x) for x in r))
    print(len(rows), 'Mathematics sets, grades K-5')


def main(argv):
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'raw-csp')
    if '--out' in argv:
        i = argv.index('--out'); out = argv[i + 1]; del argv[i:i + 2]
    if not argv: sys.exit(__doc__)
    cmd, *args = argv
    if cmd == 'jurisdictions': save(out, '_jurisdictions.json', get('/jurisdictions'))
    elif cmd == 'jurisdiction' and len(args) == 1:
        d = get('/jurisdictions/' + args[0])
        title = re.sub(r'[^a-z0-9]+', '-', d['data']['title'].lower()).strip('-')
        save(out, f'_{title}.json', d)
    elif cmd == 'list' and len(args) == 1: list_sets(args[0])
    elif cmd == 'sets' and args:
        for sid in args:
            if not re.match(r'^[A-Za-z0-9_-]+$', sid): sys.exit('bad set id ' + sid)
            save(out, sid + '.json', get('/standard_sets/' + sid))
    else: sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
