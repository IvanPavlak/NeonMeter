import { describe, expect, test } from 'claude-code/testing'

import type { BandInput } from '../hooks/builder'
import { band, flexRow, rainbowOf, textOf as textOfSpans, THEMES } from '../hooks/builder'
import type { DesktopOptions, Rainbow } from '../hooks/drawings'
import { buttonSvg, contextRowSvg, dotBarSvg, frameCapSvg, frameEdgesSvg, GLOW, outlineCapSvg, outlineEdgesSvg, OUTLINE_INSET, OUTLINE_RADIUS, outlineRingSvg, pctSvg, RAINBOW_PERIOD, smoothBarSvg } from '../hooks/drawings'
import { mix } from '../hooks/color'
import { fadedOptions } from '../hooks/desktop'
import { parseOptions } from '../hooks/register'
import { FAIL, mountBand, ok, setup, spansOf, start, usageBody } from './kit'

// The rainbow theme (`rainbow`): everything the percents color is painted in
// the rainbow instead, held still, breathing with the pulse or running with
// it. Off by default, and the golden rows pin that the default row is
// unchanged.

const T = THEMES.dark
const COLORS = rainbowOf('dark')
const base: DesktopOptions = { pulse: true, pulseMs: 800, pulseMode: 'always', burst: { gen: 0, elapsedMs: 0, totalMs: 0 }, glow: true, palette: T, dotCount: 20 }
const with_ = (motion: Rainbow['motion'], more: Partial<DesktopOptions> = {}): DesktopOptions => ({ ...base, rainbow: { colors: COLORS, motion }, ...more })

const input = (more: Partial<BandInput> = {}): BandInput => ({
  auth: true,
  loading: false,
  stale: false,
  staleAge: '',
  windows: [
    { kind: 'five_hour', pct: 62, resetMin: 165 },
    { kind: 'seven_day', pct: 30, resetMin: 4536, resetAs: 'countdown' },
  ],
  ctx: { pct: 80, tokens: 160000, window: 200000 },
  segments: ['five_hour', 'seven_day', 'context'],
  ...more,
})

const bar = flexRow(input(), 'dark', 'level')!.segments[0]!.bar!
const animations = (svg: string) => svg.split('<animate').length - 1

test('the option is off by default and takes only its own values', () => {
  expect(parseOptions({}).parsed.rainbow).toBe('off')
  for (const value of ['still', 'breathe', 'circle'] as const) expect(parseOptions({ rainbow: value }).parsed.rainbow).toBe(value)
  expect(parseOptions({ rainbow: 'on' }).parsed.rainbow).toBe('off')
})

test('the rainbow is the range colors from red to blue without the second green, then violet', () => {
  expect(COLORS).toEqual(['#FF073A', '#FF5F1F', '#FFF01F', '#39FF14', '#1E90FF', '#B24BFF'])
})

