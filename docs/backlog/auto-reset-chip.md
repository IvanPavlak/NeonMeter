# Backlog: an automatic reset chip

Status: blocked upstream since 2026-12-08
Playbook: standard

## Goal

The reset chip (`+N` before the first segment) counts the limit resets the account really holds, with no list to keep: a reset that was used leaves the chip within one poll, and one that was given appears the same way. Today the chip counts the `resetChips` list, which is off by default and goes wrong as soon as a reset is used.

## Why it waits

A plugin has no way to read the resets an account holds. Checked on Claude Code 2.1.330:

- The usage endpoint lists them only to Claude Code's own request. A copy of the plugin sent `GET /api/oauth/usage?cedar_ember=1` through `$.http.fetch` from the desktop app, from `claude -p` and from an interactive terminal session. Each time the answer was HTTP 200 with the limit windows as before and `"cedar_ember": {"eligible": false, "ineligible_reason": "surface", "grants": []}`, on an account that held a reset.
- No other part of that answer lists resets.
- The engine's interface for plugins carries none: `$.session.usage()` and `session.measure` report the rate-limit windows and nothing about resets.

Making the plugin's request pass as Claude Code's own would get past the first point. That is not done: it works around a limit the server sets, and it would break with any release.

## Unblocked when

Claude Code hands held resets to plugins or to the status line in a documented way. The requests to follow:

- [anthropics/claude-code#99699](https://github.com/anthropics/claude-code/issues/99699): limit-reset grant metadata in the status line JSON, read-only. The closest to what the chip needs.
- [anthropics/claude-code#108851](https://github.com/anthropics/claude-code/issues/108851): a non-interactive way to list (and redeem) resets. Only the listing half matters here.

Either one closing is the signal to pick this up. Check first whether the same data reaches a plugin (`$.session.usage()`, `session.measure`, or a request the plugin may make itself), since a status line field alone does not.

## Decisions already made (2026-12-08)

1. Automatic is the default once it exists: `resetChips` unset, empty or `auto` reads the account; `off` draws no chip; a list is manual, as today.
2. A typed list wins over the account's answer.
3. `+N` is the number of resets left, summed over every grant, not the number of grants.
4. A grant counts while it has resets left, is not paused and has not ended. Whether it can be used this minute does not matter.
5. A kind the plugin knows keeps today's names and texts (5-hour, weekly, full, Fable); an unknown kind shows the name the account gives it.
6. When the source says nothing (no field, not eligible, a shape the plugin does not know), no chip is drawn and nothing else changes. A stale count is never kept.
7. The plugin never spends a reset and offers no way to: it only reads. A test holds it to that.

## Shape of the change

Known from the client code of 2.1.330, to be checked again against whatever is documented: a grant carries a kind (`session`, `weekly`, `full`), a label, how many resets are left, when it ends, which limits it clears and whether it is paused.

1. Read the grants from the documented source into the reading the plugin already keeps (`NeonMeterReading` in `types/index.d.ts`), beside the windows, so every session shares them through the store the way it shares the windows.
2. `resetChips` gains the `auto` and `off` values (`parseOptions` in `hooks/register.tsx`); `resetsInput` picks the list or the reading.
3. `resetChipsOf` takes a count per entry and an optional label, and sums the counts.
4. Tests: the count follows the source; a used reset leaves on the next reading; no source draws no chip and leaves the golden rows as they are; a list beats the source; `off` hides it; the plugin sends nothing but reads.
5. Docs: the paragraphs that say the chip counts a list you keep (`docs/how-it-works.md`, `docs/limitations.md`, `docs/using-it.md`), the option's entries in `docs/options.md` and `docs/configuration.md`, and its text in `.claude-plugin/plugin.json`.

## Done when

- With `resetChips` unset, the chip shows the number of resets the account holds and follows it without anyone editing anything.
- With no source, the band is what it is today.
- `claude plugin validate` on both manifests and `claude plugin test .` pass.
