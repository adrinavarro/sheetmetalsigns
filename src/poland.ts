import { center, frame, path, plate, put, rect } from './drawing.js'
import { polishStreet } from './europe.js'
import { label } from './fonts.js'
import type { Sign } from './names.js'

const white = '#fafbfa'
const text = (value?: string | number) => String(value ?? '').trim().replace(/\s+/g,' ')

// "Floriana Straszewskiego" puts the surname on the large line.
function person(street: string) {
  const at = street.lastIndexOf(' ')
  const first = street.slice(0,Math.max(0,at))
  // Only a name in the genitive splits; "Wolne Tory" and "Nowy Świat" stay whole.
  const plainWord = /^(Now|Star|Wielk|Mał|Górn|Doln|Dług|Krótk|Biał|Czarn|Zielon|Święt)(a|y|i|ej|ego)$/
  return /(ego|iej|y|i|a)$/.test(street) && /(a|ego|y|i|iej)$/.test(first) && /^\p{Lu}/u.test(first) && !plainWord.test(first)
    ? { first, last: street.slice(at+1) } : { first: '', last: street }
}

function krakow(sign: Sign) {
  const { kind, street, numbers } = polishStreet(sign)
  const { first, last } = person(street)
  const ink = '#2b2a31', wine = '#7c2a3c'
  const type = label([kind,first].filter(Boolean).join(' '),'Cabin',17)
  const main = label(last,'Cabin',45)
  const range = label(numbers.join('–'),'Cabin',17)
  const area = label(text(sign.district),'Cabin',16)
  const w = Math.max(300,main.width+44,type.width+range.width+70,area.width+44)
  const h = area.width ? 146 : 114
  const d = plate(w,h,.25*h/146,'#eeece6',9)
  frame(d,1,'#c4b79a',1.6,8)
  put(d,type,20,32,ink)
  put(d,range,w-20,32,ink,'right')
  put(d,main,20,92,ink)
  if (area.width) {
    rect(d,20,111,w-40,1.2,0,wine)
    put(d,area,20,133,wine)
  }
  return d
}

function poznan(sign: Sign) {
  const { kind, street, numbers } = polishStreet(sign)
  const { first, last } = person(street)
  const type = label([kind,first].filter(Boolean).join(' '),'Cabin Bold',22,.05)
  const main = label(last,'Cabin Bold',44,.05)
  const area = label(text(sign.district),'Cabin Bold',19,.03)
  const range = label(numbers.join('-'),'Cabin Bold',17,.03)
  const w = Math.max(330,main.width+64,type.width+64,area.width+range.width+90)
  const strip = area.width ? 38 : 0, h = 132+strip
  const d = plate(w,h,.35*h/170,'#c9cbca',2)
  rect(d,5,5,w-10,h-10,0,'#35383b')
  if (strip) {
    const x = Math.max(5,Math.min(w*.28,w-area.width-50))
    rect(d,x,h-5-strip,w-5-x,strip,0,'#1f479c')
    put(d,area,w-15,h-17,white,'right')
    put(d,range,x > range.width+26 ? 16 : x+10,h-17,white)
  } else put(d,range,w-15,h-14,white,'right')
  center(d,type,42)
  center(d,main,103)
  return d
}

const gdanskAreas: Record<string,string> = {
  oliwa: '#4f6b35', wrzeszcz: '#8b2f33', jelitkowo: '#1f8a96', 'złota karczma': '#4c5468', 'główne miasto': '#6f4a3c',
}

function gdansk(sign: Sign) {
  const { kind, street } = polishStreet(sign)
  const right = sign.outer === 'right'
  const short = kind.toLowerCase().replace(/^ulica$/,'ul.').replace(/^aleja$/,'al.').replace(/^plac$/,'pl.')
  const main = label(short.endsWith('.') ? short+street : [short,street].filter(Boolean).join(' '),'Archivo Narrow Regular',41)
  const area = label(text(sign.district),'Archivo Narrow Regular',13)
  for (const run of [main,area]) run.family = `"Arial Narrow CE", "Arial Narrow", ${run.family}`
  const w = Math.max(360,main.width+34,area.width+34), h = area.width ? 88 : 62
  const d = plate(w,h,.2*h/88,'#f5eccd',0)
  put(d,main,right ? w-12 : 14,48,'#1c1b1a',right ? 'right' : 'left')
  if (area.width) {
    rect(d,6,61,w-12,21,0,gdanskAreas[text(sign.district).toLocaleLowerCase('pl')] ?? '#6f4a3c')
    put(d,area,right ? w-14 : 15,76.5,'#fbf6e6',right ? 'right' : 'left')
  }
  return d
}

// The Old Town's square plates: street, house number and district.
function warsawOldTown(sign: Sign) {
  const { kind, street } = polishStreet(sign)
  const short = kind.toLowerCase().replace(/^ulica$/,'Ul.').replace(/^aleja$/,'Al.').replace(/^plac$/,'Pl.')
  const fit = (value: string, cap: number) => {
    const run = label(value,'Tenor Sans',cap)
    return run.width > 330 ? label(value,'Tenor Sans',cap*330/run.width) : run
  }
  const main = fit([short,street].filter(Boolean).join(' '),32)
  const number = label(text(sign.block),'Tenor Sans',148)
  const area = fit(text(sign.district),31)
  const w = Math.max(376,number.width+130)
  const middle = number.width ? 218 : 0, foot = area.width ? 72 : 0, h = 72+middle+foot
  const d = plate(w,h,.4*h/362,'#35282a',4)
  frame(d,1.5,'#1a1213',3,3)
  center(d,main,49)
  if (middle) {
    rect(d,3,69,w-6,3,0,white)
    center(d,number,250,white,w/2+(sign.arrow ? 14 : 0))
    const left = 'M42 0H2M20 -17L1 0L20 17'
    if (sign.arrow === 'left') path(d,left,white,5,32,112)
    else if (sign.arrow === 'right') path(d,'M0 0H40M22 -17L41 0L22 17',white,5,w-74,112)
  }
  if (foot) {
    path(d,`M3 0H${w-3}V${foot-6}Q${w-3} ${foot-3} ${w-6} ${foot-3}H6Q3 ${foot-3} 3 ${foot-6}Z`,'#b8263f',0,0,h-foot)
    center(d,area,h-22)
  }
  return d
}

function kielce(sign: Sign) {
  const { kind, street } = polishStreet(sign)
  const main = label([kind === 'ulica' ? 'ul.' : kind,street].filter(Boolean).join(' '),'Barlow Condensed',36)
  const d = plate(Math.max(368,main.width+44),80,.22,white,6)
  frame(d,4,'#151515',1.8,5)
  center(d,main,57,'#151515')
  return d
}

export const poland = { krakow, poznan, gdansk, kielce, 'warsaw-old-town': warsawOldTown }
