import { describe, expect, it } from 'vitest'
import { americas } from '../src/americas.ts'
import { svg } from '../src/drawing.ts'

const render = (id, sign) => svg(americas[id](sign))
const values = (id, sign) => americas[id](sign).items.filter(i => i.kind === 'text').map(i => i.value)

it('moves the Buenos Aires panel without reversing traffic or the street name', () => {
  for (const arrow of ['left','right','both','pedestrian']) {
    const sign = { name:'Costa Rica', block:'4500 - 4600', district:14, arrow }
    const right = americas['buenos-aires'](sign)
    const left = americas['buenos-aires']({...sign,outer:'left'})
    const symbol = d => d.items.find(i => i.kind === 'path')
    const name = d => d.items.find(i => i.kind === 'text')
    expect(symbol(right).x).toBeLessThan(name(right).x)
    expect(symbol(left).x).toBeGreaterThan(name(left).x + name(left).width)
    expect(symbol(left).scale).toBe(symbol(right).scale)
    expect(name(left).value).toBe(name(right).value)
  }
})

describe('Rio plates', () => {
  it('stacks the type over the name, biography and footer details', () => {
    const sign = {name:'Avenida Presidente Vargas',name2:'1882 - 1954. Presidente do Brasil de 1930 a 1945 e de 1951 a 1954.',
      range:{from:2,to:100},block:'20091-060',district:'Centro'}
    const d = americas['rio-de-janeiro'](sign)
    const text = d.items.filter(i => i.kind === 'text')
    const find = value => text.find(i => i.value === value)
    expect(find('Avenida').x).toBe(find('Presidente Vargas').x)
    expect(find('Avenida').y).toBeLessThan(find('Presidente Vargas').y)
    expect(find('2').x).toBeLessThan(find('20091-060   Centro').x)
    expect(find('100').x).toBeGreaterThan(find('20091-060   Centro').x)
    expect(text.filter(i => /Presidente do|1951/.test(i.value))).toHaveLength(2)
  })

  it('omits absent details and unknown street types', () => {
    expect(values('rio-de-janeiro',{name:'Boulevard 28 de Setembro'})).toEqual(['Boulevard 28 de Setembro'])
    expect(values('rio-corner',{name:'Rua São Paulo'})).toEqual(['RUA','SÃO PAULO'])
  })
})

describe('Toronto plates', () => {
  it('raises the suffix and keeps district and address on separate blades', () => {
    const sign = {name:'Queen Street West',district:'Queen West',block:250}
    expect(values('toronto',sign)).toEqual(['QUEEN WEST','Queen','St W','250'])
    expect(values('toronto',{name:'The Esplanade'})).toEqual(['The Esplanade'])
  })

  it('keeps the black-on-white acorn as a separate legacy plate', () => {
    expect(render('toronto-legacy',{name:'Queen St W'})).toContain('>QUEEN ST W</text>')
    expect(render('toronto',{name:'Queen St W'})).not.toBe(render('toronto-legacy',{name:'Queen St W'}))
  })
})
