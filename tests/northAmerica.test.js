import { expect, it } from 'vitest'
import { northAmericaExamples } from '../demo/northAmerica.js'
import { northAmerica } from '../src/northAmerica.ts'
import { svg } from '../src/drawing.ts'

const text = (id, sign) => northAmerica[id](sign).items.filter(item => item.kind === 'text')
const values = (id, sign) => text(id,sign).map(item => item.value)

it.each(northAmericaExamples)('%s fits local examples and accepts a standalone custom name', (id,_,examples) => {
  expect(values(id,{ name: 'Broadway' })).toEqual(['Broadway'])
  for (const sign of examples) {
    const d = northAmerica[id](sign)
    for (const run of text(id,sign)) {
      expect(run.x).toBeGreaterThan(0)
      expect(run.x+run.width).toBeLessThan(d.width)
    }
  }
})

it('keeps Houston blocks under the suffix and Phoenix blocks under the compass', () => {
  const [main,type,block] = text('houston',{ name: 'Main Street', block: 900 })
  expect(type.x).toBeGreaterThan(main.x)
  expect(type.y).toBeLessThan(block.y)
  expect(values('phoenix',{ name: 'N. Central Ave.', block: 0 })).toEqual(['N','0','Central','Ave'])
  expect(values('phoenix',{ name: 'North Street' })).toEqual(['North','St'])
})

it('pairs Ottawa street types without inventing translations for unknown ones', () => {
  expect(values('ottawa',{ name: 'Bank Street' })).toEqual(['rue','Bank','St'])
  expect(values('ottawa',{ name: 'Riverside Dr.' })).toEqual(['prom.','Riverside','Dr'])
  expect(values('ottawa',{ name: 'Queen Elizabeth Driveway' })).toEqual(['Queen Elizabeth Driveway'])
})

it('accepts inline Alberta quadrants and uses Edmonton’s short Av', () => {
  const inline = { name: '17 Avenue S.W.' }
  expect(svg(northAmerica.calgary(inline))).toBe(svg(northAmerica.calgary({ name: '17 Ave', district: 'SW' })))
  expect(values('edmonton',{ name: 'Jasper Avenue NW', district: 'NW' })).toEqual(['Jasper','Av','NW'])
})
