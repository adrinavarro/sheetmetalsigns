# sheetmetalsigns

Street name signs as inline SVG or Canvas, including `OffscreenCanvas` in a
worker. No runtime dependencies. The dimensions are visual estimates for
scenes, not fabrication specifications.

```js
import { draw, loadFonts, measure, toSVG } from 'sheetmetalsigns'

const style = 'london'
const sign = { name: 'Oxford Street', district: 'W1' }
const { width, height } = measure(style, sign)
const canvas = document.querySelector('canvas')
canvas.width = 640
canvas.height = Math.round(640 * height / width)
await loadFonts(style, sign, { base: '/fonts/' })
draw(canvas.getContext('2d'), style, sign, canvas)
const svg = toSVG(style, sign)
```

Serve `fonts/` at `base` and **await `loadFonts` before drawing**. It loads
only the files returned by `fontsFor(style, sign)` (`family`, `weight`, `file`),
once per font set, including concurrent calls. It defaults to `document.fonts`
or the worker's `self.fonts`; pass `fontSet` to target another realm. Use an
absolute base URL in a blob worker. `draw` throws if a required face isn't
loaded. Insert the SVG **inline** in the same document: the string references
font families, not embedded binaries. An isolated SVG viewer needs those
faces registered separately.

## Transit lettering

```js
import { loadTransitFonts } from 'sheetmetalsigns'

const text = 'Baker Street'
const { family, weight } = await loadTransitFonts('tube', text, { base: '/fonts/' })
ctx.font = `${weight} 36px ${family}`
ctx.fillText(text, 16, 48)
```

`transitFont(system, text)` returns `{ family, weight, fonts }` without loading.
`loadTransitFonts` returns the same descriptor after loading the required files.
Measure after loading; fit long labels by reducing the font size or widening the
panel, not by passing a maximum width to `fillText`. These are visual choices,
not agency endorsements or exact reproductions.

| System IDs | Type choice |
| --- | --- |
| `nyc`, `bart`, `chicago`, `sao-paulo` | Local Helvetica first, then Helvetica Neue, Arial and sans-serif. No Helvetica files are distributed. |
| `washington` | Local [Helvetica Now Medium](https://www.wmata.com/initiatives/plans-and-projects/wayfinding/wayfinding-faq.html), then the Helvetica stack. |
| `tube` | Daikonic Transit Sans 600, not Johnston. London street plates retain Archivo Narrow. |
| `metro`, `mrt` | Barlow Condensed for Paris and Singapore, in place of Parisine and [Stroudley](https://jooferj.github.io/resources/tsm/LTA%20Transit%20Signage%20Manual%20Volume%201.pdf). Singapore adds device Chinese and Tamil. |
| `muni`, `vta`, `skyline`, `mexico-city`, `bangkok` | [Barlow](https://github.com/jpt/barlow) 600, including Hawaiian ʻokina and kahakō. Thai uses device Noto Sans Thai when installed. Barlow is not the Bay Area's [FF Transit](https://mtc.ca.gov/sites/default/files/documents/2026-02/RegionalNetworkIdentityDesignGuide260217.pdf). |
| `mtr` | Local Source Sans 3, plus MetroSong TC for Han text only (4 MB). |
| `tokyo-metro`, `toei` | Device Japanese Gothic faces, including Noto Sans JP. |
| `stockholm`, `prague` | Overpass 600 instead of [SL Gothic](https://www.red-dot.org/project/sl-stockholm-public-transport-25816/) and [Metron](https://luc.devroye.org/fonts-48695.html). |

## Inputs and geometry

`styleFor({ city, country, lat, lon })` returns a style ID or `undefined`.
The IDs are `san-francisco`, `new-york`, `los-angeles`, `london`,
`new-orleans`, `korea`, `paris`, `berlin`, `tokyo`, `hong-kong`, `waikiki`
and `chicago`. City boxes and the polygons for New York, the French Quarter
and Waikīkī are approximate. Supply coordinates for New Orleans and Honolulu,
or explicitly name the neighbourhood. Country codes are case-insensitive
(`US`, `GB`, `FR`, `DE`, `JP`, `HK`, `KR`). A conflicting country rules out
a match. `KR` alone selects Korea.

Choose `generic` yourself for a plain slate sign with the name as written, an optional smaller `name2` and `green: true` for a green plate. `styleFor` never picks it.

`Sign` requires `name`. Other fields are optional:

- `name2`: romanisation, local script or French. In the French Quarter this
  overrides the [sourced French names](src/names.ts). The list includes
  historical names; individual modern plates may differ.
- `block`: string or number; `arrow`: `'left'` or `'right'`; `suffixDirection`:
  e.g. `'W'` for a Los Angeles block.
- `outer`: the end away from the pole, `'left'` or `'right'`. Switch it for
  the back face of a Los Angeles, Korean, Tokyo or Hong Kong sign. It moves
  the slant, point or chevron without reversing the lettering or Korean range
  arrow. If omitted, the shape follows `arrow`, then defaults to `'left'`.
- `district`: London postcode district or Paris arrondissement number.
  `range: { from, to }` supplies the Korean address range.

`abbreviate(style, name)` returns the displayed `name`, `prefix` and `suffix`.
`measure` needs no canvas or loaded fonts. It returns total `width` and
`height`, `plate: { x, y, width, height }` for the main plate, and `outline`,
an array of polygons of `[x, y]` points. All coordinates are metres from the
top left, y down. Close each ring and union the solid parts; curves are sampled.
`draw` fits and centres the whole drawing in `{ width, height }` pixels, or
accepts pixels per metre as a number or `{ scale }`. It leaves the surrounding
pixels untouched, so clear reused canvases first.

Street fonts keep their natural proportions. Berlin uses [DINish](https://github.com/playbeing/dinish)
as a German road-sign approximation, not a replica of Berlin street lettering.
San Francisco, New York, Los Angeles and Chicago use centre-line lettering.
San Francisco fits stock blanks by changing letter widths and spacing; names
too long for the narrowest series get a longer blank. Unsupported runs use
Overpass. Characters outside the bundled coverage, including Japanese,
Chinese and uncommon Hangul, require device fonts. Plain signs measure them
on a canvas when available and estimate by script otherwise. See [FONTS.md](FONTS.md) for file sizes and licenses.

## Development

Use `npm ci`, `npm test` and `npm run build`. Serve the repository root with
any static server and open `/demo/`, or run `npm run demo` and visit
`http://127.0.0.1:8000/demo/`. With Playwright Chromium installed,
`npm run preview` checks both renderers and a worker and saves `.pictures/`.

The WOFF2 files and advances are checked in. Only regeneration (`npm run fonts`)
needs Python 3 with `fonttools[woff]`. The script reads Fontsource packages,
checks name reservations, subsets Gothic A1 and regenerates the inventory.
The two transit-only assets use the pinned sources in [FONTS.md](FONTS.md):
copy the upright Daikonic WOFF2 unchanged with its OFL and NOTICE, and run
`fonttools ttLib.woff2 compress MetroSongTC-Medium.ttf -o fonts/MetroSongTC-Medium.woff2`
with the upstream LICENSE alongside as `fonts/MetroSong-OFL.txt`.
Code: [MIT](LICENSE). Bundled fonts: SIL OFL 1.1.
