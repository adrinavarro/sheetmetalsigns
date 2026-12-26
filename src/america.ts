import { drawing, panel, path, polygon, put, rect, type Drawing, type Point } from './drawing.js'
import { label } from './fonts.js'
import { gothic } from './gothic.js'
import { abbreviate, frenchNames, type Sign } from './names.js'

const black = '#191a1c', white = '#f3f3ee', green = '#0c593c'

function arrow(d: Drawing, x: number, y: number, right: boolean, color: string, scale = 1) {
  const points: Point[] = [[0,-3],[19,-3],[19,-7.5],[32,0],[19,7.5],[19,3],[0,3]]
  polygon(d,points.map(([a,b]) => [x+(right ? a : 32-a)*scale,y+b*scale]),color)
}

export function sanFrancisco(sign: Sign) {
  const { name } = abbreviate('san-francisco',sign.name)
  const count = Array.from(name).length
  const stock = count <= 5 ? .61 : count <= 8 ? .76 : .91
  const blank = stock * 92/.15
  const run = gothic(name,54,1.32,.143,.165,blank-103)
  const block = gothic(String(sign.block ?? ''),26,1.04,.136,.16)
  const pw = block.width+(sign.arrow ? 72 : 26)
  // For exceptional names, extend the metal rather than crush the counters.
  const w = Math.max(blank,run.width+44,pw+52)
  const top = block.width ? 44 : 0
  const d = drawing(w,92,.15,top)
  if (top) {
    const right = sign.arrow === 'right'
    const x = !sign.arrow ? (w-pw)/2 : right ? w-pw-26 : 26
    panel(d,'#f1f1eb',4,{ x, y: 0, width: pw, height: 44 })
    rect(d,x+3.5,3.5,pw-7,37,3,black,2)
    put(d,block,x+(sign.arrow === 'left' ? pw-block.width-13 : 13),35,black)
    if (sign.arrow) arrow(d,right ? x+pw-44 : x+12,22,right,black)
  }
  panel(d,white,4)
  rect(d,6,top+6,w-12,80,4,black,2.7)
  put(d,run,w/2,top+73,black,'center')
  return d
}

export function newYork(sign: Sign) {
  const { name, suffix } = abbreviate('new-york',sign.name)
  const decomposed = name.normalize('NFD')
  const cap = /\p{M}/u.test(decomposed) ? 46 : 54
  const main = gothic(name,cap,.89,.132*54/cap,.157)
  const small = gothic(suffix,27,.9,.131,.16)
  const span = main.width+(suffix ? small.width+10 : 0)
  const w = Math.max(207,span+38)
  const d = drawing(w,80,.23)
  panel(d,'#e9ebe8',2)
  rect(d,0,6,w,68,0,'#006b4d')
  put(d,main,(w-span)/2,decomposed.includes('\u0327') ? 63 : 67)
  put(d,small,(w+span)/2,40,'#fff','right')
  return d
}

export function losAngeles(sign: Sign) {
  const { name, suffix } = abbreviate('los-angeles',sign.name)
  const cap = /\p{M}/u.test(name.normalize('NFD')) ? 32 : 36
  const main = gothic(name,cap,1.07,.122*36/cap,.13)
  const end = gothic(suffix,36,1.04,.117,.12)
  const number = sign.block == null ? '' : [sign.block,sign.suffixDirection].filter(v => v != null).join(' ')
  const block = gothic(number,22,.99,.135,.15)
  const w = Math.max(236,main.width+end.width+84,block.width+48)
  const d = drawing(w,88,.32)
  polygon(d,[[0,0],[w,0],[w,88],[12,88]],'#1c3690',true)
  path(d,`M4.6 4H${w-4}V84H15.5Z`,'#fff',2)
  const baseline = number ? 47 : 59
  put(d,main,21,baseline)
  put(d,end,w-15,baseline,'#fff','right')
  put(d,block,w-15,79,'#fff','right')
  return d
}

export function chicago(sign: Sign) {
  const { name, prefix, suffix } = abbreviate('chicago',sign.name)
  const start = gothic(prefix,20,.94,.14,.16)
  const main = gothic(name,35,1,.144,.16)
  const end = gothic(suffix,18,.98,.143,.16)
  const x = prefix ? start.width+26 : 15
  const w = x+main.width+15+(suffix ? end.width+13 : 0)
  const d = drawing(w,62,.23)
  panel(d,green,3)
  rect(d,3.5,3.5,w-7,55,1,'#fff',2)
  put(d,start,14,48)
  put(d,main,x,48)
  put(d,end,w-14,48,'#fff','right')
  return d
}

