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
- `regs.json`: numbers and texts of the WCA Regulations and Guidelines, made by `update-regs.mjs`
- `manifest.webmanifest`, `icon-*.png`: the name and icon for a home screen shortcut, which opens in the browser
- `docs/icon.svg`: the drawing that `icon-*.png` are made from, at 180, 192 and 512 px
- `src/page.html`, `src/style.css`: the page and its styles
- `src/js/`: the script, in parts:

| File | What is in it |
|---|---|
| `helpers.js` | small shared functions |
| `i18n.js` | every text in Thai and English, and dates |
| `regs-date.js` | the version of the Regulations, written by `update-regs.mjs` |
| `version.js` | the version of the page, next to its title. Raise it before every release, and give the commit the same git tag |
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

`node --test` runs the script of `index.html` with no browser and no connection. It checks the report text, restoring files, the widget links, the Regulations and the build. How the page looks, photos and sharing are not covered: try those by hand, on a phone too.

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

`regs.json` is made from the [official JSON of the WCA](https://regulations.worldcubeassociation.org/wca-regulations.json) by `update-regs.mjs`. When the WCA publishes a new version:

1. See what would change. This writes nothing:

   ```bash
   node update-regs.mjs --check
   ```

2. Update:

   ```bash
   node update-regs.mjs
   ```

   It writes `regs.json` and the date in `src/js/regs-date.js`, and builds `index.html`.

3. Read the summary. **READ THESE** are Regulations that a button in the form adds and that have a new wording: a number can stay and mean something else. **FIX THESE** are numbers that a button adds and that are gone: change them in `PRE` or `ACT` in `src/js/data.js`, and build again.
4. Test and commit.

The script stops and writes nothing when what the WCA sends is not in the form it expects. The JSON does not say its version, so the date comes from the [page with all Regulations](https://www.worldcubeassociation.org/regulations/full/), which must have the same numbers. The page cannot load the JSON by itself, since the WCA does not allow other sites to read it.

Incidents keep only the numbers. An old incident shows the new text of its number, or none when the number is gone, so finish the reports of earlier competitions first. Until 2026 the Guidelines of a Regulation were numbered `1c+`, `1c++`; since January 2, 2027 they are `1c+1`, `1c+2`. The app takes both.
