import { describe, expect, it } from 'vitest'
import { examples } from '../demo/signs.js'
import { abbreviate, fontsFor, measure, styleFor, toSVG } from '../src/index.ts'
import { sanFrancisco } from '../src/america.ts'
import { gothic } from '../src/gothic.ts'

describe('local naming', () => {
  it('distinguishes numbered avenues from named ones in San Francisco', () => {
    const sf = name => abbreviate('san-francisco',name).name
    expect(sf('19th Avenue')).toBe('19TH AVE')
    expect(sf('Van Ness Ave.')).toBe('VAN NESS')
    expect(sf('Lombard Street')).toBe('LOMBARD')
    expect(sf('3rd Street')).toBe('3RD')
    for (const [type, short] of Object.entries({ Way:'WAY', Plaza:'PLAZA', Terrace:'TER', Court:'CT',
      Place:'PL', Lane:'LN', Alley:'ALY', Boulevard:'BLVD' })) {
      expect(sf('Test '+type)).toBe('TEST '+short)
    }
  })

  it('separates the small or raised words only in the cities that use them', () => {
    expect(abbreviate('new-york','West 43rd Street')).toMatchObject({name:'W 43', suffix:'ST'})
    expect(abbreviate('new-york','5th Avenue')).toMatchObject({name:'5', suffix:'AV'})
    expect(abbreviate('new-york','Broadway').suffix).toBe('')
    expect(abbreviate('los-angeles','Hollywood Boulevard')).toMatchObject({name:'Hollywood', suffix:'Bl'})
    expect(abbreviate('waikiki','Kalākaua Ave.')).toMatchObject({name:'KALĀKAUA', suffix:'AV'})
    expect(abbreviate('chicago','North Michigan Avenue')).toEqual({name:'MICHIGAN',prefix:'N',suffix:'AVE'})
    expect(abbreviate('london','Oxford Street').name).toBe('OXFORD STREET')
  })

  it('keeps the postcode on the last line and uses only known or supplied French names', () => {
    const oxford = toSVG('london',{name:'Oxford Street', district:'W1'})
    expect(oxford).toMatch(/>OXFORD<.*>STREET<.*fill="#b3122e".*>W1</)
    expect(oxford).not.toMatch(/Westminster|<line/i)
    expect(toSVG('new-orleans',{name:'ST ANN'})).toContain('Rue Ste. Anne')
    expect(toSVG('new-orleans',{name:'Chartres Street'})).toContain('Rue de Chartres')
    expect(toSVG('new-orleans',{name:'Unknown Street'})).not.toContain('Rue')
    expect(toSVG('new-orleans',{name:'Unknown',name2:'My translation'})).toContain('My translation')
  })
})

describe('style lookup', () => {
  it('does not extend the French Quarter to the rest of New Orleans', () => {
    const at = (lat,lon) => styleFor({city:'New Orleans',lat,lon})
    expect(at(29.9575,-90.063)).toBe('new-orleans') // Jackson Square
    expect(at(29.9584,-90.066)).toBe('new-orleans')
    expect(at(29.951,-90.071)).toBeUndefined() // beyond Canal
    expect(at(29.962,-90.071)).toBeUndefined() // beyond Rampart
    expect(at(29.964,-90.056)).toBeUndefined() // beyond Esplanade
    expect(styleFor({city:'New Orleans'})).toBeUndefined()
    expect(styleFor({city:'French Quarter'})).toBe('new-orleans')
  })

  it('recognises the neighbourhood, country, city aliases and coordinate-only inputs', () => {
    expect(styleFor({city:'Honolulu',lat:21.278,lon:-157.827})).toBe('waikiki')
    expect(styleFor({city:'Honolulu',lat:21.307,lon:-157.858})).toBeUndefined()
    expect(styleFor({city:'Waikīkī'})).toBe('waikiki')
    expect(styleFor({city:'Jeju',country:'kr'})).toBe('korea')
    expect(styleFor({city:'New York City'})).toBe('new-york')
    expect(styleFor({lat:37.79,lon:-122.42})).toBe('san-francisco')
    expect(styleFor({lat:35.68,lon:139.76})).toBe('tokyo')
    expect(styleFor({city:'Sydney'})).toBeUndefined()
  })
})

