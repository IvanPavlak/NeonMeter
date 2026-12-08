# Hillclimb: rainbow-cost

Playbook: hillclimb

Lower what the desktop band costs under `preset: rainbow` with `pulseMode: always`, in the same look, and decide whether the branch `feature/rainbow-theme-optimization-aba483` is worth merging.

## Where it starts

The branch is two commits over 1.10.0 (`master`, f4cc0b0). Commit b6a13bf moved a halo's opacity into its blur's filter (`haloOpacity` in `hooks/drawings.ts`), one layer a halo where there were two. `docs/resource-use.md` ("The rainbow preset, and one layer a halo") holds what that measured and what was tried and left out; a round does not repeat those without a new reason.

## The score

A round is measured as a pair in one run: `pwsh scripts/benchmarking/headless.ps1 -Base <the last kept commit> -Rainbow -Rounds 5 -SkipFrames`, the output kept in a file. The script measures base and work one after the other inside every round, bars and dots, so one run holds ten pairs that each saw the same machine.

The score is **D**, what `node scripts/benchmarking/paired.mjs <that file>` prints as `median difference`: the median over the ten pairs of base minus work, in percent of one core. Positive means the working tree costs less. It also prints how many of the ten pairs favor the working tree. A gain is never a number taken from two different runs.

Why pairs and not each side's median, which the script prints and `docs/resource-use.md` quotes: the machine's own load moves single rounds by 10 to 20 points, and five rounds do not average that out. Measured on 2026-12-08, a session open on the machine (`thresholds.md` has the rounds):

| Run | Side medians, bars | Side medians, dots | D | Pairs that favor work |
| --- | ------------------ | ------------------ | - | --------------------- |
| The branch against itself (`-Base HEAD`) | 32.8 and 34.2 | 34.4 and 29.4 | 0.2 | 5 of 10 |
| 1.10.0 against the branch (`-Base master`) | 33.2 and 33.7 | 31.0 and 30.6 | 5.5 | 8 of 10 |

The same code differs by up to 5 points in its side medians, more than the 3 points the first commit claimed; the pairs put the same code at 0.2 and the first commit at 5.5.

The GPU medians of the two `work` pages against the two `base` pages are reported every round and decide nothing: the script prints no GPU figure per round to pair, and the same code measured 0.9 apart on either look.

Inside a round the script always measures base before work. The same code measured D 0.2 in that order, so the order is not corrected for.

A run counts only when its still page (`rainbow-work-bars-still.html`) has a median under 15% and all four pulsing pages, `base` and `work`, over 20%: a browser that stopped animating measures every page as still. The default band's run (`checks.md`) is lighter, about 20% a pulsing page on the baseline, so it counts when each of its four pulsing pages has a median of at least twice that of `band-work-dots-still.html`. A run that does not count is run once more; if that one does not count either, the round ends as reverted.

The headless number is a guide to the app's cost, not the cost itself (`docs/development.md`, Benchmarking). The app cannot be measured from inside a session, since the session's own work counts; the developer runs the one in-app comparison after the climb (below).

## What may change

- `hooks/drawings.ts`: how the desktop drawings are built. It is the one file the benchmark's pages are made from (`scripts/benchmarking/pages.mjs` imports nothing else of hooks/), so a change anywhere else can be neither measured nor look-checked.
- `tests/`: tests for what changed.
- `design/readme/`: the pictures `node design/readme/options.mjs` draws from `hooks/drawings.ts`, drawn again when a round changes what they hold (CI fails on stale ones).
- `docs/hillclimb/rainbow-cost/rounds.tsv`: the log.

## What may not change

In a round; the release after the climb changes the version and the changelog as every release does.

- The look: every frame the comparison takes (rest, mid, peak; the rainbow's drawings and the range colors') stays within 2 of 255 on every channel of 1.10.0's (`checks.md`, look).
- Every other file of hooks/ (`desktop.tsx`, `band.tsx`, `register.tsx` and the rest), so options, their defaults, the terminal band, the polling and the state code too; the manifest.
- `scripts/benchmarking/`: the harness, `paired.mjs` included, is frozen for the climb.
- `docs/hillclimb/rainbow-cost/` other than `rounds.tsv`.

## Before round 1

The protocol's files and `scripts/benchmarking/paired.mjs` are committed, so every round's diff shows whether a round touched them.

## A round

1. Write down the one change, the reason to expect a gain and the expected size.
2. Make it and commit it as `hillclimb(rainbow-cost): round <n>: <change>`.
3. Run every check in `checks.md` and keep each one's output under the run-state folder, `hillclimb/rainbow-cost/round-<n>-<check>.txt`. A red check ends the round as reverted.
4. Measure the pair (above). Keep the script's whole output as `round-<n>.txt` beside them. A round that passes narrowly is measured a second time here, before the judge (`thresholds.md`).
5. The judge (`judges/honest-gain.md`) reads the round's diff and that output in a fresh context. It is a veto, not the score: a blocker or a score under the pass mark reverts the round.
6. Keep the change when the checks are green, the gain is at least the minimum in `thresholds.md` and the judge passes. Otherwise `git revert` it.
7. One row in `rounds.tsv`.

Time box: 30 minutes a round, three hours for the climb.

## When it stops

Three rounds in a row with no kept change, or six rounds, whichever comes first (`thresholds.md`).

## After the climb

1. The developer measures the app, the session idle, from a terminal: `pwsh scripts/benchmarking/inapp.ps1 -Sides master,work -Repeat 3 -Set @{ preset = 'rainbow' }`. The result goes into `docs/resource-use.md` as measured, a saving or none. If the app shows the branch costing more than 1.10.0 on the CPU or the GPU in every one of the three turns, the climb's kept rounds are reverted and measured again in the app; if the branch without them still costs more, it does not merge.
2. `docs/resource-use.md` and `CHANGELOG.md` say what the climb kept, with its headless numbers, and what it tried and left out.
3. The branch is worth merging when every check in `checks.md` passes on its last commit, the app shows no regression (step 1) and `skill:judge-mr` passes the whole diff, even if the app's saving stays on the GPU alone: it costs nothing in the look. It ships as 1.10.1 in the same pull request, as `docs/development.md` (Releasing) says.
4. If the climb keeps nothing, the branch as it stands today is judged and shipped the same way.