describe('desktop', () => {
  test('off, a bar is drawn as ever', () => {
    expect(smoothBarSvg(bar, base)).not.toContain('id="rb"')
  })

  test('a bar takes the one paint: the colors and the first again, repeating along the bar', () => {
    const svg = smoothBarSvg(bar, with_('still'))
    expect(svg).toContain(`<linearGradient id="rb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${RAINBOW_PERIOD}" y2="0" spreadMethod="repeat">`)
    // Seven stops: six colors, then the first again, so a repeat has no seam.
    const stops = [...svg.matchAll(/<stop offset="[\d.]+" stop-color="(#[0-9A-F]{6})"/g)].map(m => m[1])
    expect(stops).toEqual([...COLORS, COLORS[0]])
    expect(svg).toContain('data-role="slice" x="12.00"')
    expect(svg).toMatch(/data-role="slice"[^>]*fill="url\(#rb\)"/)
    // The halo is the same paint, so it is a rainbow too.
    expect(svg).toMatch(/data-role="slice-halo"[^>]*fill="url\(#rb\)"/)
  })

  test('still holds it: no animation at all, whatever the pulse', () => {
    for (const svg of [smoothBarSvg(bar, with_('still')), pctSvg({ text: '62%', color: '#00D45A', live: true }, with_('still')), buttonSvg(bar, with_('still'))]) expect(animations(svg)).toBe(0)
  })

  test('breathe brightens every stop with the pulse and widens the halo; nothing runs', () => {
    const svg = smoothBarSvg(bar, with_('breathe'))
    expect(svg.split('attributeName="stop-color"').length - 1).toBe(7)
    expect(svg).not.toContain('animateTransform')
    expect(svg).toContain('attributeName="stdDeviation"')
  })

  test('circle runs the bar and the text one period per cycle, and turns the ring once per cycle', () => {
    const run = `<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="${RAINBOW_PERIOD} 0" dur="800ms" repeatCount="indefinite"/>`
    expect(smoothBarSvg(bar, with_('circle'))).toContain(run)
    expect(pctSvg({ text: '62%', color: '#00D45A', live: true }, with_('circle'))).toContain(run)
    expect(buttonSvg(bar, with_('circle'))).toContain('<animateTransform attributeName="gradientTransform" type="rotate" from="0 15 15" to="360 15 15" dur="800ms" repeatCount="indefinite"/>')
    // The colors themselves hold: the stops do not brighten while they run.
    expect(smoothBarSvg(bar, with_('circle'))).not.toContain('attributeName="stop-color"')
  })

  test('given the clock, a rainbow that never stops is in phase with it, so a band drawn again carries on', () => {
    const at = (nowMs: number) => smoothBarSvg(bar, with_('circle', { nowMs }))
    expect(at(10 * 800 + 250)).toContain('dur="800ms" begin="-250ms" repeatCount="indefinite"')
    expect(at(11 * 800 + 250)).toBe(at(10 * 800 + 250))
  })

  test('under the responsive pulse it runs for the burst and lies still between changes', () => {
    const responsive = with_('circle', { pulseMode: 'responsive' })
    expect(animations(smoothBarSvg(bar, responsive))).toBe(0)
    expect(smoothBarSvg(bar, { ...responsive, burst: { gen: 2, elapsedMs: 100, totalMs: 2400 } })).toContain('begin="-100ms" repeatDur="2400ms"')
  })

  test('dots take the same paint, and their halos are one blurred copy of them', () => {
    const dots = flexRow(input(), 'dark', 'level', 20)!.segments[0]!.dots!
    const svg = dotBarSvg(dots, with_('circle'))
    const filled = dots.filter(d => d.live).length
    expect(svg.split('data-role="dot" ').length - 1).toBe(dots.length)
    expect(svg.split('fill="url(#rb)"').length - 1).toBe(2 * filled)
    expect(svg.split('<filter').length - 1).toBe(2)
    expect(dotBarSvg(dots, with_('circle', { glow: false }))).not.toContain('<filter')
  })

  test('a drawing with nothing live keeps its own colors: the rainbow is for what is live', () => {
    const stale = flexRow(input({ stale: true, staleAge: '5m' }), 'dark', 'level')!.segments[0]!.bar!
    expect(smoothBarSvg(stale, with_('circle'))).not.toContain('id="rb"')
  })

  test('a stale segment in the rainbow is built as a fresh one and marked, so it takes the rainbow faded and moves with the rest', () => {
    const rainbow = { colors: COLORS, still: false }
    // The Fable window alone is old, as when the fetch that reports it is behind: the window beside it stays fresh.
    const windows = [
      { kind: 'five_hour' as const, pct: 62, resetMin: 165 },
      { kind: 'seven_day' as const, pct: 50, resetMin: 4536, resetAs: 'countdown' as const, label: { full: 'Fable', short: 'Fab' }, stale: true },
    ]
    const row = flexRow(input({ windows, rainbow, resetColor: 'time', border: { show: 'always', at: 90, scope: 'segment' } }), 'dark', 'level', 20)!
    const [five, fable] = row.segments
    expect([five!.faded ?? false, fable!.faded ?? false]).toEqual([false, true])
    // Live and in its full range color, as the fresh segment beside it: the fade is the paint's.
    expect(fable!.pct.live).toBe(true)
    expect(fable!.bar!.filter(sl => sl.live).length).toBe(1)
    expect(fable!.dots!.some(d => d.live)).toBe(true)
    expect(fable!.extraSpan!.live).toBe(true)
    expect(fable!.frame).toEqual({ color: T.ramp[1], live: true })
    // Without the rainbow it is the faded, still segment it always was.
    const plain = flexRow(input({ windows, resetColor: 'time' }), 'dark', 'level')!.segments[1]!
    expect(plain.faded).toBeUndefined()
    expect(plain.pct.live).toBeUndefined()
    // Its paint: the same six colors, each faded toward the ground as a stale range color is.
    const dim = fadedOptions(with_('circle'))
    expect(dim.rainbow!.colors).toEqual(COLORS.map(c => mix(c, T.bg, 0.45)))
    expect(dim.rainbow!.motion).toBe('circle')
    const svg = smoothBarSvg(fable!.bar!, dim)
    expect(svg).toMatch(/data-role="slice"[^>]*fill="url\(#rb\)"/)
    expect(svg).toContain(`stop-color="${mix(COLORS[0]!, T.bg, 0.45)}"`)
    expect(svg).toContain('animateTransform')
    // Off, there is nothing to fade.
    expect(fadedOptions(base)).toBe(base)
  })

  test('what stays out of the rainbow on a stale segment fades as ever: a projection past the fill, a run-out warning', () => {
    const rainbow = { colors: COLORS, still: false }
    // 62% of the 5-hour window with 165 of its 300 minutes to run: ahead of the pace, so it projects past 100% and warns.
    const stale = { stale: true, staleAge: '5m', pace: 'projection' as const, paceWarn: 'all' as const }
    const was = flexRow(input(stale), 'dark', 'level', 20)!.segments[0]!
    const now = flexRow(input({ ...stale, rainbow }), 'dark', 'level', 20)!.segments[0]!
    // The filled dots are live, for the rainbow; the rings of the projection are the stale bar's own, faded and still.
    const rings = now.dots!.map((d, i) => ({ d, i })).filter(({ d }) => d.hollow)
    expect(rings.length).toBeGreaterThan(0)
    for (const { d, i } of rings) expect(d).toEqual(was.dots![i]!)
    expect(rings.every(({ d }) => !d.live)).toBe(true)
    expect(now.dots!.filter(d => d.live).length).toBe(was.dots!.filter(d => !d.hollow && d.color !== T.track).length)
    // The warning keeps its red, faded and still, as on the stale row without the rainbow.
    expect(now.warns).toBe(true)
    expect(now.extraSpan).toEqual(was.extraSpan!)
    expect(now.extraSpan!.live).toBeUndefined()
    expect(now.extraSpan!.color).toBe(mix(T.ramp[5]!, T.bg, 0.45))
  })

  test('a frame in the one color set stays out of the rainbow, so a stale one fades and holds still as ever', () => {
    const rainbow = { colors: COLORS, still: false }
    const border = { show: 'always' as const, at: 90, scope: 'segment' as const, color: '#FF073A' }
    const seg = flexRow(input({ stale: true, staleAge: '5m', rainbow, border }), 'dark', 'level')!.segments[0]!
    expect(seg.faded).toBe(true)
    expect(seg.frame).toEqual({ color: mix('#FF073A', T.bg, 0.45), live: false })
  })

  test('the outline and the frame of the band fade with the fullest segment when it is stale', () => {
    const rainbow = { colors: COLORS, still: false }
    // The context, never stale, at 20%: the 5-hour window at 62% is the fullest.
    const ctx = { pct: 20, tokens: 40000, window: 200000 }
    const outlined = flexRow(input({ stale: true, staleAge: '5m', ctx, rainbow, border: { show: 'always', at: 90, scope: 'segment', outline: 'single' } }), 'dark', 'level')!
    expect(outlined.fadedFrame).toBe(true)
    expect(outlined.outline!.every(f => f.live)).toBe(true)
    const banded = flexRow(input({ stale: true, staleAge: '5m', ctx, rainbow, border: { show: 'always', at: 90, scope: 'band' } }), 'dark', 'level')!
    expect(banded.fadedFrame).toBe(true)
    expect(banded.frame!.live).toBe(true)
    // Fresh, or with the fresh context the fullest, nothing fades.
    expect(flexRow(input({ ctx, rainbow, border: { show: 'always', at: 90, scope: 'band' } }), 'dark', 'level')!.fadedFrame).toBeUndefined()
    expect(flexRow(input({ stale: true, staleAge: '5m', rainbow, border: { show: 'always', at: 90, scope: 'band' } }), 'dark', 'level')!.fadedFrame).toBeUndefined()
  })

  test('a bar split by category and a run-out warning are marked, so the band leaves them their own colors', () => {
    const parts = { messages: 100000, systemTools: 20000, mcpTools: 20000, skills: 10000, other: 10000, buffer: 20000 }
    const row = flexRow(input({ contextBar: 'breakdown', ctx: { pct: 80, tokens: 160000, window: 200000, parts }, paceWarn: 'five_hour' }), 'dark', 'level')!
    expect(row.segments.map(s => s.split ?? false)).toEqual([false, false, true])
    expect(row.segments.map(s => s.warns ?? false)).toEqual([true, false, false])
  })

  test('a frame runs the whole rainbow along each edge and ends where it began, so stretches of any width meet without a seam', () => {
    const frame = { color: '#00D45A', live: true }
    const still = frameEdgesSvg(frame, with_('still'))
    expect(still).toContain('<linearGradient id="rbt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0" spreadMethod="repeat">')
    expect(still).toContain('stroke="url(#rbt)"')
    expect(still).toContain('stroke="url(#rbb)"')
    expect(animations(still)).toBe(0)
    // Held still, every end is the first color, and so are the caps.
    expect(frameCapSvg('left', frame, with_('still'))).toContain(`stroke="${COLORS[0]}"`)
    // An outline's separator stretch is one run too, not two halves.
    const sep = outlineEdgesSvg(frame, 60, with_('still'), { color: '#1E90FF', live: true })
    expect(sep.split('data-role="frame"').length - 1).toBe(2)
  })

  test('circle goes round the frame: the top edge runs right, the bottom left, by one stretch per cycle, and the caps follow', () => {
    const frame = { color: '#00D45A', live: true }
    const edges = frameEdgesSvg(frame, with_('circle'))
    expect(edges).toContain('type="translate" from="0 0" to="100 0" dur="800ms" repeatCount="indefinite"')
    expect(edges).toContain('type="translate" from="0 0" to="-100 0" dur="800ms" repeatCount="indefinite"')
    // The halo still breathes: its opacity is the last step of its filter, from rest to peak and back, so the halo is one layer.
    const alpha = (a: number) => `1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${a} 0`
    expect(edges).toContain(`<feColorMatrix type="matrix" values="${alpha(GLOW.restHalo)}"><animate attributeName="values" values="${alpha(GLOW.restHalo)};${alpha(GLOW.peakHalo)};${alpha(GLOW.restHalo)}"`)
    expect(edges).not.toContain(' opacity="')
    const loop = [...COLORS, COLORS[0]]
    for (const cap of [frameCapSvg('right', frame, with_('circle')), outlineCapSvg('left', frame, 60, with_('circle'))]) {
      expect(cap).toContain('stroke="url(#rbc)"')
      // The end of a top edge runs back through the rainbow, that of a bottom edge forward.
      expect(cap).toContain(`<stop offset="0" stop-color="${COLORS[0]}"><animate attributeName="stop-color" values="${[...loop].reverse().join(';')}" dur="800ms" repeatCount="indefinite"/>`)
      expect(cap).toContain(`<stop offset="1" stop-color="${COLORS[0]}"><animate attributeName="stop-color" values="${loop.join(';')}" dur="800ms" repeatCount="indefinite"/>`)
    }
  })

  test('the outline is one drawing: the rainbow follows the line round, a whole number of rainbows to the lap', () => {
    const svg = outlineRingSvg(1350, 69, with_('circle'))
    // The same line four times, each part clipped to its stretch of the lap and painted along it.
    expect(svg.split('data-role="ring-outline"').length - 1).toBe(4)
    expect(svg.split('<linearGradient').length - 1).toBe(4)
    const moves = [...svg.matchAll(/type="translate" from="0 0" to="(-?[\d.]+) (-?[\d.]+)"/g)].map(m => [Number(m[1]), Number(m[2])])
    const period = moves[0]![0]!
    // Right along the top, down the right end, left along the bottom, up the left end: once round.
    expect(moves).toEqual([[period, 0], [0, period], [-period, 0], [0, -period]])
    // The lap, along straight runs, holds a whole number of rainbows, so the line closes on itself.
    const lap = 2 * (1350 - 2 * OUTLINE_INSET - 2 * Math.min(OUTLINE_RADIUS, (69 - 2 * OUTLINE_INSET) / 2)) + 2 * (69 - 2 * OUTLINE_INSET)
    expect(Math.abs(lap / period - Math.round(lap / period))).toBeLessThan(1e-3)
    // Held still it has no animation; the app stretches it to the band, corners and all.
    expect(animations(outlineRingSvg(1350, 69, with_('still')))).toBe(0)
    expect(svg).toContain('preserveAspectRatio="none"')
  })

  test('a card line in the rainbow runs the colors once across its text, which sits in the middle of its drawing', () => {
    const row = { key: 't', text: '2 limit resets available', color: COLORS[0]!, live: false, halo: true, dot: false, rainbow: COLORS, center: 44, strong: true } as const
    const svg = contextRowSvg(row, base)
    expect(svg).toContain('<linearGradient id="rw"')
    expect(svg.split('<stop ').length - 1).toBe(6)
    expect(svg).toMatch(/data-role="row"[^>]*text-anchor="middle"[^>]*fill="url\(#rw\)"/)
    expect(animations(svg)).toBe(0)
    // A gap is the same width with nothing in it; a plain line the same width too.
    const width = (s: string) => /width="(\d+)"/.exec(s)![1]
    expect(width(contextRowSvg({ ...row, text: '', gap: true }, base))).toBe(width(svg))
    expect(width(contextRowSvg({ key: 'p', text: 'short', color: '#FFFFFF', live: false, halo: false, dot: false, center: 44 }, base))).toBe(width(svg))
  })
})

