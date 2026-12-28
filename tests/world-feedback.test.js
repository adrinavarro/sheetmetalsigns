import { expect, it } from 'vitest'
import { needed } from '../src/drawing.ts'
import { korea, seoul } from '../src/world.ts'

it('prefers local Korean lettering without adding font downloads or changing plate measurements', () => {
  const sign = {name:'세종대로',name2:'Sejong-daero',range:{from:1,to:23}}
  const city = seoul(sign), national = korea(sign)
  expect(city.plate).toEqual(national.plate)
  expect(needed(city)).toEqual(needed(national))
  expect(needed(city).map(font => font.family).sort()).toEqual(['SMS Gothic A1','SMS Overpass'])
  for (const [plate,local] of [[city,'Seoul Namsan'],[national,'Hangil']]) {
    const labels = plate.items.filter(item => item.kind === 'text')
    for (const item of labels) {
      const fallback = item.value === sign.name ? 'SMS Gothic A1' : 'SMS Overpass'
      expect(item.family).toMatch(new RegExp(`^"${local}", .*"${fallback}"`))
    }
  }
})
