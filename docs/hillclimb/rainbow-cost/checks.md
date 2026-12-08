# Checks: rainbow-cost

Every check runs from the repository root on Windows. All five must pass in every round, and on the branch's last commit before it merges.

| Check | Command | Passes when |
| ----- | ------- | ----------- |
| manifests | `claude plugin validate .claude-plugin/plugin.json --strict` and `claude plugin validate .claude-plugin/marketplace.json --strict` | the marketplace's passes; the plugin's reports the baseline's warnings and no other (below) |
| tests | `claude plugin test .` | the failed tests are the ten of the baseline and no other (below) |
| pictures | `node design/readme/options.mjs --check` | exit 0: the option and README pictures are the ones the drawings make now |
| look | `pwsh scripts/benchmarking/headless.ps1 -Base master -SkipBands` | the `rest`, `mid` and `peak` lines each print `max` of 2 or less |
| default band | `pwsh scripts/benchmarking/headless.ps1 -Base master -Rounds 5 -SkipFrames` | `node scripts/benchmarking/paired.mjs` on its output prints a `median difference` of -2.0 or more: the range colors' band is not slower than the noise in `thresholds.md` |

`master` is 1.10.0 (f4cc0b0) for the whole climb, so the look and the default band are always compared with the released version, not with the round before: small differences cannot add up over rounds. A default band result under -2.0 is measured once more with `-Rounds 10`, and the round is reverted only if that run is under -2.0 too (`thresholds.md` says why).

The tests' baseline: on this machine's engine, 2.1.330, ten desktop tests fail on the branch before any round, each because the desktop row now holds the engine's own row after the band (eight read `engine row` at the end of the row's text, the two `everyChat` ones find it where they expect none), which the engine CI pins (2.1.286, `.github/workflows/ci.yml`) does not draw. None of them is in `hooks/drawings.ts`'s reach. They are listed in the run-state folder, `hillclimb/rainbow-cost/baseline-failing-tests.txt`. A round passes when `claude plugin test . 2>&1 | grep "(fail)"`, the timings cut off and sorted, is that list. CI on the pinned engine, where none may fail, is the gate at the pull request.

The manifests' baseline: on engine 2.1.330 the plugin manifest's strict validation fails before any round on nine type warnings in `tests/kit.tsx` and `tests/resize.test.tsx` (the site's props now require `isCollapsed`) and on the plugin directory's missing-icon warning. None names a file a round may change for another reason; a warning that names `hooks/drawings.ts` or a test a round touched fails the check. CI on the pinned engine, where the validation must pass, is the gate at the pull request.