describe('the desktop band of a stale reading', () => {
  const FADED = mix(COLORS[0]!, T.bg, 0.45)
  const sources = async (ui: Awaited<ReturnType<typeof mountBand>>) => (await ui.findAll({ type: 'Svg' })).map(s => String(s.props.source))
  // A reading the fetch could not refresh: both windows stale, the context fresh.
  const staleBand = async ($: Parameters<typeof start>[0], on: Parameters<typeof setup>[0]) => {
    const world = setup(on, { response: ok(usageBody(92, 21)) })
    await start($, world)
    world.response = FAIL
    await world.clock.advance(60_000)
    return mountBand($, 'desktop', 120)
  }

  test('its bars, percents and segment frames are in the faded rainbow, and move', { options: { rainbow: 'circle', pulseMode: 'always', border: 'always' } }, async ($, on) => {
    const ui = await staleBand($, on)
    const all = await sources(ui)
    const bars = all.filter(src => src.includes('data-role="slice"'))
    // The two stale windows' bars in the faded rainbow, running; the fresh context's in the rainbow itself.
    const faded = bars.filter(src => src.includes(`stop-color="${FADED}"`))
    expect(faded.length).toBe(2)
    for (const src of faded) {
      expect(src).toMatch(/data-role="slice"[^>]*fill="url\(#rb\)"/)
      expect(src).toContain('animateTransform')
      expect(src).not.toContain(`stop-color="${COLORS[0]}"`)
    }
    expect(bars.filter(src => src.includes(`stop-color="${COLORS[0]}"`)).length).toBe(1)
    // Their percents too.
    expect(all.filter(src => src.includes('data-role="pct"') && src.includes(`stop-color="${FADED}"`)).length).toBe(2)
    // And their frames: the edges of two in the faded rainbow, of the context's in the rainbow itself.
    const edges = all.filter(src => src.includes('data-role="frame"') && src.includes('id="rbt"'))
    expect(edges.filter(src => src.includes(`stop-color="${FADED}"`)).length).toBe(2)
    expect(edges.filter(src => src.includes(`stop-color="${COLORS[0]}"`)).length).toBe(1)
    await ui.unmount()
  })

  test('without the rainbow it is faded and still, in its range colors, as ever', { options: { pulseMode: 'always', border: 'always' } }, async ($, on) => {
    const ui = await staleBand($, on)
    const bars = (await sources(ui)).filter(src => src.includes('data-role="slice"'))
    expect(bars.some(src => src.includes('id="rb"'))).toBe(false)
    expect(bars.filter(src => src.includes(`fill="${mix(T.ramp[5]!, T.bg, 0.45)}"`) && !src.includes('<animate')).length).toBe(1)
    await ui.unmount()
  })

  test('the outline is in the faded rainbow when the fullest segment is stale', { options: { rainbow: 'circle', pulseMode: 'always', border: 'always', outline: 'single' } }, async ($, on) => {
    const ui = await staleBand($, on)
    const ring = (await sources(ui)).filter(src => src.includes('data-role="ring-outline"'))
    expect(ring.length).toBe(1)
    expect(ring[0]).toContain(`stop-color="${FADED}"`)
    expect(ring[0]).not.toContain(`stop-color="${COLORS[0]}"`)
    expect(ring[0]).toContain('animateTransform')
    await ui.unmount()
  })

  test('the frame of the band too', { options: { rainbow: 'circle', pulseMode: 'always', border: 'always', borderScope: 'band' } }, async ($, on) => {
    const ui = await staleBand($, on)
    const edges = (await sources(ui)).filter(src => src.includes('data-role="frame"') && src.includes('id="rbt"'))
    expect(edges.length).toBe(1)
    expect(edges[0]).toContain(`stop-color="${FADED}"`)
    expect(edges[0]).not.toContain(`stop-color="${COLORS[0]}"`)
    await ui.unmount()
  })
})

