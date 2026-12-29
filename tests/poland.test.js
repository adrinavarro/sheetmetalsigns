import { describe, expect, it } from 'vitest'
import { measure, toSVG } from '../src/index.ts'

describe('Polish street plates', () => {
  it('prefers local Arial Narrow CE on both Gdańsk lines and fits long district names', () => {
    const sign = {name:'Długa',district:'Główne Miasto'}
    const svg = toSVG('gdansk',sign)
    expect(svg.match(/Arial Narrow CE&quot;, &quot;Arial Narrow&quot;, &quot;SMS Archivo Narrow Regular/g)).toHaveLength(2)
    expect(measure('gdansk',{...sign,district:'Wrzeszcz '.repeat(8)}).width).toBeGreaterThan(measure('gdansk',sign).width)
  })

  it('fits the Warsaw MSI stock lengths and keeps street type separate', () => {
    const sign = {name:'ul. Marszałkowska',range:{from:105,to:107},district:'Śródmieście Północne'}
    expect(toSVG('warsaw',sign)).toMatch(/>ulica<.*>105-107<.*>Marszałkowska<.*>Śródmieście Północne</)
    expect(measure('warsaw',sign).width).toBeCloseTo(1.05)
    const cross = {name:'Ulica VIII Poprzeczna',range:{from:6,to:4},district:'Anin'}
    expect(toSVG('warsaw',cross)).toMatch(/>Ulica<.*>6-4<.*>VIII Poprzeczna<.*>Anin</)
    expect(measure('warsaw',cross).width).toBeCloseTo(1.05)
  })

  it('uses Warsaw\'s 97 mm condensed letters without mixing faces on a blade', () => {
    const size = svg => +svg.match(/font-size="([\d.]+)"[^>]*>(?:Senatorska|Marszałkowska)</)[1]*.74
    const plain = toSVG('warsaw',{name:'ulica Senatorska',district:'Wola'})
    expect(plain.match(/Humnst777 Cn BT/g)).toHaveLength(3)
    expect(size(plain)).toBeCloseTo(97)
    const polish = toSVG('warsaw',{name:'ulica Marszałkowska',district:'Wola'})
    expect(polish).not.toContain('Humnst777')
    expect(polish.match(/SMS Encode Sans Condensed&quot;/g)).toHaveLength(3)
    expect(size(polish)).toBeCloseTo(97)
  })

  it('distinguishes Aleje Jerozolimskie from singular aleja', () => {
    const svg = toSVG('warsaw',{name:'Aleje Jerozolimskie',range:{from:54,to:50}})
    expect(svg).toMatch(/>54-50<.*>Aleje Jerozolimskie</)
    expect(svg).not.toContain('>ulica<')
    expect(toSVG('warsaw',{name:'Al. Jerozolimskie'})).toContain('>Aleje Jerozolimskie<')
    expect(toSVG('warsaw',{name:'al. Jana Pawła II'})).toMatch(/>aleja<.*>Jana Pawła II</)
  })

  it('shows Szczecin estates with or without directional numbers', () => {
    const district = 'Golęcino-Gocław'
    expect(toSVG('szczecin',{name:'Lipowa',district,range:{from:8,to:4}}))
      .toMatch(/>ulica<.*>8 - 4<.*>Lipowa<.*>Golęcino-Gocław</)
    const svg = toSVG('szczecin',{name:'Szkolna',district})
    expect(svg.match(/<text /g)).toHaveLength(3)
    expect(svg).toMatch(/>ulica<.*>Szkolna<.*>Golęcino-Gocław</)
  })
})
