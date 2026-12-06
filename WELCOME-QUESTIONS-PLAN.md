# Welcome questions: build plan

Three questions replace the mode choice on the welcome page, for drip 1.1. Written 2026-12-05 against `main` at `0d9347c`. 643 tests pass there (`node --test`, Node v26.3.0). Jesse approved it on 2026-12-05 and answered its three questions, below.

The design is mockup A, `designs/welcome-questions/a.html` with `flow.js` and `shared.css`, on the branch `design/welcome-questions` at `83ca396`. That branch left `main` at `b3618ca` (2026-11-20) and has never been pushed.

Each claim below says where it was read. Calls that are Claude's are numbered C1 to C12. Jesse approved them with the plan.

## What's settled

From Jesse, 2026-11-21 (the entry this branch adds to `IDEAS.md`, under "Welcome tour"):

- The welcome page's first screen asks three things, names the mode the answers built, then runs the tour for the parts that are on.
- Ask for decisions and fill in details. No answer is picked ahead of time. Details arrive filled in: Dry hours start as 11pm to 6am.
- He picked A, one question per screen, and asked for fewer words: "I fear for the amount of words I'm reading still."
- The loosen-later rule stays off this page, as in Q29's version.

From Jesse, 2026-12-05:

- Build A for 1.1. "1 hour" carries the Recommended tag.
- The night question stays "Should YouTube stop at night?". Its line is "Videos stop during those hours." Its Yes answer says "Any hours work, a workday too. You pick them next." The result row is labelled "Dry hours".

The text, as mocked and approved:

| Screen | Text |
|---|---|
| Question 1 | "What should replace the home feed?" Answers: "Just a search box", "No recommendations." and "One recommendation at a time", "Watch it, save it, or pass." |
| Question 2 | "How much YouTube a day feels right?", "When the time runs out, the video stops." Answers: "No limit", "30 minutes", "1 hour" with Recommended, "2 hours". The last three draw 2, 4, and 8 drops. |
| Question 3 | "Should YouTube stop at night?", "Videos stop during those hours." Answers: "No" and "Yes, from 11pm to 6am", "Any hours work, a workday too. You pick them next." Each draws a day as a strip. |
| Under each question | "Back" from question 2 on, and "Use the recommended setup". |
| Result | "That's Full drip." with "You can reveal 10 videos a day.", or "That's Curated." with "Reveal as many as you want.", or "That's Quiet.", or "That's Quiet with a daily limit." Rows "Home", "A day", and "Dry hours", each with "Change". The Dry hours row reads "Stops from 11pm to 6am" with two hour pickers, or "No stop". Then "You can change any of this in Settings." and the button "See how Full drip works". |

Question 3 is skipped after "No limit", because Dry hours do nothing with the clock off (`DESIGN.md` Q32: "nothing changes with the clock off"). "Use the recommended setup" fills the questions not yet answered with recommendations, 1 hour, and no stop, and opens the result.

Words shown per screen in the mockup at 1440px, from `ui-check` on 2026-12-05: question 1 has 28, question 2 has 30, question 3 has 32. The result has 41 for Full drip, 33 for Curated, and 26 for Quiet, before a Dry hours row adds its hour pickers.

## What the code does today

Read at `0d9347c`.

