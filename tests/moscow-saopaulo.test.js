import { expect, it } from 'vitest'
import { europe } from '../src/europe.ts'
import { americas } from '../src/americas.ts'
import { dimensions, needed, svg } from '../src/drawing.ts'

it('sets Moscow street types below the Cyrillic name in either word order', () => {
  const sign = europe.moscow({name:'Тверская улица',name2:'Tverskaya ulitsa',block:'18Б'})
  expect(svg(sign)).toMatch(/>Tverskaya ulitsa<.*>ТВЕРСКАЯ<.*>УЛИЦА<.*>18Б</)
  expect(sign.outline).toHaveLength(2)
  expect(needed(sign).some(f => f.file.includes('cyrillic'))).toBe(true)
  expect(svg(europe.moscow({name:'улица Арбат'}))).toMatch(/>АРБАТ<.*>УЛИЦА</)
})

it('pairs a São Paulo toponym with the full name and directional block details', () => {
  const render = americas['sao-paulo']
  const sign = render({name:'Avenida Paulista',range:{from:1200,to:1000},block:'01310100'})
  expect(svg(sign)).toMatch(/>Paulista<.*>Avenida Paulista<.*>1200 a 1000<.*>CEP 01310-100</)
  expect(dimensions(sign).width).toBeCloseTo(.64)
  expect(svg(render({name:'Rua Horácio Lafer',name2:'H. Lafer'}))).toMatch(/>H. Lafer<.*>Rua Horácio Lafer</)
})

it.each([['moscow','Арбат','АРБАТ'],['sao-paulo','Tabapuã','Tabapuã']])(
  '%s keeps a single name without inventing or duplicating labels', (style,name,display) => {
    const output = svg((europe[style] ?? americas[style])({name}))
    expect(output.match(/<text /g)).toHaveLength(1)
    expect(output).toContain(`>${display}<`)
  })