export function newOrleans(sign: Sign) {
  const { name } = abbreviate('new-orleans',sign.name)
  const french = sign.name2 ?? frenchNames.get(name.toLowerCase())?.name
  const main = label(name,'Tinos',41,.93,.014)
  const tab = label(french ?? '','Tinos',15,.94)
  const w = Math.max(264,main.width+58,tab.width+152)
  const top = french ? 24 : 0
  const d = drawing(w,81,.25,top)
  const enamel = '#f0efec', ink = '#19181e'
  panel(d,enamel,5,{ x: 0, y: 0, width: w, height: d.height })
  rect(d,5,top+5,w-10,70,4,ink)
  put(d,main,w/2,top+62,enamel,'center')
  if (french) {
    const width = tab.width+28, x = (w-width)/2
    rect(d,x-2.5,3,width+5,34,3,ink)
    rect(d,x,5.5,width,29,2,enamel)
    put(d,tab,w/2,27,ink,'center')
    for (const side of [-1,1]) {
      const s = side * Math.min(1,(x-7)/57)
      const at = (u: number, v: number) => `${w/2+side*width/2+s*u} ${v}`
      path(d,`M${at(6,26)}L${at(6,10)}L${at(18,20)}L${at(6,26)}
        M${at(14,26)}C${at(20,6)} ${at(37,8)} ${at(38,18)}
        C${at(39,27)} ${at(25,27)} ${at(26,19)}Q${at(28,14)} ${at(32,19)}
        M${at(34,13)}C${at(43,14)} ${at(46,25)} ${at(54,20)}
        Q${at(58,15)} ${at(51,16)}M${at(37,17)}Q${at(43,19)} ${at(44,26)}`,ink,2.3)
    }
  }
  return d
}

// Trace both edges of the iron so the cutout includes the open curls.
function scroll(d: Drawing, y: number, right: boolean) {
  const flip = (x: number) => right ? d.width-x : x
  const bar: Point[] = [], outer: Point[] = [], inner: Point[] = []
  for (let i = 0; i <= 32; i++) {
    const t = i/32
    bar.push([flip(13+t*70),y+13*Math.sin(Math.PI*t)])
  }
  for (let i = 0; i <= 64; i++) {
    const a = Math.PI*(.5+2.1*i/64)
    const r = 7-5*i/64
    const point = (t: number): Point => [flip(48+(r+t)*Math.cos(a)),y+7.5+(r+t)*Math.sin(a)]
    outer.push(point(1.5))
    inner.push(point(-1.5))
  }
  polygon(d,[...bar,...bar.slice().reverse().map(([x,y]): Point => [x,y+3])],'#1a2b26',true)
  polygon(d,[...outer,...inner.reverse()],'#1a2b26',true)
}

export function waikiki(sign: Sign) {
  const { name, suffix } = abbreviate('waikiki',sign.name)
  const main = label(name,'Libre Baskerville',32,.70,.018)
  const end = label(suffix,'Libre Baskerville',13,.74)
  const number = label(String(sign.block ?? ''),'Libre Baskerville',13,.85)
  const pw = number.width+(sign.arrow ? 40 : 22)
  const w = Math.max(193,main.width+end.width+49,pw+20)
  const top = number.width ? 26 : 0, edge = '#e0ebe3'
  const d = drawing(w,58,.23,top,16)
  if (top) {
    const right = sign.arrow === 'right', x = right ? w-pw-7 : 7
    panel(d,edge,3,{ x, y: 0, width: pw, height: 26 })
    rect(d,x+2,2,pw-4,22,2,green)
    put(d,number,x+(sign.arrow === 'left' ? 29 : 11),20)
    if (sign.arrow) arrow(d,x+(right ? pw-23 : 8),13,right,'#fff',.45)
  }
  scroll(d,top+58,false)
  scroll(d,top+58,true)
  panel(d,edge,4)
  rect(d,2.5,top+2.5,w-5,53,2,green)
  put(d,main,15,top+46)
  put(d,end,w-14,top+29,'#fff','right')
  return d
}
