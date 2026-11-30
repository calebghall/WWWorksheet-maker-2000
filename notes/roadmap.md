# Roadmap

Handoff note. Status numbers are generated: `notes/standards-coverage.md` is the source of truth (run `node tests/coverage.js`). Last updated 2026-11-25.

## Where things stand

- Three frameworks are loaded, each with a crosswalk to the canonical presets in `src/js/core/standards.js`:

  | Framework | Standards | Supported | Partial | Gap |
  |---|---|---|---|---|
  | Tennessee (`tn`) | 153 | 153 | 0 | 0 |
  | Kentucky (`ky`) | 149 | 138 | 11 | 0 |
  | Texas (`tx`, TEKS Mathematics, K-5, imported from CSP) | 242 | 208 | 34 | 0 |

- Texas work done: all gap rows closed. Added a Texas personal financial literacy module (`ns-finance.js`, 25 types in the Time and Money module, including written formats: sorting, a budget table, sentence completion), larger number ranges (`ns-range.js`), frequency tables and stem-and-leaf plots (`vis-tables.js`), the generate-instead-of-read types (`ns-generate.js`, `vis-generate.js`), solids (`vis-solids.js`), and fraction and decimal models (`vis-models.js`). Every new type is off by default.
- Legal pages are in: `PRIVACY.md`, `ACKNOWLEDGEMENTS.md`, and in-page dialogs (`src/html/legal.html`, footer links in `src/html/tail.html`, handlers in `src/js/core/ui.js`).
- Phases 0 to 6 step 1 of the earlier plan are done (see History).

## Remaining work

### 1. Texas Partial rows (34)

Each cluster below is one small patch: new type or new level, presets, crosswalk rows to Supported, test, clip check.

| Cluster | Rows | Need |
|---|---|---|
| Subitizing | K.2D, 1.2A | Flash a dot or ten-frame pattern and name the quantity without counting (a "cover the picture" design needs a print-friendly version: show the pattern, ask for the number, key shows the count). |
| Numerals and place value extensions | K.2H, 1.2B, 1.2C, 1.2F, 2.2A, 3.2C, 3.4I | Numerals to 20; hundreds, tens and ones in more than one way to 120; expanded form to 120; ordering on an open number line; numbers above 999 written in more than one way; rounding to 1,000 and 10,000 with a description of where a number lies; divisibility rules. |
| Multi-step and compatible numbers | 2.4C, 3.5A, 3.4B, 4.4G, 5.3A | Multi-step stories within 1,000, stories to 1,000, compatible-number estimation, estimating with decimals and every operation. |
| Collecting data | K.8A, K.8B, 1.8A, 2.10D | Collect and sort data, graphs made from real objects, predictions from a graph. These ask for classroom activity; a worksheet can only prepare or record it. |
| Single-feature gaps | 1.3C, 1.5B, 4.5B, 4.8B, 4.9B, 5.9A | Three or more addends making ten; total of a set by skip counting; input-output tables; smaller-to-larger unit conversion; decimal data in frequency tables and stem-and-leaf plots. |
| Written explanation | 2.11B, 3.9A, 3.9B, 3.9D, 3.9E, 4.10C, 4.10D, 4.10E, 5.10D, 5.10E | The standard asks students to explain or describe in words. A worksheet generator checks recall through the word-bank sentence completion; free writing cannot be generated. Likely stays Partial. |

### 2. Kentucky Partial rows (11)

See `notes/coverage/ky.md`. Several share their need with the Texas clusters above.

### 3. Data pipeline

- Standalone import-validation test (required fields, duplicate codes, empty text, grade range K-5) over `standards/*.json`.
- Re-import diff keyed on CSP GUID, printed before committing a refresh.
- `tools/fetch_csp.py` (or documented curl steps) for fetching standard sets. The CSP key lives only in an environment variable on the maintainer's machine and is never committed.
- Add the next states by data: import, crosswalk, coverage note. Record each state's quirks in its coverage note.

### 4. Quality

- Teacher review of the financial literacy wording and the story prompts (`ns.story`, `ns.gen1`). Wording was judged by reading only.
- Spot check range-dependent Supported rows (2.7B, 5.3G) against the generated limits.
- Self-host the three font families to drop the Google Fonts disclosure in `PRIVACY.md`. Verify the licence statements in `ACKNOWLEDGEMENTS.md` (the licences listed there were not checked against the font files).
- Housekeeping from the old plan, still open: a `.devcontainer` that installs Playwright and Chromium so `tests/clip.py` runs in a new Codespace; replace remaining hard-coded "Tennessee" strings (`src/html/panel-top.html`) with the framework constant.
- Layout engine review (old 5.2g): time-boxed note on spacing and uniform-grid page counts for long sections ("all standards for a grade" runs about 18 pages for grade 3).
- Size budget: set a limit for the built page (about 926 KB now) and for each state file, and fail the site-build test when exceeded.

