import { frame, path, plate, put, rect } from './drawing.js'
import { arrow } from './america.js'
import { gothic } from './gothic.js'
import { label } from './fonts.js'
import type { Sign } from './names.js'

const white = '#f9faf6'
const types = [
  ['Street','St','rue'], ['Avenue','Ave','av.'], ['Road','Rd','ch.'],
  ['Boulevard','Blvd','boul.'], ['Drive','Dr','prom.'], ['Lane','Ln','ruelle'],
  ['Court','Ct','cour'], ['Place','Pl','place'], ['Crescent','Cres','crois.'],
  ['Trail','Tr','sent.'], ['Parkway','Pkwy','prom.'], ['Way','Way','voie'],
]

function street(name: string) {
  const words = name.trim().split(/\s+/)
  const last = words[words.length-1].replace(/\.$/,'').toLowerCase()
  const type = words.length > 1 && types.find(([full,short]) =>
    full.toLowerCase() === last || short.toLowerCase() === last)
  if (!type) return { base: words.join(' '), suffix: '', french: '' }
  return { base: words.slice(0,-1).join(' '), suffix: type[1], french: type[2] }
}

function houston({ name, block }: Sign) {
  const { base, suffix } = street(name)
  const main = label(base,'Overpass',39)
  const type = label(suffix,'Overpass',21)
  const number = label(String(block ?? '').trim(),'Overpass',17)
  const stack = Math.max(type.width,number.width)
  const span = main.width+(stack ? stack+17 : 0)
  const d = plate(Math.max(220,span+38),78,.23,'#00684c',7)
  frame(d,4,white,2,4)
  put(d,main,(d.width-span)/2,56)
  const x = (d.width+span-stack)/2
  put(d,type,x,number.width ? 34 : 49,white,'center')
  put(d,number,x,type.width ? 63 : 48,white,'center')
  return d
}

function phoenix({ name, block }: Sign) {
  const { base, suffix } = street(name)
  const direction = /^(north|south|east|west|[nsew])\.?\s+/i.exec(base)
  const compass = label(direction?.[1][0].toUpperCase() ?? '','Barlow Condensed',23)
  const number = label(String(block ?? '').trim(),'Barlow Condensed',19)
  const main = label(base.slice(direction?.[0].length ?? 0),'Barlow Condensed',43,.015)
  const type = label(suffix,'Barlow Condensed',26)
  const stack = Math.max(compass.width,number.width)
  const start = stack ? stack+24 : 0
  const span = start+main.width+(type.width ? type.width+12 : 0)
  const d = plate(Math.max(215,span+36),80,.23,'#006039',3)
  for (const y of [3,75]) rect(d,0,y,d.width,2,0,white)
  const x = (d.width-span)/2
  if (stack) {
    put(d,compass,x+stack/2,number.width ? 36 : 51,white,'center')
    put(d,number,x+stack/2,compass.width ? 65 : 49,white,'center')
    rect(d,x+stack+10,14,2,52,0,white)
  }
  put(d,main,x+start,59)
  put(d,type,x+span,42,white,'right')
  return d
}

function alberta({ name, district }: Sign) {
  const [,base,quadrant] = /^(.+?)\s+([NS]\.?[EW]?|[EW])\.?$/i.exec(name.trim()) ?? []
  const direction = String(district ?? quadrant ?? '').trim().toUpperCase().replace(/\./g,'')
  return { ...street(base ?? name), direction }
}

function calgary(sign: Sign) {
  const { base, suffix, direction } = alberta(sign)
  const main = label([base,suffix].filter(Boolean).join(' '),'Overpass',38)
  const quadrant = label(direction,'Overpass',24)
  const end = quadrant.width ? quadrant.width+17 : 0
  const d = plate(Math.max(185,main.width+end+42),76,.3,'#006747',6)
  frame(d,4,white,2,3)
  put(d,main,(d.width-main.width-end)/2,55)
  put(d,quadrant,(d.width+main.width+end)/2,55,white,'right')
  return d
}

function ottawa({ name }: Sign) {
  const { base, suffix, french } = street(name)
  const prefix = label(french,'Archivo Narrow',19)
  const main = label(base,'Archivo Narrow',39)
  const type = label(suffix,'Archivo Narrow',19)
  const span = main.width+(suffix ? prefix.width+type.width+21 : 0)
  const d = plate(Math.max(201,span+38),76,.23,'#114e87',8)
  frame(d,3,white,2,6)
  const x = (d.width-span)/2
  put(d,prefix,x,35)
  put(d,main,x+(suffix ? prefix.width+11 : 0),55)
  put(d,type,x+span,55,white,'right')
  return d
}

