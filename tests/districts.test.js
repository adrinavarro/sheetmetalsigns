import { expect, it } from 'vitest'
import { measure, styleFor, toSVG } from '../dist/index.js'

const values = (id,sign) => [...toSVG(id,sign).matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1])

it('letters the Presidio in black on white, never brown', () => {
  expect(styleFor({ city:'Presidio of San Francisco',country:'US' })).toBe('presidio')
  expect(values('presidio',{ name:'Montgomery Street' })).toEqual(['Montgomery','St'])
  const svg = toSVG('presidio',{ name:'Lincoln Boulevard' })
  expect(new Set(svg.match(/#[0-9a-f]{6}/g))).toEqual(new Set(['#f7f6f0','#1b1c1e']))
})

it('keeps the direction and shortens Lake Washington on Olmsted blades', () => {
  expect(values('seattle-olmsted',{ name:'Lake Washington Boulevard East' })).toEqual(['Lk Washington','Blvd E'])
  expect(values('seattle-olmsted',{ name:'Bigelow Avenue North',block:450 })).toEqual(['Bigelow','Ave N','450'])
})

it('adds the district strip in New York only when it is named', () => {
  const plain = measure('new-york-historic',{ name:'Bedford Street' })
  expect(plain).toMatchObject(measure('new-york',{ name:'Bedford Street' }))
  expect(measure('new-york-historic',{ name:'Bedford Street',name2:'Greenwich Village' }).height).toBeGreaterThan(plain.height)
})

it('prints downtown address numbers only when given', () => {
  expect(values('new-york-downtown',{ name:'Wall Street' })).toEqual([])
  expect(values('new-york-downtown',{ name:'Wall Street',range:{ from:1,to:9 } })).toEqual(['1-9'])
})

it("picks each Portland district's topper by name and invents no block", () => {
  expect(values('portland-historic',{ name:'Southwest Ankeny Street',name2:'Skidmore-Old Town' }))
    .toEqual(['SKIDMORE-OLD TOWN HISTORIC DISTRICT'])
  expect(toSVG('portland-historic',{ name:'NW 21st Avenue',name2:'Alphabet District' })).toContain('#2467b4')
  for (const name2 of ["Sullivan's Gulch",'Historic Sullivan’s Gulch']) {
    expect(toSVG('portland-historic',{ name:'Northeast Weidler Street',name2 })).toContain('#5d3b26')
  }
  expect(toSVG('portland-historic',{ name:'Northeast Knott Street',name2:'Irvington' }))
    .toBe(toSVG('portland-historic',{ name:'NE Knott St',name2:'Irvington' }))
})

it('spells a low number out in Portland Chinatown', () => {
  const name2 = '西北第四街'
  expect(toSVG('portland-chinatown',{ name:'Northwest 4th Avenue',name2 }))
    .toBe(toSVG('portland-chinatown',{ name:'NW Fourth Avenue',name2 }))
})
