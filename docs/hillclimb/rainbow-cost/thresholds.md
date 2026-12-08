# Thresholds: rainbow-cost

| What | Value |
| ---- | ----- |
| A round is better | D of 2.0 or more, and at least 8 of the 10 pairs favor the working tree |
| The default band is not worse | D of -2.0 or more on the range colors' band (`checks.md`) |
| The judge passes | 8 of 10 or more, no blocker |
| The climb stops | three rounds in a row with no kept change, or six rounds |
| Done score | none: the still band, about 7% of a core, is the floor, and the climb ends by its rounds |

## Where the numbers come from

Both runs: `headless.ps1 -Rainbow -Rounds 5`, 2026-12-08, the branch at 2038311, a session open on the machine. CPU per round in percent of one core, as the script printed it.

The branch against itself (`-Base HEAD`), the noise:

| Page | Rounds |
| ---- | ------ |
| base, bars | 31.3 / 32.8 / 46.2 / 27.8 / 36.3 |
| work, bars | 30.7 / 49.2 / 46.4 / 27.1 / 34.2 |
| base, dots | 27.6 / 35.1 / 57.5 / 34.4 / 25.2 |
| work, dots | 28.0 / 44.8 / 43.8 / 29.4 / 25.4 |

`paired.mjs`: bars 0.6 / -16.4 / -0.2 / 0.7 / 2.1, dots -0.4 / -9.7 / 13.7 / 5.0 / -0.2; D 0.2, 5 of 10 favor work. GPU medians: bars 6.3 and 7.2, dots 7.1 and 6.2.

1.10.0 against the branch (`-Base master`), the first commit's gain:

| Page | Rounds |
| ---- | ------ |
| base, bars | 54.6 / 33.2 / 41.7 / 27.9 / 29.2 |
| work, bars | 47.4 / 29.3 / 35.5 / 33.7 / 23.4 |
| base, dots | 29.7 / 31.0 / 30.8 / 37.1 / 37.1 |
| work, dots | 40.9 / 29.1 / 25.5 / 31.4 / 30.6 |

`paired.mjs`: bars 7.2 / 3.9 / 6.2 / -5.8 / 5.8, dots -11.2 / 1.9 / 5.3 / 5.7 / 6.5; D 5.5, 8 of 10 favor work. GPU medians: bars 9.0 to 7.6, dots 8.2 to 7.2. Frames: max 1, 2 and 1 of 255 at rest, mid and peak.

## Why these values

- With no difference between the sides a pair favors either one evenly, and 8 or more of 10 then happens about once in 18 runs (56 of 1,024). Asking for D of 2.0 as well, ten times what the same code measured, makes a kept round that is only noise rarer still. One noise run is a thin base for the 2.0: it is an accepted limit, and a round that passes narrowly (D under 2.5, or exactly 8 pairs) is measured a second time and kept only if that run passes too. A round that fails its first run is not measured again.
- The rule errs toward throwing gains away: with pairs as far apart as the noise run's, a real gain of 3 points reaches 8 of 10 pairs in a minority of runs, so in practice a round needs nearer 5 points to be kept.
- A gain smaller than 2 points of a core in headless Edge cannot be told from noise with this harness in a 5-round run, so the climb does not chase it.
- The default band's own noise is as wide: the baseline against 1.10.0 measured D -1.9 with 4 of 10 pairs in a 5-round run (all five dots pairs against the branch) and D 1.8 with 11 of 20 in a 10-round run right after (six of ten dots pairs for it). So the branch is not slower on the default band, and the -2.0 gate sits at the edge of what one 5-round run can show: a round it reverts is run once more with `-Rounds 10` and reverted only if that run is under -2.0 too.
