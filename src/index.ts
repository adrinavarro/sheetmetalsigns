import { chicago, historicLA, honolulu, losAngeles, newOrleans, newYork, sanFrancisco, waikiki } from './america.js'
import { berlin, hongKong, korea, london, paris, tokyo } from './world.js'
import { europe } from './europe.js'
import { americas } from './americas.js'
import { asia } from './asia.js'
import { neighbourhoods } from './neighbourhoods.js'
import { dimensions, needed, paint, svg, type Context, type Size } from './drawing.js'
import { load, type FontOptions } from './fonts.js'
import type { Sign, StyleId } from './names.js'

export { abbreviate, styleFor, type Location, type Sign, type StyleId } from './names.js'
export type { Box, Context, Measurement, Point, Size } from './drawing.js'
export type { Font, FontOptions } from './fonts.js'

const styles = {
  'san-francisco': sanFrancisco, 'new-york': newYork, 'los-angeles': losAngeles,
  london, 'new-orleans': newOrleans, korea, paris, berlin, tokyo, 'hong-kong': hongKong,
  'los-angeles-historic': historicLA, honolulu, waikiki, chicago,
  ...europe, ...americas, ...asia, ...neighbourhoods,
}

function layout(style: StyleId, sign: Sign) {
  if (!sign.name.trim()) throw new RangeError('A street name is required')
  return styles[style](sign)
}

export function measure(style: StyleId, sign: Sign) {
  return dimensions(layout(style, sign))
}

export function fontsFor(style: StyleId, sign: Sign) {
  return needed(layout(style, sign))
}

export function loadFonts(style: StyleId, sign: Sign, options: FontOptions) {
  return load(fontsFor(style, sign), options)
}

export function draw(ctx: Context, style: StyleId, sign: Sign, size: Size) {
  paint(ctx, layout(style, sign), size)
}

export function toSVG(style: StyleId, sign: Sign) {
  return svg(layout(style, sign))
}