## Working agreements

- Never edit `WWWorksheet-maker-2000.html`. Edit `src/` and run `python3 build.py`.
- Organize code by kind of worksheet, never by grade. Presets stay data-only in `src/js/core/standards.js`.
- Every number of 1,000 or more prints with commas (`cnum` in `src/js/core/cellkit.js`); `tests/logic-commas.js` enforces it.
- Existing set codes must keep producing the same worksheets unless a change is announced. After any change that alters default-on or all-types output, run `node tests/logic-setcodes.js --update` and confirm only the expected keys changed.
- Each patch: `python3 build.py`, `node tests/coverage.js`, `bash tests/run_tests.sh` (prints "ALL CHECKS PASSED"), then a clip sweep of the new types: `FULL=1 python3 tests/clip_types.py '<regex>'` (the all-type sweep exceeds ten minutes, so use targeted regexes). The sandbox font is narrower than users' fonts; also run the sweep with a wide font (`.sheet,.sheet *{font-family:"DejaVu Sans"}`) and let number lines and blanks wrap.
- The maintainer applies delivered files locally. The CSP key stays on their machine.

### Adding a worksheet type (checklist)

1. Register with `defTypes(module, group, [{id,label,blurb,on:false,gen,html}])`. The problem's `type` string selects its cell body, so it must be a registered id (aliases such as `compare`, `order`, `numrw3`, `parity`, `par20` are reused on purpose; a new body needs its own id and an `allowed` alias entry in `tests/logic-standards.js` when it reuses another).
2. Add `"<module>.<id>": [plannedModule, group]` to `TYPE_HOME` in `src/js/core/typemeta.js`. The home decides which strand module shows the type, so a preset's `m` must match it (`ns`→`num`, `fdp`→`frac`, `tm`→`time`). Caps: 5 groups per planned module, 50 types (`tests/logic-typemap.js`).
3. Update the pinned counts: `tests/logic-typemap.js` (registry and map), `tests/logic-strands.js` (`3 * map`), `tests/types_ui.py` (Number Sense group totals), and the pass-through case list in `tests/logic-vis.js` for `vis` types.
4. Presets appended to `src/js/core/standards.js` (before `\n];\nconst STD_BY_ID`), then crosswalk rows (`status`, `note` only for Partial) in `standards/<fw>.crosswalk.json`.
5. A logic test that recomputes answers from what the problem stores (`tests/logic-<name>.js`, listed in `tests/run_tests.sh`), a line in `notes/generators.md`.
6. Layout: `vp(type, prompt, fields, win, hin, hfs, bw)` cells stay at or under 3.32 in wide; the prompt is at most 42 characters (it prints as the problem's heading); long text uses `vwrap`/`vwrapH`; `sig` must contain only what the student copy shows, or equal-looking problems count as different (and the key-only example must not be in `sig`).
7. Money uses the existing coin art (`vcoin`, `coins.js`). Do not draw banknote images: federal rules restrict reproductions of currency (see uscurrency.gov/media/currency-image-use); dollars are plain labeled rectangles.

## History (one line each; details are in git)

- Phase 0 housekeeping, Phases 1 to 4 (Grade 4 and 5 number, fractions, measurement and data, geometry and the coordinate plane): done. Tennessee reached 153 of 153.
- Phase 5 parts (multiple configurations in one worksheet), 5.1 Multi-Topic builder and part drawer: done. Set-code regression test `tests/logic-setcodes.js` guards output.
- Phase 5.2 module regrouping into strands (`num`, `oa`, `frac`, `time`, `meas`, `geom`) with groups, search and tags, Area Squares merged into geometry, group-level mixability, "all standards for a grade": done (type map in `src/js/core/typemeta.js`).
- Phase 6 step 1 frameworks: Tennessee moved to `standards/tn.json`, per-framework crosswalks, annotations, coverage, state picker, content-hashed payload files. Kentucky and Texas added. `notes/phase-6-design.md` records the design; `notes/csp-import-report.md` records the first imports.
- Standards panel: multi-select, full standard text, "all standards" with one section per standard.
- `notes/next-modules.md` (the original module wish list) is removed: every item shipped.