describe('centre-line lettering', () => {
  const letters = name => sanFrancisco({name}).items.filter(i => i.clip)
  it('fits stock metal by changing both width and side bearings, not pen thickness', () => {
    const short = letters('Lombard'), long = letters('Leavenworth')
    expect(short[0].clip.width).toBeGreaterThan(long[0].clip.width)
    const gap = run => run[1].x-run[0].x-run[0].scale*run[0].clip.width
    expect(gap(short)).toBeGreaterThan(gap(long))
    const pens = [...short,...long,...letters('The Embarcadero')].map(i => i.stroke*i.scale)
    expect(new Set(pens).size).toBe(1)
    for (const [name,w] of [['Hyde',.61],['Lombard',.76],['Leavenworth',.91]]) {
      const { plate } = measure('san-francisco',{name})
      expect(plate.width).toBeCloseTo(w)
      expect(plate.height).toBeCloseTo(.15)
    }
  })

  it('leaves space between all glyphs and inside both borders, even past the narrowest series', () => {
    for (const name of ['I','HYDE','19TH AVE','LOMBARD','LEAVENWORTH','THE EMBARCADERO',
      'WWWWWWWWWWWWWW','MARTIN LUTHER KING JR DR','ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789']) {
      const d = sanFrancisco({name})
      const glyphs = letters(name)
      expect(glyphs).toHaveLength(name.replaceAll(' ','').length)
      let edge = 8
      for (const { x,y,scale,clip } of glyphs) {
        expect(x).toBeGreaterThan(edge)
        expect(y).toBeGreaterThan(8)
        expect(y+scale*clip.height).toBeLessThan(d.height-8)
        edge = x+scale*clip.width
      }
      expect(edge).toBeLessThan(d.width-8)
    }
  })

  it('has a complete lower case, with real descenders, and composes Latin accents', () => {
    const run = gothic('abcdefghijklmnopqrstuvwxyz',36,1,.12,.13)
    expect(run.glyphs.filter(g => !g.d)).toEqual([])
    expect(run.glyphs.filter(g => g.bottom > 1).map(g => g.ch).join('')).toBe('gjpqy')
    expect(gothic('ÉÑĀ',54,1,.143,.16).glyphs.every(g => g.accent)).toBe(true)
    expect(fontsFor('san-francisco',{name:'Café Street'})).toEqual([])
    for (const id of ['san-francisco','new-york','los-angeles','chicago']) {
      expect(fontsFor(id,{name:'Van Ness Avenue',block:100})).toEqual([])
      expect(fontsFor(id,{name:'A & 永'}).map(f=>f.family)).toEqual(['SMS Overpass'])
      expect(toSVG(id,{name:'A & 永'})).toContain('>A &amp; 永</text>')
    }
  })
})

describe('metal and SVG', () => {
  it.each(examples)('%s has a bounded outline and the same aspect ratio in metres and SVG', (id,_,signs) => {
    for (const sign of signs) {
      const {width,height,plate,outline} = measure(id,sign)
      expect(plate.height).toBeGreaterThan(0)
      expect(plate.y+plate.height).toBeLessThanOrEqual(height+1e-9)
      expect(outline.length).toBeGreaterThan(0)
      for (const polygon of outline) {
        expect(polygon.length).toBeGreaterThanOrEqual(3)
        expect(polygon.every(([x,y]) => x>=-1e-9 && x<=width+1e-9 && y>=-1e-9 && y<=height+1e-9)).toBe(true)
      }
      const svg = toSVG(id,sign)
      expect(svg).not.toMatch(/NaN|undefined|Infinity/)
      const [,w,h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
      expect(+w/+h).toBeCloseTo(width/height,5)
      expect(svg).toMatch(/<(text|path) /)
    }
  })

  it('reserves space for attachments only when present and on the indicated side', () => {
    const sf = arrow => measure('san-francisco',{name:'Hyde',block:1000,arrow})
    expect(sf('left').outline[0][0][0]).toBeLessThan(sf('right').outline[0][0][0])
    expect(sf('left').plate.y).toBeGreaterThan(0)
    expect(measure('paris',{name:'Rue du Bac'}).plate.y).toBe(0)
    expect(measure('paris',{name:'Rue du Bac',district:7}).plate.y).toBeGreaterThan(0)
    const wa = measure('waikiki',{name:'Kūhiō Avenue'})
    expect(wa.height).toBeGreaterThan(wa.plate.height)
    expect(wa.outline.flat().some(([,y]) => y>wa.plate.height)).toBe(true)
  })

  it('escapes text including the secondary line', () => {
    const svg = toSVG('new-orleans',{name:'A & B', name2:`<script>"x" & 'y'</script>`})
    expect(svg).not.toContain('<script>')
    expect(svg).toContain('A &amp; B')
    expect(svg).toContain('&lt;script&gt;&quot;x&quot; &amp; &apos;y&apos;&lt;/script&gt;')
  })
})
