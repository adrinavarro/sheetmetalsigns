import { expect, it } from 'vitest'
import { measure, styleFor, toSVG } from '../dist/index.js'
import { examples } from '../demo/signs.js'

const values = (id,sign) => [...toSVG(id,sign).matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1])

it('shows the quarter and numbered city district together on Prague samples', () => {
  const [id,,samples] = examples.find(([style]) => style === 'prague')
  expect(samples.map(sign => values(id,sign))).toEqual([
    ['KARLOVA','STARÉ MĚSTO - PRAHA 1'],
    ['NERUDOVA','MALÁ STRANA - PRAHA 1'],
  ])
})

it('separates road names from road types in Turkey', () => {
  expect(values('istanbul',{ name:'İstiklal Caddesi',name2:'Kuloğlu',district:'Beyoğlu' }))
    .toEqual(['İSTİKLAL','CADDESİ','KULOĞLU','BEYOĞLU'])
  expect(values('izmir',{ name:'1593/1. Sokak',block:10 })).toEqual(['1593/1.','SOKAK','(TN: 10)'])
  expect(values('ankara',{ name:'Atatürk Bulvarı' })).toEqual(['ATATÜRK','Bulvarı'])
})

it("uses each Istanbul district's colour, however it is typed", () => {
  for (const district of ['Kadıköy','KADIKÖY','Kadikoy']) {
    expect(toSVG('istanbul',{ name:'Bağdat Caddesi',district })).toContain('#007680')
  }
  expect(toSVG('istanbul',{ name:'Bağdat Caddesi',district:'Beşiktaş' })).toContain('#00a9e0')
})

it('puts block ends, compass and bell on Philadelphia blades', () => {
  const gold = '#f2bd3c'
  expect(toSVG('philadelphia',{ name:'Palmer Street' })).toContain(gold)
  expect(toSVG('philadelphia',{ name:'Passyunk Avenue' })).not.toContain(gold)
  expect(toSVG('philadelphia',{ name:'Passyunk Avenue',block:1000,suffixDirection:'E' })).toContain(gold)
  expect(measure('philadelphia',{ name:'Palmer Street' }).height).toBeCloseTo(.305)
})

it('sets Calgary and Montreal in the lettering order on the street', () => {
  expect(values('calgary',{ name:'17 Ave SW' })).toEqual(['17 AVE SW'])
  expect(values('montreal',{ name:'Avenue Laurier Est' })).toEqual(['Avenue','est','Laurier'])
})

it('adds no postcode, comuna or arrow that was not given', () => {
  expect(values('kuala-lumpur',{ name:'Jalan Maran' })).toEqual(['JALAN MARAN'])
  expect(values('kuala-lumpur',{ name:'Jalan Maran',block:53200 })).toContain('POSKOD 53200 KUALA LUMPUR')
  expect(values('buenos-aires',{ name:'Florida' })).toEqual(['Florida'])
  expect(toSVG('buenos-aires',{ name:'Florida' })).not.toContain('<path')
})

it('splits a first name from a surname only for people in Kraków and Poznań', () => {
  expect(values('krakow',{ name:'Floriana Straszewskiego' })).toEqual(['ulica Floriana','Straszewskiego'])
  expect(values('poznan',{ name:'Tadeusza Kościuszki' })).toEqual(['ulica Tadeusza','Kościuszki'])
  for (const name of ['Wolne Tory','Nowy Świat','Stary Rynek','Mała Garbary','Nowa Kościelna','Podzamcze']) {
    expect(values('poznan',{ name })).toEqual(['ulica',name])
  }
  expect(values('gdansk',{ name:'Grunwaldzka',district:'Wrzeszcz' })).toEqual(['ul.Grunwaldzka','Wrzeszcz'])
})

it('finds the new cities by name', () => {
  for (const [city,country,id] of [['Kraków','PL','krakow'],['Poznań','PL','poznan'],['Gdańsk','PL','gdansk'],
    ['Ankara','TR','ankara'],['İzmir','TR','izmir'],['Santiago','CL','santiago']]) {
    expect(styleFor({ city,country }),city).toBe(id)
  }
})
