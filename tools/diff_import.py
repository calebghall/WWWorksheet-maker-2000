#!/usr/bin/env python3
"""Re-import diff: compare a freshly built framework file with the one in the repo, keyed on the CSP GUID.
usage: diff_import.py <fw> <new standards/<fw>.json> [<old file>]    (old defaults to standards/<fw>.json in this repo)
Prints, before anything is committed:
  added / removed standards, code changes (same GUID, new code), text, grade, cluster and component changes,
  and which of those touch a crosswalk row, so a person reviews the status of each affected row.
Exit status: 0 when nothing differs, 1 when something does (so a script can stop before a commit).
Typical use:  cp standards/ky.json /tmp/ky.old.json; python3 tools/build_framework.py ky <rows> standards;
              python3 tools/diff_import.py ky standards/ky.json /tmp/ky.old.json"""
import json, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'


def norm(t): return re.sub(r'\s+', ' ', t or '').strip()


def main(argv):
    if len(argv) not in (2, 3): sys.exit(__doc__)
    fw, new_p = argv[0], argv[1]
    old_p = argv[2] if len(argv) == 3 else root + f'standards/{fw}.json'
    old, new = (json.load(open(p, encoding='utf-8'))['rows'] for p in (old_p, new_p))
    try: xw = json.load(open(root + f'standards/{fw}.crosswalk.json', encoding='utf-8'))['rows']
    except FileNotFoundError: xw = {}
    by_old = {r['guid']: (c, r) for c, r in old.items()}
    by_new = {r['guid']: (c, r) for c, r in new.items()}
    added = [by_new[g] for g in by_new if g not in by_old]
    removed = [by_old[g] for g in by_old if g not in by_new]
    changes = []
    for g in by_new.keys() & by_old.keys():
        (oc, o), (nc, n) = by_old[g], by_new[g]
        what = []
        if oc != nc: what.append(f'code {oc} -> {nc}')
        if norm(o['text']) != norm(n['text']): what.append('text')
        if o['grade'] != n['grade']: what.append(f'grade {o["grade"]} -> {n["grade"]}')
        if norm(o['cluster']) != norm(n['cluster']): what.append('cluster')
        if [norm(x) for x in o['components']] != [norm(x) for x in n['components']]: what.append('components')
        if what: changes.append((oc, nc, what))
    print(f'{fw}: {len(old)} rows before, {len(new)} after; {len(added)} added, {len(removed)} removed, {len(changes)} changed')
    for c, r in sorted(added): print(f'  + {c}  {norm(r["text"])[:90]}')
    for c, r in sorted(removed):
        mark = f'  (crosswalk: {xw[c]["status"]})' if c in xw else ''
        print(f'  - {c}  {norm(r["text"])[:90]}{mark}')
    for oc, nc, what in sorted(changes):
        mark = f'  (crosswalk: {xw[oc]["status"]})' if oc in xw else ''
        print(f'  ~ {oc}: {", ".join(what)}{mark}')
    if added or removed or changes:
        print('Review every marked row: a changed text can change its status; run node tests/coverage.js after the crosswalk edit.')
    return 1 if added or removed or changes else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
