import { expect, it } from 'vitest'
import { japanExamples } from '../demo/japan.js'
import { japan } from '../src/japan.ts'

const labels = d => d.items.filter(item => item.kind === 'text')

it.each(japanExamples)('renders %s with Japanese above the romanization in either input order', (id, _, samples) => {
  for (const { name, name2 } of samples) {
    const d = japan[id]({ name, name2 })
    expect(japan[id]({ name: name2, name2: name })).toEqual(d)
    const lines = labels(d)
    expect(lines.map(t => t.value)).toEqual([name, name2])
    expect(lines[0].y).toBeLessThan(lines[1].y)
    expect(d.outline[0]).toContainEqual([0, d.height/2])
    expect(d.outline[0]).toContainEqual([d.width, d.height/2])
  }
})

it.each(['みなとみらい大通り', 'A very long custom street name'])('centers %s without adding a translation', name => {
  const d = japan.yokohama({ name })
  const lines = labels(d)
  expect(lines.map(t => t.value)).toEqual([name])
  expect(lines[0].width).toBeLessThan(d.width)
  expect(lines[0].y - lines[0].ascent).toBeLessThan(d.height/2)
  expect(lines[0].y).toBeGreaterThan(d.height/2)
})
