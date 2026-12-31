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

it('keeps Turkish identifiers separate from directional house numbers', () => {
  const sign = { name:'Şehit Cengiz Erdoğan Sokağı',name2:'İncirköy Mahallesi',district:'Beykoz',
    block:29,range:{from:28,to:2},arrow:'right' }
  expect(values('istanbul',sign)).toEqual(['ŞEHİT','CENGİZ','ERDOĞAN','SOKAĞI','28','2','İNCİRKÖY MAHALLESİ','BEYKOZ','(TN: 29)'])
  expect(toSVG('istanbul',sign)).not.toEqual(toSVG('istanbul',{...sign,arrow:'left'}))
  expect(values('istanbul',{name:'Şehitler Caddesi'})).toEqual(['ŞEHİTLER','CADDESİ'])
  expect(values('izmir',{name:'Fransa Sokağı',block:9,name2:'Kültür Mahallesi'}))
    .toEqual(['FRANSA','SOKAĞI','(TN: 9)','KÜLTÜR MAHALLESİ'])
})

it('keeps Chilean street numbers in plate order and adds only requested panels', () => {
  for (const id of ['santiago-centro','temuco']) {
    expect(values(id,{name:'Miraflores',range:{from:399,to:301}})).toEqual(['MIRAFLORES','399','301'])
  }
  expect(values('talca',{name:'Calle 9 Norte'})).toEqual(['CALLE','9 NORTE'])
  const sign = {name:'Isidora Goyenechea',block:3621}
  expect(values('las-condes-el-golf',sign)).toEqual(['ISIDORA','GOYENECHEA','3621'])
  expect(measure('las-condes-el-golf',sign).outline).toHaveLength(1)
  expect(measure('las-condes-el-golf',{...sign,arrow:'both'}).outline).toHaveLength(2)
})

it('abbreviates the Kielce street prefix once', () => {
  for (const name of ['ul. Wojska Polskiego','ulica Wojska Polskiego','Wojska Polskiego']) {
    expect(values('kielce',{name})).toEqual(['ul. Wojska Polskiego'])
  }
})

it('uses the black Casa plate with an optional Comuna for both Buenos Aires IDs', () => {
  const sign = {name:'Lavalle',range:{from:500,to:600},district:1,arrow:'pedestrian'}
  expect(toSVG('buenos-aires',sign)).toBe(toSVG('buenos-aires-casa',sign))
  expect(values('buenos-aires',sign)).toEqual(['Lavalle','500 - 600','Comuna 1'])
  expect(values('buenos-aires',{...sign,district:'  '})).toEqual(['Lavalle','500 - 600'])
  expect(values('buenos-aires-blue',sign)).toEqual(['Lavalle','500 - 600'])
})

it('keeps Casa’s proposal and installed plate aligned for all directions', () => {
  for (const arrow of ['left','right','both','pedestrian',undefined]) {
    const sign = {name:'Av. Córdoba',range:{from:4100,to:4200},arrow}
    const blue = toSVG('buenos-aires-blue',sign)
    expect(blue).toContain('SMS Roboto')
    expect(blue.replace('#294681','#1e1e1e')).toBe(toSVG('buenos-aires-casa',sign))
    expect(blue.match(/<path /g) ?? []).toHaveLength(arrow === 'both' ? 2 : arrow ? 1 : 0)
  }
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
    ['Ankara','TR','ankara'],['İzmir','TR','izmir'],['Santiago','CL','santiago'],['Kielce','PL','kielce'],
    ['Santiago Centro','CL','santiago-centro'],['Talca','CL','talca'],['Temuco','CL','temuco'],
    ['Barrio El Golf','CL','las-condes-el-golf'],['Buenos Aires','AR','buenos-aires']]) {
    expect(styleFor({ city,country }),city).toBe(id)
  }
})