- The welcome page opens once, on install (`src/background.js` lines 263 to 268). Nothing else links to it.
- `src/welcome/welcome.html` has two screens: `#choose` (line 28), the mode list, and `#tour` (line 35). The tagline is line 18 and the footer line 49.
- `src/welcome/welcome.js` holds the picked parts in `parts` (line 59), which start as Full drip. `MODE_ROWS` (line 80) and `OPTS` (line 89) are the list and Customize's seven switches. `drawLadder` (113), `pickMode` (165), and `switchPart` (178) draw and change them. `applyParts` (202) sends `updateSettings` with the four parts on every pick, so a pick saves at once.
- The tour is built from `ALL_STEPS` (line 276), and each step's `needs()` reads `parts`. `retour` (209) restarts it and sets the title, "How Full drip works", or "How your mix works" for a mix with no name (line 214).
- The hash names the screen: none for the choice, `#tour-2` for the tour's second step (`hashStep`, line 223). Next pushes one history entry, and `toChoice` (246) pops it.
- The page's numbers are `Drip.DEFAULT_SETTINGS`, never the saved settings (line 52, and `freshState` at 66). Jesse asked for that on 2026-10-12 after a reopened tab showed his test numbers. A reload does read the saved parts back, through a `get` message (line 1434).
- The tour never mentions Dry hours. `grep -n -i dry src/welcome/welcome.js` prints nothing.
- In `src/lib/state.js`: `DEFAULT_SETTINGS` (line 117) has 4 drops of 15 minutes, 10 cards, and Dry hours off at 23 to 6. `MODES` (143) is three sets of four parts, and `modeOf` (1366) returns null for any other mix. `updateSettings` (1056) applies every change at once in the first 24 hours (`firstDayUntil`, 1044) and makes a loosening change wait after that. `dryHourSet` (796) gives no dry hours when the start and end are the same hour.
- Customize already allows cards off with the clock on. Its home page is design F: the stats, then the search box (`DESIGN.md`, "Modes as built", Home).
- `test/welcome.test.js` has two tests, on a small DOM written in the file. `dev/page.html?page=welcome` runs the page outside the extension with the real rules, and `&settled=1` starts it a week after install.
- Outside the code, three places describe the mode choice: `README.md` line 10, `store/LISTING.md` line 42, and store screenshot 3, "Pick how much of drip you want." (`store/ART-PLAN.md` line 64). `bin/capture-screens` lines 22 to 26 capture `welcome-choice-dark` and `welcome-choice-light`.

## What the answers save

The home answer sets three parts. The day answer sets the clock and the drops, and decides whether cards count. The night answer sets Dry hours.

| Home | A day | `cards` | `searchCap` | `stash` | `clock` | `watchTokensPerDay` | Result |
|---|---|---|---|---|---|---|---|
| search box | no limit | off | false | false | false | not sent | Quiet |
| search box | 30m, 1h, 2h | off | false | false | true | 2, 4, 8 | Quiet with a daily limit |
| recommendations | no limit | unlimited | true | true | false | not sent | Curated |
| recommendations | 30m, 1h, 2h | limited | true | true | true | 2, 4, 8 | Full drip |

With a limit the page also sends `minutesPerToken: 15`, so "1 hour" is an hour whatever was saved before. With a limit and Yes it sends `dryHours: true` with `dryFrom` and `dryTo`. In every other case it sends `dryHours: false`.

## Claude's calls

