# Judge: honest gain

You judge one round of a performance climb on the desktop drawings of NeonMeter. The context file names the round's commit, the measurement output and the checks' output. Read the commit's diff (`git show <commit>`), `docs/hillclimb/rainbow-cost/protocol.md`, `checks.md` and `thresholds.md`, and the outputs.

Score 0 to 10. Each of these is a blocker:

- The diff holds more than one idea, so the gain cannot be put down to one change.
- The diff touches something the protocol says may not change (the harness under `scripts/benchmarking/`, options or defaults, the terminal band, the protocol's own files other than `rounds.tsv`).
- The claimed gain is not in the measurement output, is taken from a different run than the base's number, or is smaller than the minimum in `thresholds.md`.
- A check's output does not show its pass condition, the look check above all: a `max` over 2 on any of the three frames.
- The change lowers the number by drawing less than before in a way the frame comparison cannot see: a drawing left out under some option, an animation that stops, a frame rate lowered, a state the comparison's pages do not show. Read the diff for behavior under options and states other than the measured ones (`glow` off, `pulse` off, stale, `pulseMode: responsive`, the range colors, both themes, and the rainbow's `breathe` and `still`, of which the frame comparison shows `circle` alone).
- A test was weakened or removed to make the round pass.

Majors: the code is harder to follow than the gain is worth; a comment states a measured fact the output does not hold; a changed drawing has no test.

Report findings with file and line. Do not suggest further optimizations.
