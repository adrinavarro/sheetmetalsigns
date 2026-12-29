import { expect, it } from 'vitest'
import { brazil } from '../src/brazil.ts'
import { brazilExamples } from '../demo/brazil.js'

const lettering = d => d.items.filter(i => i.kind === 'text')

it.each(brazilExamples)('%s fits local examples and a custom name without inventing details', (id, _, samples) => {
  const render = brazil[id]
  const name = 'SÃO JOÃO'
  expect(lettering(render({ name })).map(i => i.value)).toEqual([name])
  for (const sample of [...samples,{ name: name.repeat(10) }]) {
    const d = render(sample)
    for (const row of lettering(d)) {
      const x = row.centered ? row.x-row.width/2 : row.x
      expect(x).toBeGreaterThan(0)
      expect(x+row.width).toBeLessThan(d.width)
    }
  }
})

it('changes Brasília location markers into directional rows and keeps the arrow clear', () => {
  const sign = { name: 'SQS 108', name2: 'SQS 308' }
  const left = brazil.brasilia({ ...sign, arrow: 'left' })
  const right = brazil.brasilia({ ...sign, arrow: 'right' })
  expect(left.items[0].color).not.toBe(brazil.brasilia(sign).items[0].color)
  expect(left.items.filter(i => i.kind === 'path')).toHaveLength(2)
  const row = lettering(right)[0]
  expect(lettering(left)[0].x).toBeCloseTo(right.width-row.x-row.width)
})

it('keeps local street types, ranges and postal data distinct', () => {
  const values = d => lettering(d).map(i => i.value)
  expect(values(brazil.salvador({ name: 'Ladeira do Carmo' }))).toEqual(['Ladeira','do Carmo'])
  expect(values(brazil['belo-horizonte']({ name: 'Rua da Bahia', range: { from: 20, to: 2 } })))
    .toEqual(['Rua','da Bahia','20 a 2'])
  expect(values(brazil.fortaleza({ name: 'Rua São José', block: '60060-170' })))
    .toEqual(['RUA SÃO JOSÉ','60060-170'])
})
