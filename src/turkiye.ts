import { arrow } from './america.js'
import { lines } from './americas.js'
import { center, drawing, frame, panel, path, plate, put, rect } from './drawing.js'
import { label } from './fonts.js'
import type { Sign } from './names.js'

const white = '#fbfaf7'
const text = (value?: string | number) => String(value ?? '').trim().replace(/\s+/g,' ')
const upper = (value?: string | number) => text(value).toLocaleUpperCase('tr')

const kinds = new Set(['caddesi','cadde','cad.','cd.','sokağı','sokak','sok.','sk.','bulvarı','bulvar','blv.','meydanı',
  'yokuşu','çıkmazı','çıkmaz','geçidi','yolu','merdiveni','merdivenleri','aralığı','köprüsü','parkı'])

function road(name: string) {
  const words = text(name).split(' ')
  const kind = words.length > 1 && kinds.has(words[words.length-1].toLocaleLowerCase('tr')) ? words.pop()! : ''
  return { street: words.join(' '), kind }
}

// The bottom strip takes the district's colour. Screen equivalents of the Pantone inks:
// en.wikipedia.org/wiki/Street_signs_of_Istanbul
const colors: [string,string][] = [
  ['#64a70b','Çatalca Çekmeköy Güngören Kağıthane'],
  ['#007680','Bayrampaşa Kadıköy Silivri'],
  ['#5cb8b2','Bağcılar Büyükçekmece Fatih Sultanbeyli'],
  ['#7474c1','Adalar Avcılar Sarıyer'],
  ['#00a9e0','Beşiktaş Küçükçekmece Pendik Sultangazi'],
  ['#e35205','Bakırköy Esenler Kartal Sancaktepe Şişli'],
  ['#a05eb5','Ataşehir Bahçelievler Beyoğlu Tuzla'],
  ['#d2778a','Beylikdüzü Gaziosmanpaşa Maltepe'],
  ['#996017','Eyüpsultan Eyüp Şile Üsküdar'],
  ['#c6579a','Arnavutköy Beykoz Zeytinburnu'],
  ['#d9c756','Başakşehir Ümraniye'],
  ['#949300','Esenyurt'],
]
const plain = (value: string) => value.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i')
const districts = new Map(colors.flatMap(([color,names]) => names.split(' ').map(name => [plain(name),color] as const)))

function istanbul({ name, name2, district }: Sign) {
  const { street, kind } = road(name)
  const { runs, width } = lines(upper(street),value => label(value,'Barlow Condensed',38,.045),270)
  const type = label(upper(kind),'Barlow Condensed',19,.09)
  const hood = label(upper(name2),'Barlow Condensed',8.5,.06)
  const area = label(upper(district),'Barlow Condensed',13,.05)
  const red = 32+runs.length*52+(type.width ? 32 : 0)
  const strip = hood.width || area.width ? 14 : 0, foot = area.width ? 26 : 0
  const w = Math.max(316,width+36,type.width+36,hood.width+36,area.width+36)
  const d = plate(w,red+strip+foot,.4*(red+strip+foot)/213,'#a81e2d',3)
  runs.forEach((run,i) => put(d,run,17,60+52*i,white))
  put(d,type,17,60+52*runs.length-13,white)
  if (strip) {
    rect(d,0,red,w,strip,0,white)
    put(d,hood,18,red+11.3,'#a81e2d')
  }
  if (foot) {
    // Round only the strip's outer corners.
    path(d,`M0 0H${w}V${foot-3}Q${w} ${foot} ${w-3} ${foot}H3Q0 ${foot} 0 ${foot-3}Z`,
      districts.get(plain(text(district))) ?? '#6b6d70',0,0,red+strip)
    put(d,area,17,red+strip+19.5,white)
  }
  frame(d,.8,'#00000030',1.2,2)
  return d
}

function ankara({ name, name2, district, range }: Sign) {
  const { street, kind } = road(name)
  const { runs, width } = lines(upper(street),value => label(value,'Barlow Condensed',30,.075),180)
  const type = label(kind,'Cabin',23)
  const place = label([upper(name2),upper(district)].filter(Boolean).join(' - '),'Encode Sans Condensed',9,.03)
  const from = label(text(range?.from),'Encode Sans Condensed',11), to = label(text(range?.to),'Encode Sans Condensed',11)
  const numbers = from.width && to.width ? from.width+to.width+30 : 0
  const w = Math.max(300,width+48,type.width+48,place.width+numbers+(numbers ? 72 : 48))
  const body = 26+42*runs.length+(type.width ? 40 : 6), foot = place.width || numbers ? 27 : 0
  const d = plate(w,body+foot,.45*(body+foot)/177,'#8a2532',2)
  runs.forEach((run,i) => put(d,run,24,52+42*i,white))
  put(d,type,24,52+42*(runs.length-1)+38,'#f0dcda')
  if (foot) {
    rect(d,0,body,w,foot,0,'#3a3b3e')
    put(d,place,24,body+18,white)
    if (numbers) {
      put(d,to,w-20,body+19,white,'right')
      put(d,from,w-20-to.width-30,body+19,white,'right')
      path(d,'M0 0H20M4 -3L0 0L4 3M16 -3L20 0L16 3',white,1.3,w-20-to.width-25,body+13.5)
    }
  }
  return d
}

function izmir({ name, block, arrow: direction }: Sign) {
  const { street, kind } = road(name)
  const { runs, width } = lines(upper(street),value => label(value,'Barlow Condensed',44,.03),210)
  const type = label(upper(kind),'Barlow Condensed',29,.03)
  const note = label(text(block) && `(TN: ${text(block)})`,'Barlow Condensed',13,.02)
  const w = Math.max(250,width+64,type.width+64)
  const h = Math.max(212,86+runs.length*56+(type.width ? 44 : 0)), n = 17
  const d = drawing(w,h,.45*h/212)
  panel(d,'#1d2f66',4)
  // The enamel's inset line steps around each corner in a quarter circle.
  const a = 9, r = w-a, b = h-a
  path(d,`M${a+n} ${a}H${r-n}A${n} ${n} 0 0 0 ${r} ${a+n}V${b-n}A${n} ${n} 0 0 0 ${r-n} ${b}H${a+n}A${n} ${n} 0 0 0 ${a} ${b-n}V${a+n}A${n} ${n} 0 0 0 ${a+n} ${a}Z`,white,2.4)
  const block0 = runs.length*56+(type.width ? 40 : 0)
  const top = (h-26-block0)/2+8
  runs.forEach((run,i) => center(d,run,top+44+56*i,white))
  center(d,type,top+block0-3,white)
  put(d,note,30,h-22,white)
  if (direction === 'left' || direction === 'right') arrow(d,w-70,h-27,direction === 'right',white,1.2)
  else if (direction === 'both') arrow(d,w-78,h-27,'both',white,1.15)
  return d
}

export const turkiye = { istanbul, ankara, izmir }
