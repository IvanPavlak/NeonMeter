# Changelog

All notable changes to NeonMeter are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- The docs say why the reset chip counts a list you keep: the usage endpoint lists an account's limit resets only to Claude Code's own request. A chip that counts them by itself is planned in `docs/backlog/auto-reset-chip.md` and waits for [anthropics/claude-code#99699](https://github.com/anthropics/claude-code/issues/99699).

### Fixed

- The tests pass on Claude Code 2.1.330, which CI now installs: they follow the rows above the prompt stacking (2.1.323) and the band's `isCollapsed` prop (2.1.321). The band itself draws as before and still needs 2.1.286 or newer.

## [1.10.1] - 2026-12-08

### Added

- `scripts/benchmarking/paired.mjs` reads what `headless.ps1` printed and compares the two versions inside each round, where both saw the same machine: the median of base minus work and how many rounds favor the working tree. The same code measured up to 5 points of a core apart in its medians over five rounds, and 0.2 this way.
- `docs/hillclimb/rainbow-cost/`: the protocol for lowering the rainbow preset's cost further in measured rounds (what may change, the checks, the thresholds and where they come from), with the baseline it starts from. No round has run yet.

### Changed

- The desktop pulse costs less in the same look: a halo's opacity is now the last step of its blur's filter, not an `opacity` on the blurred element, so the app draws each halo in one layer where it drew two, one render pass less a halo on every frame. Under `preset: rainbow`, the heaviest band (27 halos), headless Microsoft Edge measured 36.0% of a core against 39.0% and 6.9% GPU against 8.9% with bars, 38.3% against 42.2% and 6.9% against 8.8% with dots. Those are each version's median over five rounds, which the machine's own load moves by more than the saving; compared round by round in a second run, the new drawings cost 5.5 points of a core less (in 8 of 10 pairs), where the same drawings against themselves measured 0.2. In the desktop app the GPU fell from about 3.3% to 2.8%; its CPU, three quarters of it the app's own renderer, did not measurably change. No pixel differs by more than 2 of 255 in the frames the benchmark compares, the range colors' drawings and the running rainbow's, at rest or in the pulse. See [Resource use](docs/resource-use.md).
- `scripts/benchmarking/headless.ps1 -Rainbow` measures the band under `preset: rainbow`, and the frame comparison covers the rainbow's drawings.

## [1.10.0] - 2026-11-26

### Added

- `rainbowText`, off by default: with `rainbow` on, the text takes the rainbow too, each segment's label (`5-hour`, `Weekly`, `Fable`, `Context`) and its plain field (the context's token count, a reset in the text color). In the desktop app they are drawn as the percents are, under the halo, moving with the rainbow, and faded in a stale segment; in the terminal each character takes the next color. The separators, the stale marker, a run-out warning and the hover cards stay as they are.

### Changed

- The `rainbow` preset turns `rainbowText` on, so everything in the row is in the rainbow.

## [1.9.0] - 2026-11-26

### Added

- `dateFormat`: how every date is written, as a pattern of `D`, `DD`, `M`, `MM`, `MMM`, `YY` and `YYYY` with any punctuation between them. The default, `MMM D, YYYY`, is what the reset chip's card showed before (`Expires Dec 10, 2026`); `DD.MM.YYYY` reads `Expires 10.12.2026`. A pattern without a day and a month, or with other letters, is reported and the default used.

## [1.8.0] - 2026-11-26

### Added

- `preset`: a named look, one option that sets a group of others over whatever they are set to, so switching looks is one option and the options it replaces stay saved for `off`. `rainbow`, the first, puts everything in the rainbow, running without a stop: `rainbow: circle`, `pulse` on under `pulseMode: always`, `glow` on, `resetColor: time`, `border: always`, `outline: single`, no `borderColor`, every glow and pulse of the button, the border and the reset chip on, the chip in the rainbow and circling. An option a preset does not name stays as set.

### Changed