function edmonton(sign: Sign) {
  const { base, suffix, direction } = alberta(sign)
  const ink = '#edf0ef'
  const main = label(base,'DINish',/^\d+$/.test(base) ? 48 : 40)
  const type = label(suffix === 'Ave' ? 'Av' : suffix,'DINish',23)
  const quadrant = label(direction,'DINish',18)
  const stack = Math.max(type.width,quadrant.width)
  const span = main.width+(stack ? stack+16 : 0)
  // Edmonton ALR-1 blanks: 60, 75 and 90 cm by 22.5 cm.
  const width = [192,240,288].find(w => w >= span+34) ?? span+34
  const d = plate(width,72,.225,'#00553e',4)
  frame(d,3,ink,2,2)
  put(d,main,(d.width-span)/2,main.ascent === 48 ? 60 : 54,ink)
  const x = (d.width+span-stack)/2
  put(d,type,x,quadrant.width ? 34 : 47,ink,'center')
  put(d,quadrant,x,type.width ? 60 : 45,ink,'center')
  return d
}

function overhead({ name }: Sign) {
  const main = label(street(name).base,'Overpass',36,.12)
  const d = plate(Math.max(264,main.width+78),78,.46,white,7)
  rect(d,3,3,d.width-6,72,5,'#00765c')
  put(d,main,d.width/2,56,white,'center')
  return d
}

function paloAlto({ name, block }: Sign) {
  const main = gothic(street(name).base.toUpperCase(),54,.86,.12,.135)
  const number = gothic(String(block ?? '').trim(),27,.81,.095,.13)
  const span = main.width+(number.width ? number.width+21 : 0)
  const d = plate(Math.max(245,span+42),76,.2,'#f3f3ee',3)
  const x = (d.width-span)/2
  put(d,main,x,65,'#121419')
  put(d,number,x+span,51.5,'#121419','right')
  return d
}

function redwoodCity({ name }: Sign) {
  const main = label(name.trim(),'Barlow Condensed',35)
  const d = plate(Math.max(230,main.width+26),72,.46,'#008274',3)
  put(d,main,d.width/2,52,white,'center')
  return d
}

function campusBlade(sign: Sign, campus: boolean) {
  const { base, suffix } = street(sign.name)
  const ink = campus ? '#f5eed9' : white
  const main = campus ? gothic(base.toUpperCase(),53,.94,.09,.14)
    : label(base.toUpperCase(),'Barlow Condensed',53)
  const type = gothic(suffix.toUpperCase(),23,.95,campus ? .1 : .15,.16)
  const number = gothic(String(sign.block ?? '').trim(),23,.95,campus ? .1 : .15,.16)
  const pointer = number.width && sign.arrow ? 28 : 0
  const stack = Math.max(type.width,number.width+pointer)
  const span = main.width+(stack ? stack+(campus ? 31 : 12) : 0)
  const d = plate(Math.max(224,span+42),82,.23,campus ? '#222124' : '#202952',4)
  const left = (d.width-span)/2
  put(d,main,left,67,ink)
  const x = left+span-stack
  put(d,type,x+stack/2,34,ink,'center')
  const before = !campus || sign.arrow === 'left'
  put(d,number,x+(before ? pointer : 0),67,ink)
  if (pointer) arrow(d,before ? x : x+number.width+4,55,sign.arrow === 'right',ink,.75)
  return d
}

function eastBay(sign: Sign, oakland: boolean) {
  const { base, suffix } = street(sign.name)
  const main = label(base,'Overpass',44)
  const type = label(oakland ? suffix.toUpperCase() : suffix && `${suffix}.`,'Overpass',17)
  const number = label(String(sign.block ?? '').trim(),'Overpass',17)
  const pointer = number.width && sign.arrow ? 23 : 0
  const stack = Math.max(type.width,number.width+(oakland ? 0 : pointer))
  const start = oakland ? 82 : 18
  const d = plate(Math.max(222,start+main.width+(stack ? stack+12 : 0)+18),88,.23,white,3)
  rect(d,0,4,d.width,80,0,oakland ? '#007661' : '#12559b')
  if (oakland) {
    // A branching silhouette rather than a copy of the city seal.
    path(d,'M40 64 Q45 54 42 48 L22 38 M46 57 L49 43 L64 33 M45 50 L39 29 M42 44 L29 29 M46 48 L52 27 M48 49 L69 41 M45 53 L19 45',white,4)
    path(d,'M16 45 C11 34 21 28 28 29 Q30 19 41 23 Q51 15 58 26 Q71 25 69 35 Q78 42 70 48 L64 40 L55 36 L46 32 L35 34 L25 39 Z',white)
  }
  put(d,main,(start+d.width-18-(stack ? stack+12 : 0))/2,62,white,'center')
  const x = d.width-18-stack
  put(d,type,x+stack/2,oakland ? 26 : 70,white,'center')
  put(d,number,x+stack/2-(oakland ? 0 : pointer/2),oakland ? 77 : 31,white,'center')
  if (pointer) arrow(d,oakland ? x+stack/2-10 : x+stack-20,oakland ? 43 : 23,sign.arrow === 'right',white,.62)
  return d
}

export const northAmerica = {
  houston, phoenix, calgary, ottawa, edmonton,
  'san-jose': overhead, 'palo-alto': paloAlto, 'redwood-city': redwoodCity,
  stanford: (sign: Sign) => campusBlade(sign,true),
  'mountain-view': (sign: Sign) => campusBlade(sign,false),
  oakland: (sign: Sign) => eastBay(sign,true),
  berkeley: (sign: Sign) => eastBay(sign,false),
}
