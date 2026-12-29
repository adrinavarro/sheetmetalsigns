import { expect, it } from 'vitest'
import { indianMetros } from '../src/indianMetros.ts'
import { indianMetrosExamples } from '../demo/indianMetros.js'

const labels = d => d.items.filter(item => item.kind === 'text')

for (const [id,,samples] of indianMetrosExamples) {
  const render = indianMetros[id]
  it(`${id} orders local and English names without splitting joined scripts`, () => {
    for (const sample of samples) {
      const d = render(sample)
      expect(d).toEqual(render({...sample,name:sample.name2,name2:sample.name}))
      const rows = labels(d).filter(t => !/வார்டு|மண்டலம்/.test(t.value))
      expect(rows.map(t => t.value)).toEqual([sample.name,sample.name3,sample.name2.toUpperCase()].filter(Boolean))
      if (sample.name3) expect(rows[1].direction).toBe('rtl')
      for (const [i,row] of rows.entries()) {
        expect(row.width).toBeLessThan(d.width)
        expect(row.y+row.descent).toBeLessThan(d.height)
        if (i) expect(row.y-row.ascent).toBeGreaterThan(rows[i-1].y+rows[i-1].descent)
      }
    }
  })

  it(`${id} accepts either script alone without placeholder text`, () => {
    for (const name of [samples[0].name,'Custom Road']) {
      expect(labels(render({name,name2:'  '})).map(t => t.value)).toEqual([name.toUpperCase()])
    }
  })
}

it('keeps the optional Chennai zone and ward separate from street names', () => {
  const render = indianMetros.chennai
  const sign = {name:'Anna Salai',district:9,block:111}
  const plate = render(sign)
  expect(labels(plate).map(t => t.value)).toEqual(['ANNA SALAI','வார்டு 111   மண்டலம் 9'])
  const left = render({...sign,arrow:'left'})
  expect(left.outline[0]).toEqual(plate.outline[0].map(([x,y]) => [plate.width-x,y]))
  expect(labels(left)[0].x).toBeGreaterThan(left.width/2)
  expect(render({name:'Anna Salai'}).height).toBeLessThan(plate.height)
})
