import { center, drawing, polygon, type Point } from './drawing.js'
import { label } from './fonts.js'
import type { Sign } from './names.js'

// 道路の通称名 (119-B): the two-ended blade identifies the crossing street.
function crossingStreet({ name, name2 }: Sign) {
  const first = name.trim(), second = name2?.trim() ?? ''
  const [local, roman] = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(first)
    ? [first, second] : [second, first]
  const main = label(local, 'Japanese', 32, .12)
  const sub = label(roman, 'Overpass', local ? 15 : 26)
  const w = Math.max(300, main.width+98, sub.width+98)
  const d = drawing(w, 90, .3)
  const blue = '#0066b3'
  const blade = (tip: number, shoulder: number, inset: number): Point[] => [
    [tip,45], [shoulder,inset], [w-shoulder,inset],
    [w-tip,45], [w-shoulder,90-inset], [shoulder,90-inset],
  ]
  polygon(d, blade(0,26,0), '#fff', true)
  polygon(d, blade(2.3,27,2), blue)
  polygon(d, blade(29,41,7), '#fff')
  center(d, main, roman ? 49 : 59, blue)
  center(d, sub, local ? 76 : 58, blue)
  return d
}

export const japan = {
  yokohama: crossingStreet,
  osaka: crossingStreet,
  nagoya: crossingStreet,
  sapporo: crossingStreet,
  fukuoka: crossingStreet,
}
