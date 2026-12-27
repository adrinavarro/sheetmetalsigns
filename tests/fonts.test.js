import { openSync } from 'fontkit'
import { afterEach, expect, it, vi } from 'vitest'
import { examples } from '../demo/signs.js'
import { draw, fontsFor, loadFonts, toSVG } from '../src/index.ts'
import { metrics, syllables } from '../src/advances.ts'

const files = new Map()
function face(file) {
  if (!files.has(file)) files.set(file,openSync(`fonts/${file}`))
  return files.get(file)
}

it.each(Object.keys(metrics))('%s contains every claimed glyph with its recorded advance', file => {
  const [,,em,chars,widths] = metrics[file]
  const font = face(file)
  expect(font.unitsPerEm).toBe(em)
  const glyphs = Array.from(chars, c => font.glyphForCodePoint(c.codePointAt(0)))
  expect(glyphs.some(g => !g.id),file).toBe(false)
  expect(glyphs.map(g => g.advanceWidth),file).toEqual(widths)
})

it('ships exactly the KS X 1001 syllables plus digits, spaces and ASCII punctuation', () => {
  const decoder = new TextDecoder('euc-kr',{fatal:true})
  let expected = ''
  for (let row=0xb0; row<=0xc8; row++) {
    for (let col=0xa1; col<=0xfe; col++) expected += decoder.decode(Uint8Array.of(row,col))
  }
  expect(syllables).toBe(expected)
  const font = face(fontsFor('korea',{name:'풍무로69번길'})[0].file)
  const codes = font.characterSet.filter(c => c !== 0xffff)
  expect(codes.filter(c => c>=0xac00 && c<=0xd7a3)).toEqual(Array.from(expected,c => c.codePointAt(0)))
  expect(codes.every(c => c >= 0xac00 || (c >= 32 && c <= 126 && !/[a-z]/i.test(String.fromCharCode(c))))).toBe(true)
  expect([...expected].every(c => font.glyphForCodePoint(c.codePointAt(0)).advanceWidth === 1020)).toBe(true)
})

it('covers demo text except for scripts supplied by device fonts', () => {
  for (const [style,,signs] of examples) for (const sign of signs) {
    const svg = toSVG(style,sign)
    const required = fontsFor(style,sign)
    for (const [,family,text] of svg.matchAll(/<text [^>]*font-family="([^"]+)"[^>]*>([^<]*)<\/text>/g)) {
      if (/Hiragino Sans|PingFang HK/.test(family)) continue
      const fonts = required.filter(f => family.includes(`&quot;${f.family}&quot;`)).map(f => face(f.file))
      const device = /[\p{Script=Greek}\p{Script=Thai}\p{Script=Han}\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Devanagari}\p{Script=Kannada}]/u
      const missing = [...text].filter(c => !device.test(c) && !fonts.some(f => f.hasGlyphForCodePoint(c.codePointAt(0))))
      expect(missing,`${style}: ${text}`).toEqual([])
    }
  }
  expect(fontsFor('tokyo',{name:'永代通り'})).toEqual([])
  expect(fontsFor('waikiki',{name:'Kalākaua Avenue'})).toHaveLength(2)
  expect(fontsFor('berlin',{name:'Lüderitzstraße'})).toHaveLength(1)
})

afterEach(() => vi.unstubAllGlobals())

it('shares concurrent loads within a font set, retries failures and refuses to paint before loading', async () => {
  const fontSet = new Set()
  const options = {base:'https://example.test/fonts',fontSet}
  const sign = {name:'Baker Street'}
  const ctx = {canvas:{ownerDocument:{fonts:fontSet}}}
  expect(() => draw(ctx,'london',sign,500)).toThrow(/loadFonts/)
  const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockImplementation(function () {
    this.status = 'loaded'
    return Promise.resolve(this)
  })
  vi.stubGlobal('FontFace',class {
    constructor(family,url,{weight}) { Object.assign(this,{family,url,weight,load}) }
  })
  await expect(loadFonts('london',sign,options)).rejects.toThrow('offline')
  await Promise.all([loadFonts('london',sign,options),loadFonts('london',sign,options)])
  await loadFonts('london',sign,options)
  expect(load).toHaveBeenCalledTimes(2)
  expect(fontSet.size).toBe(1)
  expect([...fontSet][0].url).toContain('https://example.test/fonts/archivo-narrow-latin-700-normal.woff2')
  await loadFonts('london',sign,{...options,fontSet:new Set()})
  expect(load).toHaveBeenCalledTimes(3)
})
