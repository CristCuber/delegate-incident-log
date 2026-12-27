# Working on the incident log

How to use the page is in the [README](../README.md).

## Make a change

You need Node.js. There are no packages to install.

1. Edit the files in `src/`, not `index.html`.
2. Build:

   ```bash
   node build.mjs
   ```

3. Test:

   ```bash
   node --test
   ```

4. Commit `index.html` together with `src/`. The tests fail when the two do not match.

GitHub Pages serves the files of `main` as they are, so a change is live soon after it is merged. To set it up: Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## Files

- `index.html`: the whole app in one file, made by `build.mjs`. One file means that a phone on a slow connection never gets a new page with an old script
- `sw.js`: saves the page on the device, so that it opens with no connection after the first visit
- `regs.json`: numbers and texts of the WCA Regulations and Guidelines
- `manifest.webmanifest`, `icon-*.png`: the name and icon for a home screen shortcut, which opens in the browser
- `src/page.html`, `src/style.css`: the page and its styles
- `src/js/`: the script, in parts:

| File | What is in it |
|---|---|
| `helpers.js` | small shared functions |
| `i18n.js` | every text in Thai and English, and dates |
| `data.js` | events, topics, decisions, places and the default subheadings |
| `store.js` | reading and saving in the browser |
| `report.js` | the report text, and leaving names out of it |
| `list.js` | the list of incidents, what still needs a look, and `render()` |
| `photos.js` | photos |
| `translate.js` | Translate the Thai text |
| `tabs.js` | the tabs Log, Count and Report |
| `count.js` | the Count page |
| `form.js` | the incident form |
| `widget.js` | links from the iPhone widget |
| `save-edit.js` | saving, editing and deleting, quick notes, and messages with Undo |
| `competitions.js` | My competitions |
| `wca-api.js` | competitions, competitors, rounds and groups from the WCA website |
| `close-competition.js` | closing and reopening a competition |
| `share-backup.js` | copy, share, back up and restore |
| `boot.js` | what runs when the page opens |

The parts share their variables, as in one script. A new file has to be added to the list in `build.mjs`, which is also the order they run in.

If the page is to load another file of this site, add it to `sw.js` too, or it is missing with no connection. Style sheets from other sites are kept under their address and not loaded again, so change the version in the address to update one.

## Tests

`node --test` runs the script of `index.html` with no browser and no connection. It checks the report text, restoring files, the widget links and the build. How the page looks, photos and sharing are not covered: try those by hand, on a phone too.

## What is saved

All of it is in the browser. The names begin with `wca-incident-log`.

| Where | What |
|---|---|
| `localStorage`, `wca-incident-log` | everything that is logged, the open form and the options |
| `localStorage`, `wca-incident-log-lang` | the language |
| `localStorage`, `wca-incident-log-people` | competitors, rounds and groups from the WCA website. It can be loaded again and is not in backups |
| IndexedDB, `wca-incident-log-photos` | photos |

The records are in `items`, by id. `kind` says what one is: `comp` a competition, `inc` an incident, `tally` a count, `topic` a subheading that was changed, `widget` what came from one widget session.

- Backups have the same records. Restoring takes only the fields listed in `clean`, in `share-backup.js`, so a new field has to be added there or it is lost.
- Each browser writes counts to records of its own, and the page adds them up. That is how the logs of two Delegates can be put together.
- A subheading that somebody changed is saved with its own lines, so it does not get lines that are added to the defaults later.

## Links from the iPhone widget

The widget is not in this repository. The page understands these endings of its address:

| Ending | What it does |
|---|---|
| `#new-incident` | opens the form |
| `#quick-count` | opens the Count page |
| `#count-1-<session>-<tap>-<counts>-<cleared>` | adds counts |

For example, `#count-1-s1-2-d33-zd1`:

- `1`: the version of the format
- `s1`: the session, 1 to 20 small letters and digits
- `2`: the number of the last tap. A link with a lower or the same number is ignored
- `d33`: subheading `d`, line `3`, count `3`. Repeated for each line that has a count
- `zd1`: subheading `d` was cleared `1` time. Left out when there is none

Numbers are in base 36, so 10 is `a`. A count goes up to 999. The widget sends its whole count each time, and the page adds only what is new.

The letters `a` to `e` are the first five subheadings of `TOP` in `data.js`, in order: `judge`, `a7g`, `timer`, `dist`, `swap`. Lines are counted from 0 through both lists of a subheading, so `d3` is Camera flash.

**Never move, change or remove a line or a subheading in `TOP`.** Counts from the widget would go to the wrong line with no message. Add new lines at the end of the second list, and also in `test/widget.test.mjs`, which fails when the order changes.

## Update the Regulations

`regs.json` has the version of April 1, 2026.

> **[TO FILL IN: how `regs.json` was made.]** The first commit has the finished file, but not a script or a source.

1. Make the new `regs.json`. It is one list with a pair for each Regulation and Guideline, both as plain text with no HTML or links:

   ```json
   [["1a","A competition must include…"],["1c+","[CLARIFICATION] If there are…"]]
   ```

   Keep them in the order of the Regulations, each Guideline after its Regulation. The text of a Guideline begins with its label, such as `[CLARIFICATION]`.

2. Check the numbers that the buttons in the form add. This lists each with its text, or `MISSING`:

   ```bash
   node -e 'const f=require("fs"),r=new Map(JSON.parse(f.readFileSync("regs.json","utf8"))),s=f.readFileSync("src/js/data.js","utf8");for(const n of new Set([...s.slice(s.indexOf("const PRE="),s.indexOf("const PROV=")).matchAll(/\x27((?:\d+[a-z]|[A-Z]\d)[0-9a-z]*\+*)\x27/g)].map(m=>m[1])))console.log(n,r.get(n)||"MISSING")'
   ```

   Read the texts too, since a number can stay and mean something else. The numbers are in `PRE` and `ACT` in `src/js/data.js`.

3. Change the date everywhere it is written, in English and in Thai:

   ```bash
   grep -rnoE "April 1, 2026|1 เมษายน 2026" src docs
   ```

4. Build, test and commit.

Incidents keep only the numbers. An old incident shows the new text of its number, or none when the number is gone.