- **C1. The search box answer brings Quiet's search and stash with it.** The idea's text says the stash and the search cap "keep their defaults", but it also says a search box and no limit is Quiet, and Quiet has both off. The table above follows the modes, so three of the four results are exactly `Drip.MODES`, and Settings and the popup name them.
- **C2. The page saves once all the questions are answered.** It sends one `updateSettings` when the result first shows, then one for each change made there. A person who closes the tab on question 2 keeps the defaults, which are Full drip, as today. Today a pick saves at once, but a half-answered set would save a mix nobody chose.
- **C3. The hash names three places.** None is the questions. `#done` is the result, set with `replaceState`. `#tour-N` is the tour, pushed as today, and the tour bar's Change goes back to `#done`. A reload with no hash starts the questions over with nothing picked, since nothing was saved. A reload on `#done` or `#tour-N` reads the saved settings back into answers.
- **C4. Reading settings back.** Cards off is the search box, anything else recommendations. The clock off is "No limit". With it on, the day's minutes are drops times minutes per drop: 30, 60, or 120 is that answer, and anything else shows as its own time ("1h 30m") with no answer marked. The page reads `Drip.planned(state)`, as Settings does, so a change that is waiting shows as chosen.
- **C5. The rules go in `state.js`.** Two pure functions: `welcomeChanges(answers)` returns the settings to send, and `welcomeAnswers(settings)` does C4. `welcome.js` draws and sends.
- **C6. The tour's drops follow the day answer.** Its first callout says "You get 4 drops a day, 15 minutes each." (`src/welcome/coach.js` line 108), which would be wrong after "30 minutes" or "2 hours". The tour's own state takes 2, 4, or 8 drops from the answer and every other number from the defaults. This bends the 2026-10-12 rule: the number comes from this page's answer, and a saved amount that isn't one of the three still shows the default 4. The tour's state never has Dry hours on, or a tour opened at midnight would lock.
- **C7. Each hour picker leaves out the other's hour.** The same start and end means no dry hours in state, and the row would say "Stops from 11pm to 11pm" while nothing stops. The pickers are Settings' `select.picker`. Hours on this page read "11pm", as approved. Settings and the lock write "11:00pm" (`hourLabel`, `src/pages.js` line 41), so the page gets a short label of its own.
- **C8. Going back to "No limit" saves Dry hours off.** The page remembers the night answer, so picking a limit again shows it as answered.
- **C9. The fourth result keeps the mockup's name on this page only.** "That's Quiet with a daily limit.", the button "See how it works", and the tour title "How your mix works", which exists today. `modeOf` still returns null for it. Naming a fourth mode in Settings is not in this build.
- **C10. The questions and the result have no tagline and no footer, as mocked.** The tour keeps its bar and its footer, with "Refresh any YouTube tabs that were open before you installed drip." under Open YouTube.
- **C11. The tour gets no Dry hours step.** The answer says the hours, and the lock says "Dry until 6:00am." when it happens.
- **C12. A Yes answered inside the range takes effect at once.** Someone who installs at 11:30pm and keeps 11pm to 6am finds YouTube dry until 6am. The first day applies every change at once (Q6), and that is what they chose.

## Jesse's answers, 2026-12-05

- **A. Customize leaves the welcome page.** Yes. Q29 gave the picked mode a Customize link with switches for the search cap, cards, watch time, the stash, the bell, and Shorts. All six are in Settings only.
- **B. The name "Quiet with a daily limit".** Keep it. Settings and the popup still say Custom for that mix.
- **C. Store screenshot 3.** Make a new one for the 1.1 upload, from the questions, in place of the mode choice.
  - Correction found during the build, 2026-12-06: the question rested on `store/ART-PLAN.md`, which plans the older v2 set. The set in use since 2026-11-23 is `store/images-v5/` (`store/LISTING.md`). Its mode picture, screenshot 4, is taken from Settings' mode picker (`store/art/pieces.js`), which this build doesn't change, and no v5 image shows the welcome page's mode list. Screenshot 3, the lock, comes from the tour's step 4, which still draws. So no store image needs replacing for 1.1, and none was made.

## Steps

Three pull requests, in order. Each one's tests pass before the next starts.

1. **Docs.** Rebase `design/welcome-questions` onto `main`. It carries this plan, the mockups, and the idea. Rewrite Q29's row in `DESIGN.md` for the decision: questions in place of the list, nothing picked ahead, Recommended on 1 hour, and no Customize. Before the first push, grep the branch for emails, the tailnet name and address, and home paths, since the repo is public.
2. **Rules.** `welcomeChanges` and `welcomeAnswers` in `src/lib/state.js`, exported on `Drip`, with tests. No page changes, so nothing a user sees moves.
3. **The page.** `welcome.html` swaps `#choose` for a questions screen and a result screen. `welcome.js` loses `OPTS`, `cardsHow`, `drawLadder`, `pickMode`, `switchPart`, and `applyParts`, and gains the flow from the mockup's `a.html` and `flow.js`, drawn with `pages.css` tokens and the existing `.mini` pictures. `welcome.css` loses the ladder and switch rules. Also in this PR: the tests below, new screens in `bin/capture-screens`, a `ui-check.json` for the welcome screens, the "as built" notes in `DESIGN.md`, `README.md` line 10, `store/LISTING.md` line 42, the manual checks in `test/BROWSER.md`, and the idea's removal from `IDEAS.md`. No store image changes (see answer C).

