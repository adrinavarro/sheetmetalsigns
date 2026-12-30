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

it('gives Korean plates a rounded white cap that is wider than the rest of the edge', () => {
  const path = (d) => d.match(/-?[\d.]+,-?[\d.]+/g).map(p => p.split(',').map(Number))
  for (const outer of ['left','right']) {
    const sign = {name:'인사동7길',name2:'Insadong 7-gil',range:{from:1,to:44},outer}
    const [white,blue] = korea(sign).items.slice(0,2).map(item => path(item.d))
    const side = (points) => outer === 'left' ? Math.min(...points.map(([x]) => x)) : Math.max(...points.map(([x]) => x))
    const top = (points) => Math.min(...points.map(([,y]) => y))
    const cap = Math.abs(side(blue)-side(white)), edge = top(blue)-top(white)
    expect(cap).toBeGreaterThan(3*edge)
    // A rounded tip has several corners close to its end, where a sharp one has a single corner.
    expect(white.filter(([x]) => Math.abs(x-side(white)) < 3).length).toBeGreaterThan(4)
  }
})

it('puts a Korean name at the flat end and the house numbers by the point', () => {
  const at = (outer) => korea({name:'인사동7길',name2:'Insadong 7-gil',range:{from:1,to:44},outer})
    .items.filter(item => item.kind === 'text').map(item => [item.value,item.x])
  const left = Object.fromEntries(at('left')), right = Object.fromEntries(at('right'))
  expect(left['1']).toBeLessThan(left['인사동7길'])
  expect(right['1']).toBeGreaterThan(right['인사동7길'])
  expect(right['인사동7길']).toBeCloseTo(right['Insadong 7-gil'],0)
})
