import { describe, expect, test } from 'claude-code/testing'

import { THEMES } from '../hooks/builder'
import type { DesktopOptions } from '../hooks/drawings'
import { GLOW, outlineEdgesSvg, pctSvg, smoothBarSvg } from '../hooks/drawings'

// A halo is one layer: its opacity is the last step of its blur's filter, not
// an `opacity` on the blurred element. A live halo takes the filter whose
// opacity pulses, a still one the filter that holds it at rest.

const always: DesktopOptions = { pulse: true, pulseMs: 800, pulseMode: 'always', burst: { gen: 0, elapsedMs: 0, totalMs: 0 }, glow: true, palette: THEMES.dark, dotCount: 20 }

const matrix = (a: number) => `1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${a} 0`
const REST = `<feColorMatrix type="matrix" values="${matrix(GLOW.restHalo)}"></feColorMatrix>`
const PULSING = `<feColorMatrix type="matrix" values="${matrix(GLOW.restHalo)}"><animate attributeName="values" values="${matrix(GLOW.restHalo)};${matrix(GLOW.peakHalo)};${matrix(GLOW.restHalo)}"`

/** The filter `id` of a drawing, from its opening tag to its closing one. */
function filterOf(svg: string, id: string): string {
  const from = svg.indexOf(`<filter id="${id}"`)
  expect(from).toBeGreaterThan(-1)
  return svg.slice(from, svg.indexOf('</filter>', from))
}

/** The opening tag of the first element with this `data-role`. */
function tagOf(svg: string, role: string): string {
  const from = svg.indexOf(`data-role="${role}"`)
  expect(from).toBeGreaterThan(-1)
  return svg.slice(svg.lastIndexOf('<', from), svg.indexOf('>', from))
}

/** Every filter a drawing points at is one it defines. */
function expectFiltersDefined(svg: string): void {
  for (const [, id] of svg.matchAll(/filter="url\(#(\w+)\)"/g)) expect(svg).toContain(`<filter id="${id}"`)
}

describe('a halo is one layer', () => {
  test('a live percent takes the filter whose opacity pulses, and carries no opacity of its own', () => {
    const svg = pctSvg({ text: '62%', color: '#00D45A', live: true }, always)
    expect(tagOf(svg, 'pct-halo')).toContain('filter="url(#g)"')
    expect(filterOf(svg, 'g')).toContain(PULSING)
    expect(svg).not.toContain(' opacity="')
    expectFiltersDefined(svg)
  })

  test('a percent that is not live takes the filter that holds the opacity at rest', () => {
    const svg = pctSvg({ text: '62%', color: '#00D45A' }, always)
    expect(tagOf(svg, 'pct-halo')).toContain('filter="url(#r)"')
    expect(filterOf(svg, 'r')).toContain(REST)
    expect(svg).not.toContain('<animate')
    expectFiltersDefined(svg)
  })

  test('with the pulse off a live percent rests too', () => {
    const svg = pctSvg({ text: '62%', color: '#00D45A', live: true }, { ...always, pulse: false })
    expect(tagOf(svg, 'pct-halo')).toContain('filter="url(#r)"')
    expect(filterOf(svg, 'r')).toContain(REST)
    expectFiltersDefined(svg)
  })

  test('a live bar points at the pulsing filter and defines it', () => {
    const svg = smoothBarSvg([{ grow: 62, color: '#00D45A', live: true }, { grow: 38, color: THEMES.dark.track, halo: false }], always)
    expect(svg).toContain('filter="url(#g)"')
    expect(filterOf(svg, 'g')).toContain(PULSING)
    expect(svg).not.toContain(' opacity="')
    expectFiltersDefined(svg)
  })

  test("a separator's stretch between a live section and a still one: the live half's halo pulses, the still half's holds", () => {
    const live = { color: '#00D45A', live: true }
    const still = { color: '#1E90FF', live: false }
    const svg = outlineEdgesSvg(still, 60, always, live)
    // Two filters: `fg` pulses the blur and the opacity, `fs` the blur alone.
    expect(filterOf(svg, 'fg')).toContain(PULSING)
    expect(filterOf(svg, 'fs')).toContain(REST)
    const halos = [...svg.matchAll(/<path data-role="frame-halo"[^>]*>/g)].map(m => m[0])
    expect(halos.length).toBe(2)
    expect(halos[0]).toContain('stroke="#1E90FF"')
    expect(halos[0]).toContain('filter="url(#fs)"')
    expect(halos[1]).toContain('stroke="#00D45A"')
    expect(halos[1]).toContain('filter="url(#fg)"')
    expectFiltersDefined(svg)
  })

  test('a stretch whose two sections are alike defines no second filter', () => {
    const live = { color: '#00D45A', live: true }
    const svg = outlineEdgesSvg(live, 60, always, { color: '#1E90FF', live: true })
    expect(svg).not.toContain('<filter id="fs"')
    expectFiltersDefined(svg)
  })
})