describe('terminal', () => {
  test('the bar cells and the percent characters take the colors in turn, live; still holds them', () => {
    const colors = COLORS
    const row = band(input({ rainbow: { colors, still: false } }), 120, 'dark', 'level')!
    expect(textOfSpans(row.spans)).toBe(textOfSpans(band(input(), 120, 'dark', 'level')!.spans))
    const first = row.spans.findIndex(s => s.text === '━' && s.live)
    expect(row.spans.slice(first, first + 7).map(s => s.color)).toEqual([...colors, colors[0]])
    const pct = row.spans.filter(s => ['6', '2', '%'].includes(s.text)).slice(0, 3)
    expect(pct.map(s => [s.text, s.color, s.bold, s.live])).toEqual([['6', colors[0], true, true], ['2', colors[1], true, true], ['%', colors[2], true, true]])
    const still = band(input({ rainbow: { colors, still: true } }), 120, 'dark', 'level')!
    expect(still.spans.filter(s => s.text === '━' && s.color !== T.track).every(s => !s.live)).toBe(true)
  })

  test('a stale bar and its percent take the colors too, faded, and pulse with the rest', () => {
    const colors = COLORS
    const dim = colors.map(c => mix(c, T.bg, 0.45))
    const row = band(input({ stale: true, staleAge: '5m', rainbow: { colors, still: false } }), 120, 'dark', 'level')!
    const first = row.spans.findIndex(s => s.text === '━' && s.live)
    expect(row.spans.slice(first, first + 6).map(s => s.color)).toEqual(dim)
    const pct = row.spans.filter(s => ['6', '2', '%'].includes(s.text)).slice(0, 3)
    expect(pct.map(s => [s.text, s.color, s.live])).toEqual([['6', dim[0], true], ['2', dim[1], true], ['%', dim[2], true]])
  })

  test('the option reaches the band the engine draws', { options: { rainbow: 'breathe' } }, async ($, on) => {
    const world = setup(on)
    await start($, world)

    const ui = await mountBand($, 'terminal', 120)
    const cells = (await spansOf(ui)).filter(s => s.text === '━' && s.live)
    expect(cells.slice(0, 6).map(s => s.color)).toEqual(COLORS)
    await ui.unmount()
  })
})
