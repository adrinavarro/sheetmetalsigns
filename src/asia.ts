import { center, frame, plate, path, polygon, rect, type Drawing } from './drawing.js'
import { label } from './fonts.js'
import type { Sign } from './names.js'

const white = '#fff'

function names(sign: Sign) {
  const first = sign.name.trim(), second = sign.name2?.trim() ?? ''
  return second && /[\p{Script=Han}\p{Script=Thai}\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Kannada}]/u.test(second)
    ? [second,first] : [first,second]
}

function local(text: string, cap: number, tracking = 0) {
  if (/\p{Script=Han}/u.test(text)) return label(text,'Chinese',cap,1,tracking)
  const run = label(text,'Overpass',cap)
  // Approximate device advances without requiring a canvas during measurement.
  for (const ch of run.value) {
    if (/\p{M}/u.test(ch)) continue
    if (/[\p{Script=Arabic}\p{Script=Thai}]/u.test(ch)) run.width -= .4*run.size
    if (/[\p{Script=Hebrew}\p{Script=Devanagari}]/u.test(ch)) run.width -= .3*run.size
  }
  return run
}

function singapore({ name }: Sign) {
  const street = label(name,'Overpass',31,.94)
  const d = plate(Math.max(155,street.width+54),72,.25,'#007448',8)
  frame(d,4,white,2.5,5)
  center(d,street,50)
  return d
}

function bangkok(sign: Sign) {
  const [name,english] = names(sign)
  const main = local(name,english ? 26 : 34)
  const sub = label(english,'Archivo Narrow',17,1,.045)
  const w = Math.max(270,main.width+100,sub.width+100)
  const gold = '#ffda7c'
  const d = plate(w,96,.34,'#143680',10)
  frame(d,4,gold,2,7)
  frame(d,8,white,1,5)
  for (const x of [28,w-28]) {
    path(d,'M0 -31 C-1 -17 -17 -5 -7 8 Q-3 12 0 19 Q3 12 7 8 C17 -5 1 -17 0 -31Z',gold,0,x,48)
    path(d,'M0 -15 Q-9 1 0 9 Q9 1 0 -15Z','#143680',0,x,48)
    path(d,'M-10 11 Q0 16 0 31 Q0 16 10 11 Q0 26 -10 11Z',gold,0,x,48)
  }
  center(d,main,english ? 44 : 62)
  if (english) {
    rect(d,47,54,w-94,1,0,gold)
    center(d,sub,79)
  }
  return d
}

function taipei(sign: Sign) {
  const [name,english] = names(sign)
  const main = local(name,english ? 32 : 39,.09)
  const sub = label(english,'Overpass',18,.92)
  const w = Math.max(220,main.width+54,sub.width+54)
  const d = plate(w,112,.4,'#00755c',7)
  frame(d,4,white,2.5,4)
  center(d,main,english ? 47 : 64)
  center(d,sub,80)
  path(d,`M16 94 L31 88 V92 H${w-31} V88 L${w-16} 94 L${w-31} 100 V96 H31 V100Z`,white)
  return d
}

function mainland(sign: Sign, northSouth: boolean) {
  const [name,pinyin] = names(sign)
  const main = local(name,pinyin ? 34 : 39,.16)
  const sub = label(pinyin.toUpperCase(),'Archivo Narrow',16,1,.08)
  const w = Math.max(300,main.width+130,sub.width+130)
  const color = northSouth ? '#087653' : '#134caa'
  const d = plate(w,96,.4,northSouth ? color : white,3)
  frame(d,3,northSouth ? white : color,2,1)
  for (const right of [false,true]) {
    const x = right ? w-27 : 27
    if (!northSouth) rect(d,x-20,7,40,82,1,color)
    const direction = northSouth ? (right ? '北N' : '南S') : (right ? '东E' : '西W')
    center(d,local(direction[0],17),39,white,x)
    center(d,label(direction[1],'Overpass',17),71,white,x)
    if (northSouth) {
      const dx = right ? 1 : -1
      polygon(d,[[x+dx*13,48],[x-dx*11,44],[x-dx*11,52]],white)
      rect(d,x+dx*22-1,12,2,72,0,white)
    }
  }
  const ink = northSouth ? white : color
  center(d,main,pinyin ? 49 : 65,ink)
  center(d,sub,81,ink)
  return d
}