- A stale segment in the rainbow takes the rainbow too, every color faded toward the ground as a stale range color is, and moves with the rest, where it kept its faded range color and held still. A per-model weekly window (`Fable`), which only the usage fetch refreshes, went stale between fetches and stood green and still in a band otherwise running in the rainbow. Its border follows, unless `borderColor` is set; the outline and the band's frame fade when the fullest segment is stale; a run-out warning stays red and fades as before. In the terminal a stale bar's cells and its percent take the colors, faded, and pulse.
- The README, redesigned: a hero in the reader's own theme, dark or light, and six highlights, each with its picture, in place of the reset chip section. The highlights' pictures are drawn by `design/readme/options.mjs` from the plugin's own builder and drawings, and its `--check` verifies them with the option pictures.

## [1.7.1] - 2026-11-26

### Changed

- The window's hover card (`windowPopup`) draws its `Resets:` line in the reset's time color under `resetColor: time`, as the band draws the reset beside the percent: blue when the reset is close, red when it is far off, by `timeRanges`, under the halo and faded when stale. Under `resetColor: plain` it stays plain.

## [1.7.0] - 2026-11-26

### Added

- The pace of each window, off by default. `pace` marks the 5-hour bar and every weekly bar with where an even use of the limit would stand now, the share of the window already gone: `tick` a still notch at that point, `stripes` the stretch between it and the fill (bright on the fill where the use is ahead of the pace, dim past it where it is behind), `both` the two, `projection` stripes from the fill to where the use lands at the reset. In the terminal the tick is `┃` and a striped cell `╍`; in the desktop app the stripes are drawn in the bar and striped dots are rings.
- `paceWarn` (`five_hour` or `all`): once a window's use so far would pass 100% before its reset, its reset gives way to the time it runs out, `out in 1h23m`, in red, with the pulse and the glow.
- `windowPopup`: in the desktop app, a card over a window's bar while the pointer is on it, with the percent used, the even pace, how far ahead of or behind it the use is, the projection, the run-out time and the reset.
- A reset chip, off by default: `resetChips` lists the limit resets you hold (`fable:2027-03-09,weekly:2026-12-10`: `five_hour`, `weekly`, `full` or `fable`, each with an optional day it expires), and one chip before everything else in the row counts them (`+2`), in the rainbow or one color (`resetChipColor`), with a halo (`resetChipGlow`) and the band's pulse (`resetChipPulse`). A reset past its day drops out of the count by itself. In the desktop app the pointer on the chip opens a card listing every reset, centered, the one that expires first on top: a title and each reset's name in the chip's rainbow, what the reset refills in the text color, and when it expires, colored by how close that is on the six range colors over 30 days (red when about to expire, blue with a month or more to go), with a gap after every title and sentence and a grey last line saying where to use them. The list is kept by hand, since the usage endpoint does not report resets, and the chip takes no click.
- `resetChipMotion` (`circle`, the default, `breathe` or `still`): whether the chip's rainbow turns once per pulse cycle, brightens in place, or holds still. Under `pulseMode: always` the chip moves in phase with the clock, so a redraw of the band never sets its rainbow back.
- A rainbow theme, off by default: `rainbow` paints everything the percents color (the window bars and dots, the context bar when colored by its percent, the percents, the resets colored by the time left, the button's ring, the borders and the outline) in the rainbow instead of the range colors: red, orangered, yellow, lime, blue and violet. `still` holds it, `breathe` brightens it with the pulse, `circle` runs it along the bars and the text and around the ring once per pulse cycle, in phase with the clock under `pulseMode: always`. Under `circle` a segment's border and the band's run their top edge right and their bottom edge left, and the outline is one line round the whole card, the rainbow following it, a whole number of rainbows to the lap, without a joint. A context bar split by category, a run-out warning, a stale segment, a border in `borderColor` and the pace tick keep their own colors. In the terminal the bar cells and the percents' characters take the colors in turn and pulse; `circle` breathes there.
- `scripts/benchmarking/headless.ps1 -Chips`: measures a band with the reset chip against the same band without it.
- The option pictures for `pace`, `paceWarn`, `windowPopup`, `resetChips`, `resetChipColor`, `resetChipGlow` and `rainbow`.

## [1.6.2] - 2026-11-26

### Fixed

- The outline in the desktop app on Windows, and the band moving under the mouse wheel. The outline was placed for 13 CSS pixels of padding above and below the band; the app pads its card by 10 there too, so the drawings stood 3 pixels past the card, the lines on its clipped edge, and a wheel tick over the band scrolled the row by those pixels, the top line out of the card. The outline now reaches across 10 pixels on both systems and runs along the card's own edge on every side, and the band has nothing to scroll.

## [1.6.1] - 2026-10-30

### Changed

- Releases tag themselves. When a pull request that adds a new `## [x.y.z]` section to this changelog is merged, the `Tag Release` workflow tags `vx.y.z` on that commit and publishes the GitHub release with the section as its notes; nothing is tagged by hand. A heading whose version `plugin.json` does not name fails before anything is tagged.

### Fixed

- The outline in the desktop app on macOS. Its lines were placed for the card's padding on Windows, 13 CSS pixels above and below the band; the Mac app pads it by 10, so they landed on the card's clipped edge, and the bottom one showed only under the bars, percents and resets, a row of separate underlines. The outline now reaches across the padding of the system it runs on, and every section is as tall as the row, so each one's stretch of the edges lands on the same line.

## [1.6.0] - 2026-10-19

### Added

- A glowing border. From 90% on, a segment sits in a rounded neon frame in its percent's range color, with the band's halo and pulse: under the default `pulseMode: responsive` it breathes with the band after a change and holds still in between, under `always` it never stops. In the desktop app the separator beside a frame gives way to a space; in the terminal, where the band is one row of cells, the rule's stretch above the framed segment is drawn `━` in the border's color and pulses with the row. A stale segment's border fades and holds still with it.
- An outline around the band's whole card in the desktop app, along the card's edges, in place of the segments' borders while it shows: `outline: single` in one color, the fullest segment's or `borderColor`; `outline: sections` with each section's stretch of the edges in its own segment's color, meeting halfway across the separators. It shows by the `border` rule, once any segment reaches `borderAt` (or always), and in the terminal it lights the whole rule the same way. Off by default.
- Seven options set them: `border` (`appear`, the default, from `borderAt`; `always`, at any percent; `off`), `borderAt` (90, where the red range starts), `borderScope` (`segment`, the default; `band`, one border around the row in its fullest segment's color; `none`), `outline` (`off`, the default, `single` or `sections`), `borderColor` (one `#RRGGBB` color for every border; empty colors each by its percent), `borderGlow` and `borderPulse`.
- The README's option pictures for `border`, `borderScope`, `borderColor` and `outline`.
- A documentation site, [ivanpavlak.github.io/NeonMeter](https://ivanpavlak.github.io/NeonMeter/docs/), built from `docs/` with GitHub Pages: install, configuration, every option at a glance, using it, how usage is fetched, known limitations, resource use and development, each a page of its own. The pages read on GitHub as they are, and a pull request that touches them builds the site.
- `everyChat` (on by default): the band shows in every open chat, side by side in the desktop app's split view included. Off, it shows in the chat a prompt was last sent in alone, and the others give it up within a minute.

### Changed

- The band shows in every chat of a desktop window. The desktop app draws each chat's band (seen on 2.42304.2 with Claude Code 2.1.299), so the "One band per desktop window" limitation is gone from the README ([anthropics/claude-code#99265](https://github.com/anthropics/claude-code/issues/99265)).
- While an outline shows, neither the segments nor the row draw a border of their own: the outline frames the whole band already.
- The README is short: what NeonMeter is, the picture, the install commands, one configuration example and links into the documentation, which holds everything it used to.
- In a narrow chat, a split view's pane say, the desktop band steps down until it fits instead of running off the card's edge, as the terminal's layouts do: the segment borders give way first, then the labels shorten (`5h`, `7d`, `Ctx`), then the resets lose their `in ` and the context its token count, then the fields go, and last the bars. Every picture shows its account at 93% of the context, so the Context segment now sits in its border in all of them.

## [1.5.0] - 2026-10-14

### Changed

- The button submits a prompt instead of compacting. A click sends `buttonPrompt` as if you had typed it, a turn of its own once the session is idle, so a click while Claude works runs it as soon as the turn ends. By default the prompt writes a handoff: `HANDOFF.md` in the project root, for a reader who has the repository but not the conversation, with the task, the state of the work (done and verified, done but not verified, in progress, not started, and what the working tree holds uncommitted), the decisions and why, the files and commands that matter, the open problems with their exact output, the next steps in order and the dead ends, as facts, specific and honest about what is not verified, free of secrets, and as short as it can be while complete; it reads an existing handoff first and keeps what is still true, commits nothing, and ends with the line to paste into the next session. The prompt is sent exactly as typed, a slash command included (`buttonPrompt: /compact` asks for what the 1.4 button did); whether the engine runs a slash command a plugin sends as a command, rather than reading it as text, is not confirmed in this release. The desktop's hover card names what the button does, from `buttonLabel`, else the built-in prompt's name or a custom prompt's first line.
- The `compact*` options are `button*`: `button` (`appear`, `always`, `off`), `buttonAt`, `buttonPosition`, `buttonGlow` and `buttonPulse`, with `buttonPrompt` and `buttonLabel` new. A saved `compactButton`, `compactAt`, `compactPosition`, `compactGlow` or `compactPulse` is no longer read: set the `button*` option again. The README's option pictures are renamed with them.

### Removed

- The button's direct compaction and its wait for a running turn to end: the engine queues the button's prompt itself. The Context segment still shows the context a compaction leaves at once, whether `/compact` was typed, sent by the button or run by the engine.

## [1.4.1] - 2026-10-07

### Fixed

- The compact button compacts in the desktop app. Its sessions refuse a plugin's direct compaction, so the button runs `/compact` there, as typed, and it still waits for a running turn to end.
- The Context segment shows the context a compaction leaves at once, after `/compact`, the button or an automatic compaction, instead of the count from before it until the next response.

### Changed

- The desktop's context card lists everything the app's own context panel lists: the window's fill as a title, the named categories in their colors, the system prompt, memory files, MCP server instructions and agents each on its own row instead of one Other row, then the autocompact buffer, the free space and the tools loaded on demand (`—` for their share, as they sit outside the window). The bar still groups those rows as Other.
- The README's option pictures show both hover cards: the full context card over the Context segment and the compact button's card naming what it does.

### Removed

- `compactPosition: outside-right` and `outside-left`. The desktop app clips the band to its card, so they drew the button where `end` and `start` do, a cell further out. `end` is the default now; a saved outside value reads as the default.

## [1.4.0] - 2026-10-07

### Added

- The context bar shows what fills the context, as the desktop app's own context indicator does, in neon: Messages in dodgerblue, System tools in orangered, MCP tools in darker green, Skills in yellow and everything else as Other in lime share the percent in proportion to their tokens, then the autocompact buffer follows in grey, without a glow. It is the engine's own breakdown, the one `/context` lists, estimated locally after each response. `contextBar` (`breakdown`, the default, or `percent`, the bar colored by its percent as before) and `contextColorsDark` / `contextColorsLight` set it.
- In the desktop app, the pointer over the Context segment opens a card with the breakdown, one row per category with its tokens and share of the window (`Messages: 25.5k, 2.6%`), in its color, glowing and pulsing with the band. `contextPopup` turns it off.
- A compact button: a neon ring of the context percent in its range colors that compacts the conversation on a click, as `/compact` does, or as soon as the turn ends when Claude is working. It appears from 75% of the context on, beside the row on the right. `compactButton` (`appear`, `always`, `off`), `compactAt`, `compactPosition` (`end`, `context`, `start`), `compactGlow` and `compactPulse` set it; the `pulse` and `glow` options off hold it still and crisp too. In the terminal it is a `◉` cell, clicked where the terminal reports clicks.
- A benchmark in `scripts/benchmarking/` that compares the desktop pulse of different versions of hooks/, on Windows: `headless.ps1` in headless Microsoft Edge, with a pixel comparison of the frames, and `inapp.ps1` in the desktop app itself, taking turns between versions with `-Repeat` (README, Development).

### Changed

- The install and uninstall scripts moved to `scripts/installation/windows/` and `scripts/installation/unix/`; the README's one-line install and uninstall commands use the new addresses. A copied command with the old address no longer works.

- The desktop pulse costs less and looks as it did in 1.3.2. A dot's halo was a blur of its own, one offscreen pass per dot on every frame; it is now a radial gradient through the exact profile of that blurred disc, passing through the blur's widths with the pulse, laid over the dots before it as the blur was, so a dot bar draws no blur at all. Live dots of one color share one animated paint, a drawing with nothing live (a 0% bar, a stale segment) carries no animation and is never drawn again, and the blurs that remain cover only their drawing's canvas. A frame differs from 1.3.2 by at most 8 of 255 in any channel, within the halos; the pulse keeps 1.3.2's smooth timing. In the desktop app under `pulseMode: always`, taking turns with 1.3.2 three times, the band with dots fell from 25.2% to 22% of a core and its GPU from 4.6% to 1.4%; with bars it stays at about 21%, and with the new context bar, card and compact button on, at about 1.3.2's cost (README, Resource use). The option pictures in the README are redrawn to match.

## [1.3.2] - 2026-10-07

### Fixed

- The desktop band's drawings sit on the labels' centre line again. The app centres each drawing on the middle of its own text, so the lift NeonMeter 1.3.0 gave them put the dots about 0.75 px, and the percents and colored resets about 2 px, above the labels beside them. The option pictures in the README are redrawn to match.

## [1.3.1] - 2026-10-06

### Fixed

- The README shows again in the GitHub Android app, which left it blank from 1.3.0 on: the "Every option at a glance" pictures sit under plain headings instead of collapsible sections.
- The README's install steps work in the desktop app. Its Code tab has no `/plugin` command: a message starting with `/plugin` reaches Claude as plain text and installs nothing. The README now gives a message to paste into the Code tab, which runs `claude plugin marketplace add` and `claude plugin install` through the tab's own copy of Claude Code, so it works even when `claude` is not on your PATH.

### Added

- A contents list at the top of the README, under the hero image, linking to every section.

### Changed

- The README's sections are reordered: Install and Configuration come right after the introduction, then Using it, The color scheme and the option pictures.
- The marketplace install is the one way to use NeonMeter, in the terminal and the desktop app alike. A clone is for development only, loaded for one session with `claude --plugin-dir`. The README no longer shows listing a clone in `CLAUDE_CODE_PLUGIN_DIRS` of `~/.claude/settings.json`: every session then loaded a second copy next to the installed one, and that copy ignored your options, because they are saved under `neonmeter@neonmeter` and a folder-loaded copy reads `neonmeter`. If you added such an entry, remove it and start a new session.

## [1.3.0] - 2026-10-06

### Added

- The `weeklyReset` option. `countdown`, the default, shows the time left until a weekly limit resets, as the 5-hour window does (`in 2d15h`, then `in 8h50m`); `clock` shows the day and time it resets (`Thu 14:05`), as before 1.3.0. It applies to the all-models week and to every per-model limit such as `Fable`, so the Weekly rotation keeps its bars still.
- The `fiveHourReset` option. `countdown`, the default, is the time left as before (`in 3h13m`); `clock` shows the time the window resets (`14:05`), without the day, since it falls within five hours.
- The `resetColor` option. `plain`, the default, keeps the reset in the text color; `time` colors it by how much of its window is still to run, measured against the window's length (5 hours, 7 days) and drawn on the same six colors as the percents. A reset that is close is blue and one far off red, whatever the percent used, so the all-models week and a per-model limit that reset together share a color. It pulses with the percents, glows in the desktop app and fades when the reading is stale; under the responsive pulse a reset moving into the next range is a change, the minutes in between are not.
- The `timeRanges` option: where each of the six time colors starts, as the share of the window still to run, written like `ranges`. The default, `"17,33,50,67,83"`, splits every window into six even steps, about 50 minutes of a 5-hour window and 1.2 days of a week per color; the percents keep `ranges`.
- Both reset options change the widest layout only; narrower layouts keep counting down for every window, as they did, because a clock time does not fit their field.
- An "Every option at a glance" section in the README: one small picture per option, its values as the desktop and the terminal band draw them, on your GitHub theme, each in a collapsible section. `node design/readme/options.mjs` draws them from the plugin's code; CI checks they are current. Every band in the README's pictures now sits in its box, the terminal's with its rule and prompt and the desktop app's rounded, and the graphics' background and captions follow your system's light or dark theme, black on white or white on black; only the boxes keep the theme they show.

### Changed

- The weekly limits show the time until they reset, `in 3d4h`, the way the 5-hour window does, instead of the day and time, `Thu 14:05`. Set `weeklyReset` to `clock` for the day and time.

### Fixed

- In the desktop app the bars, dots and percents sat about 2 px below the labels beside them: each drawing was centered on its own canvas, while the app's text sits above the middle of the row. They are now drawn on the labels' centre line, so the whole row reads as one straight line.

## [1.2.1] - 2026-10-05

### Fixed

- A per-model weekly limit (`Fable`) went stale during a conversation and only caught up once the session fell idle. Claude Code hands the band the 5-hour and all-models windows after every reply, and each of those readings counted as fresh enough to skip the usage fetch, which is the only source of the per-model windows; with a reply every few seconds the fetch never ran. The fetch now runs once per `pollSeconds` whatever the engine reports, and the per-model window shows the endpoint's newest figure within a period of the reply that moved it.
- A per-model window the fetch has not refreshed in twice `pollSeconds` now fades and freezes on its own (and is marked `~` on the narrow tiers) while the rest of the band stays live, instead of looking as fresh as the windows Claude Code just reported. The stored reading records when its per-model windows were fetched.
- The weekly reset time rounds to the minute. The endpoint stamps a per-model reset a few milliseconds before the hour, such as 23:59:59.975, which the band truncated to `Wed 23:59` while `/usage` showed Thursday midnight; it now reads `Thu 00:00`.

## [1.2.0] - 2026-10-05

### Added

- The `pulseMode` option. `responsive`, the new default, pulses the band each time a value changes (a percent, the context, the reading going stale or coming back, the first reading arriving) and holds the glow still otherwise; the first drawing of a session and a turn of the Weekly rotation are no change. `always` is the pulse of 1.1.1, which never stops.
- The `pulseCount` option, 1 to 20 and 3 by default: how many cycles the responsive pulse runs after each change. The whole band pulses together, in phase, on both surfaces.
- A Resource use section at the bottom of the README with the measured cost of each mode and how it was measured.

### Changed

- The pulse no longer runs all the time by default. The desktop app draws each bar and percent as an image, and an animated image is drawn again on every display frame, so the never-ending pulse kept about a third of a CPU core and 7% of the GPU busy for as long as the band was on screen. Under `responsive` the band costs what a still band costs between changes. The breath itself, its glow and its 800 ms cycle are unchanged; set `"pulseMode":"always"` to keep it going.

## [1.1.1] - 2026-10-05

### Changed

- The README's Configuration section shows how to set every option: `claude plugin configure neonmeter@neonmeter --values-stdin` from any shell (how to write numbers, true/false and lists, how to check and reset, the Windows PowerShell 5.1 encoding step), `/plugin` in a terminal session, `--config` at install time, a table of common setups, every option at its default, and where the options are stored.

### Fixed

- The Weekly segment could stop taking turns with the per-model limits (Fable) for a minute or more, in every look and on both surfaces. When a session started, or the plugin reloaded, as it does whenever an option changes, the windows Claude Code reports, which carry only the all-models week, replaced the stored reading for every open session, and the fetch that brings the per-model limits back was skipped because that reading looked fresh. A session start now keeps the per-model limits and a spend limit from the stored reading, as the reading after each response already did.
- `segments`, `colorsDark` and `colorsLight` set through `claude plugin configure` or `/plugin` took no effect. Claude Code stores a list option as comma-separated text, which NeonMeter did not read, so the band kept the default segments and colors (the colors with a "not valid" line in the debug log). Both comma-separated text and a list now work.

## [1.1.0] - 2026-10-05

### Added

- The `layout` option. `single` draws one segment across the whole row and takes turns, `rotateSeconds` each: 5-hour, Weekly, each per-model weekly limit, the spend limit when the account has one, and Context, in the order of `segments`. It works with every bar style: ramp and level coloring, the terminal's cells, the desktop's smooth bars and dots. `all`, the default, is the row as before.
- `uninstall.sh` and `uninstall.ps1`: remove the plugin, its marketplace, the folders Claude Code can leave behind and NeonMeter's settings, and nothing else. A marketplace named `neonmeter` from another source stays, and so does `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS` while another plugin may use hooks modules.
- `install.sh` and `install.ps1`: one command adds the marketplace, installs or updates the plugin and sets `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1` in the `env` block of `~/.claude/settings.json` when it is not set. They stop with the right update command when `claude` is older than 2.1.286, reinstall an install whose recorded files are missing, check the install afterwards, keep the previous settings as `settings.json.neonmeter.bak` (never over a backup of yours), write `settings.json` back in the same two-space format Claude Code uses (Windows PowerShell 5.1 would otherwise re-indent the whole file), and under `irm | iex` never close the calling shell.
- `design/readme/rows.mjs` writes the README's terminal rows from the plugin's own builder; `--check` verifies them.
- The `release` workflow publishes the GitHub release of every `v*` tag with that version's `CHANGELOG.md` section as its notes, after checking the tag against both manifests. `master` is protected by a ruleset kept in `.github/rulesets/` (pull request, code owner review, a green `plugin` check, linear history); the repository admin bypasses it.

### Changed

- `barColoring` defaults to `level`: every filled cell takes the color of its segment's percent. `ramp`, the previous default, stays one setting away. The README's graphics show level bars first, then ramp bars, then dots in level and in ramp coloring.
- The README leads with the official install: `/plugin install neonmeter --marketplace IvanPavlak/NeonMeter` in a session, or `claude plugin marketplace add` and `claude plugin install` from a shell, and the desktop app's **+** › **Plugins**. The scripts are optional. It names every requirement (Claude Code 2.1.286 or newer; on 2.1.286 the hooks-modules variable, which 2.1.287 and later ignore), how to uninstall, and what to check when the band does not appear.
- The README explains what the context number is: the last request's input, measured by Claude Code after each turn, which is why it can trail Claude Code's own indicator.
- The README's graphics show the single layout on the desktop and in the terminal, taking turns through every segment, and the terminal graphic shows every look the desktop one does: level coloring, ramp coloring and dotted cells in either coloring. Both group their examples by layout under each theme.

### Fixed

- The README's terminal illustration no longer runs out of its panels on phones: each monospace line is pinned to its cell width, so a fallback font wider than Cascadia Mono (Android's) is fitted instead of overflowing.
- The README's illustrations no longer keep the browser's CPU busy. They carried the band's 800 ms pulse as SVG animations, and a browser rasterizes a whole SVG image again in software whenever any value in it changes, so an open README cost Firefox four to seven CPU cores. The drawings now hold still, with the glow and the 5-second Weekly rotation kept; they cost nothing between turns.

## [1.0.0] - 2026-10-04

The first release.

### Added

- The NeonMeter band above the prompt, on the terminal and in the desktop app's Code tab: 5-hour and weekly rate-limit windows with reset times, a spend limit when the account reports one, and the session's context fill, drawn edge to edge in six neon ranges with an 8-frame pulse that blends every live cell and percent toward white.
- In the terminal, four layouts chosen by fit (full, compact, narrow, micro) so the row always fits the prompt area, under a rule in the input box's border color, clear of Claude Code's own collapse button.
- In the desktop app, full labels with bars and percents drawn as vectors that glow: every filled dot, bar and percent sits on a blurred halo of its own color, the design's `text-shadow`, which widens with the pulse. Bars are smooth with rounded ends (the default) or a row of dots. The pulse is an animation inside each drawing, so the band redraws only when its data changes.
- The Weekly segment takes turns between every weekly limit the account reports: the all-models week, then one per model (today `Fable`), each with its own percent, range color and reset time, read from the usage endpoint's `limits` list so a per-model limit added later joins by itself.
- Usage fetched through the engine's own HTTP call with the account credential attached by Claude Code, plus the windows the engine reports after each response. Every open session shares one fetch schedule and the latest reading through the plugin store, so the account's endpoint rate limit is not exhausted; a 429 doubles the shared wait, up to 30 minutes. A failed fetch or a reading older than twice the poll interval is marked stale with its age; the last reading is cached so a new session shows it at once.
- The desktop band follows the desktop app's light or dark appearance by itself: the app's own theme setting and, when the app follows the system, the operating system's appearance (the Windows apps theme, macOS's interface style, the GNOME color scheme), checked every minute. Labels, separators and empty cells on the desktop are Claude Code theme colors, painted for either appearance.
- The terminal band's Client is keyed by the session, so sessions drawn by one renderer never share an instance. (The desktop app itself shows one band per window; see the README's known limitations.)
- Ramp coloring runs the filled part of a bar through every range from the first up to the percent's, in equal stretches, so a bar always ends in its percent's color and shows every range below it; a 69% bar is blue, lime and darker green. (The design canvas colored cells by their position along the whole bar, which left the upper ranges a sliver wide.)
- Options: `barColoring`, `desktopBars`, `glow`, `pulse`, `pulseMs`, `segments`, `pollSeconds`, `theme`, `desktopTheme`, `ranges`, `colorsDark`, `colorsLight`, `glyph` and `rotateSeconds`. Every default is the approved design; an invalid value keeps its default and is logged once.
- The repository is its own plugin marketplace (`.claude-plugin/marketplace.json`): `claude plugin marketplace add IvanPavlak/NeonMeter` and `claude plugin install neonmeter@neonmeter` install it, `claude plugin update` updates it, and the options are configured through `/plugin`.
- The approved design canvas under `design/`, matching the shipped defaults, with a playground, the palette and every state on both themes.
- Tests against the engine's own test kit, including all fifty golden rows of the design specification, and a CI workflow that validates and tests on every push against a pinned Claude Code release.

[Unreleased]: https://github.com/IvanPavlak/NeonMeter/compare/v1.10.1...HEAD
[1.10.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/IvanPavlak/NeonMeter/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.3.2...v1.4.0
[1.3.2]: https://github.com/IvanPavlak/NeonMeter/compare/v1.3.1...v1.3.2
[1.3.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/IvanPavlak/NeonMeter/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/IvanPavlak/NeonMeter/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/IvanPavlak/NeonMeter/releases/tag/v1.0.0
