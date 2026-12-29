import { expect, it } from 'vitest'
import { east } from '../src/east.ts'

const labels = d => d.items.filter(item => item.kind === 'text')

it.each(['jakarta','manila','guangzhou'])('%s sizes the blade to a lone custom inscription', city => {
  const short = east[city]({name:'Pasig'})
  const long = east[city]({name:'  Avenida de los Gobernadores  '})
  const [street] = labels(long)
  expect(street.value).toBe('AVENIDA DE LOS GOBERNADORES')
  expect(long.width).toBeGreaterThan(short.width)
  expect(street.x-street.width/2).toBeGreaterThan(city === 'manila' ? 62 : 0)
  expect(street.x+street.width/2).toBeLessThan(long.width)
})

it('keeps Guangzhou cross streets under the main bilingual inscription, clear of both points', () => {
  const sign = {name:'北京路',name2:'Beijing Lu',name3:'沿江中路 Yanjiang Zhonglu',name4:'广卫路 Guangwei Lu'}
  const blade = east.guangzhou(sign)
  expect(blade).toEqual(east.guangzhou({...sign,name:sign.name2,name2:sign.name}))
  const [main,latin,south,left,leftLatin,north,right,rightLatin] = labels(blade)
  expect(main.y).toBeLessThan(latin.y)
  expect([south,left,leftLatin,north,right,rightLatin].map(t => t.value))
    .toEqual(['南','沿江中路','YANJIANG ZHONGLU','北','广卫路','GUANGWEI LU'])
  for (const t of [left,leftLatin,right,rightLatin]) {
    expect(t.y).toBeGreaterThan(latin.y)
    expect(t.x-t.width/2).toBeGreaterThan(46)
    expect(t.x+t.width/2).toBeLessThan(blade.width-46)
  }
  expect(labels(east.guangzhou({name:'中山路',suffixDirection:'W'})).map(t => t.value))
    .toEqual(['中山路','东','西'])
})