function macau(sign: Sign) {
  const [name,portuguese] = names(sign)
  const main = /\p{Script=Han}/u.test(name) ? local(name,portuguese ? 25 : 33,.12)
    : label(name.toUpperCase(),'Tinos',portuguese ? 23 : 27)
  const sub = label(portuguese.toUpperCase(),'Tinos',17,1,.03)
  const w = Math.max(260,main.width+106,sub.width+106)
  const blue = '#1a4085', ivory = '#fffdf3'
  const d = plate(w,100,.36,ivory,1)
  frame(d,3,blue,4,0)
  frame(d,9,blue,1,0)
  for (const x of [27,w-27]) {
    for (const y of [27,73]) {
      path(d,'M0 -18 Q3 -6 16 0 Q3 6 0 18 Q-3 6 -16 0 Q-3 -6 0 -18Z',blue,0,x,y)
      path(d,'M0 -8 Q8 0 0 8 Q-8 0 0 -8Z',ivory,0,x,y)
    }
    path(d,'M-17 -20 C4 -16 -22 -5 0 0 C22 -5 -4 -16 17 -20 M-17 20 C4 16 -22 5 0 0 C22 5 -4 16 17 20',blue,2,x,50)
  }
  center(d,main,portuguese ? 43 : 62,blue)
  center(d,sub,77,blue)
  return d
}

function india(sign: Sign, kannada: boolean) {
  const [name,english] = names(sign)
  const main = local(name,english ? 25 : 32)
  const sub = label(english.toUpperCase(),'Barlow Condensed',19,1,.055)
  const w = Math.max(230,main.width+60,sub.width+60)
  const ink = kannada ? white : '#191919'
  const d = plate(w,100,.36,kannada ? '#163e88' : '#ffcb39',6)
  frame(d,4,ink,2,3)
  if (kannada) {
    rect(d,10,9,w-20,4,0,'#ffca21')
    rect(d,10,13,w-20,4,0,'#e3332e')
  } else if (english) rect(d,14,55,w-28,2,0,ink)
  center(d,main,(english ? 43 : 63)+(kannada ? 7 : 0),ink)
  center(d,sub,83,ink)
  return d
}

function dubai(sign: Sign) {
  const [name,english] = names(sign)
  const main = local(name,english ? 29 : 34)
  const sub = label(english,'Overpass',21,.95)
  const w = Math.max(255,main.width+82,sub.width+82)
  const d = plate(w,102,.4,'#0054a6',9)
  frame(d,4,white,2.5,6)
  path(d,'M0 0 H10 L24 30 L10 60 H0 L14 30Z',white,0,15,21)
  center(d,main,english ? 45 : 65,white,w/2+13)
  center(d,sub,83,white,w/2+13)
  return d
}

function jerusalem(sign: Sign) {
  const lines = [sign.name,sign.name2,sign.name3].map(value => value?.trim() ?? '').filter(Boolean)
  const cap = lines.length === 3 ? 18 : lines.length === 2 ? 23 : 30
  const runs = lines.map(text => local(text,cap))
  const w = Math.max(225,...runs.map(run => run.width+65))
  const blue = '#173d69'
  const d = plate(w,126,.45,'#d6c4a5',2)
  for (let y = 0; y < 126; y += 21) {
    rect(d,0,y,w,1,0,'#ad997d')
    for (let x = y%42 ? 18 : 42; x < w-1; x += 48) rect(d,x,y,1,21,0,'#ad997d')
  }
  rect(d,10,9,w-20,108,2,'#fcf6e6')
  frame(d,12,blue,2,1)
  const step = 96/runs.length
  runs.forEach((run,i) => center(d,run,15+step*(i+.5)+cap*.42,blue))
  return d
}

export const asia = {
  singapore, bangkok, taipei,
  shanghai: sign => mainland(sign,false),
  beijing: sign => mainland(sign,true),
  macau,
  mumbai: sign => india(sign,false),
  bengaluru: sign => india(sign,true),
  dubai, jerusalem,
} satisfies Record<string,(sign: Sign) => Drawing>