The version bump to 1.1.0 and the store upload are separate and Jesse's to start.

## Tests

Written from this plan, before the code they test.

Rules, in a new `test/questions.test.js`:

- Each of the 16 answer sets gives the row of the table above. `modeOf` of the result is `quiet`, `curated`, `full`, or null as the table says.
- "No limit" never sends `watchTokensPerDay`, and always sends `dryHours: false`, whatever the night answer.
- `welcomeAnswers(welcomeChanges(a))` gives `a` back for every answer set that can be saved.
- 6 drops of 15 minutes reads back as a limit with no day answer marked. 3 drops of 20 minutes reads back as "1 hour".
- Sent through `updateSettings` on a fresh state, every key applies at once. On a state a week old, Full drip to Quiet leaves the four parts waiting.

The page, in `test/welcome.test.js`:

- With no hash the page shows question 1 with no answer pressed, and no `updateSettings` has been sent. This replaces the test at line 203.
- Three answers send one `updateSettings` whose changes equal `welcomeChanges` of them, the result shows, and the hash is `#done`.
- "No limit" on question 2 goes to the result without question 3.
- "Use the recommended setup" on question 1 saves recommendations, 1 hour, and no stop. On question 2 it keeps the home answer already given.
- A page opened on `#done` over saved Curated says "That's Curated." and shows two rows.
- Changing an hour picker sends `dryFrom` or `dryTo`, and the other picker no longer offers that hour.
- After "30 minutes" the tour's state has 2 drops a day.
- The test at line 185, a reload on any tour step, still passes unchanged.

## How another model can check this plan

Before the build:

1. `git rev-parse --short main` prints `0d9347c`, and `node --test` reports 643 passing.
2. Open each file at the line numbers under "What the code does today" and confirm the claim beside it.
3. Compare the table under "What the answers save" with `MODES` at `src/lib/state.js` line 143. Rows 1, 3, and 4 must equal `quiet`, `curated`, and `full`.
4. Read `DESIGN.md` Q6, Q29, Q32, and "Modes". Look for a rule this plan breaks without saying so. The ones it changes on purpose are Q29's choice page and Customize, design J's preselected Full drip, and the 2026-10-12 defaults rule (C6).
5. In the branch's checkout, run `python3 -m http.server 8077 --directory designs/welcome-questions` and open `http://localhost:8077/a.html`. Check the text table above against the screens. `a.html?home=search&day=60&night=yes` opens the fourth result.

After each pull request:

1. `node --test` passes, with more than 643 tests.
2. PR 3: serve the repo and open `dev/page.html?page=welcome`. Answer every combination of the first two questions and read `window.__sent` in the console. The last `updateSettings` must match the table. Repeat one with `&settled=1`.
3. PR 3: `node ~/.claude/skills/ui-check/check.mjs` on the question, result, and tour screens at 1440 and 390, light and dark. No FAIL lines, every LOOK opened, and no screen shows more words than its mockup count above.
4. PR 3: `bin/build-release` succeeds, and `test/release.test.js` passes on the store build.
5. PR 3: load the store build in a Chrome with a new profile. The welcome tab opens on question 1. Answer search box, 30 minutes, Yes. `chrome.storage.local` then holds `cards: 'off'`, `clock: true`, `watchTokensPerDay: 2`, and `dryHours: true`, and YouTube's home page shows the stats over the search box.

## Not in this build

- Dry hours without a daily limit. It is a rule change to Q32, listed as open in the idea.
- A second Dry hours range, which is in `IDEAS.md` under Watching since 2026-12-05.
- A fourth named mode in Settings or the popup.
- Anything for existing installs. The welcome page opens on install only, so nobody who has drip sees the questions.
