// Reads what headless.ps1 printed and compares base and work round by round.
//
//     node scripts/benchmarking/paired.mjs <file holding headless.ps1's output>
//
// headless.ps1 measures base and work one after the other inside every round, so the
// two figures of one round saw the same machine. The medians of each side do not use
// that: one busy round moves a side's median by several points. The difference inside
// each round does, so this prints, for every look that has both sides, base minus work
// per round (positive: the working tree costs less), and over all of them the median
// and how many favor the working tree.

import { readFileSync } from 'node:fs'

const file = process.argv[2]
if (!file) {
  console.error('usage: node paired.mjs <headless.ps1 output>')
  process.exit(2)
}

// PowerShell redirects as UTF-16 unless told otherwise; numbers print with the system's decimal mark.
const raw = readFileSync(file)
const text = raw[0] === 0xff && raw[1] === 0xfe ? raw.toString('utf16le') : raw.toString('utf8')
const sides = new Map()
for (const line of text.split(/\r?\n/)) {
  const m = line.match(/^(\w+)-(base|work)-(\w+)-always\.html\s+\S+\s+\S+\s+(.+)$/)
  if (!m) continue
  const rounds = m[4].split('/').map(s => Number(s.trim().replace(',', '.')))
  if (rounds.some(Number.isNaN)) {
    console.error(`cannot read the rounds of: ${line}`)
    process.exit(1)
  }
  sides.set(`${m[1]}-${m[3]}:${m[2]}`, rounds)
}

const median = values => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length / 2
  return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2
}

const all = []
for (const key of [...sides.keys()].filter(k => k.endsWith(':base')).sort()) {
  const look = key.slice(0, -5)
  const base = sides.get(key)
  const work = sides.get(`${look}:work`)
  if (!work || work.length !== base.length) {
    console.error(`${look}: base and work do not have the same rounds`)
    process.exit(1)
  }
  const diffs = base.map((b, i) => Math.round((b - work[i]) * 10) / 10)
  all.push(...diffs)
  console.log(`${look}: base minus work per round: ${diffs.join(' / ')}`)
}
if (all.length === 0) {
  console.error('no look with both a base and a work line')
  process.exit(1)
}
const favor = all.filter(d => d > 0).length
console.log(`pairs: ${all.length}   median difference: ${median(all).toFixed(1)}   favor work: ${favor} of ${all.length}`)
