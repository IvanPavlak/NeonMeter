# Checks: rainbow-cost

Every check runs from the repository root on Windows. All four must pass in every round.

| Check | Command | Passes when |
| ----- | ------- | ----------- |
| manifests | `claude plugin validate .claude-plugin/plugin.json --strict` and `claude plugin validate .claude-plugin/marketplace.json --strict` | both exit 0 |
| tests | `claude plugin test .` | exit 0, no failed test |
| look | `pwsh scripts/benchmarking/headless.ps1 -Base master -SkipBands` | the `rest`, `mid` and `peak` lines each print `max` of 2 or less |
| default band | `pwsh scripts/benchmarking/headless.ps1 -Base master -Rounds 5 -SkipFrames` | `node scripts/benchmarking/paired.mjs` on its output prints a `median difference` of -2.0 or more: the range colors' band is not slower than the noise in `thresholds.md` |

`master` is 1.10.0 (f4cc0b0) for the whole climb, so the look and the default band are always compared with the released version, not with the round before: small differences cannot add up over rounds.
