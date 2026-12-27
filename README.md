# sheetmetalsigns

Street name signs as inline SVG or Canvas, including `OffscreenCanvas` in a
worker. No runtime dependencies. The dimensions are visual estimates for
scenes, not fabrication specifications.

[Try Sign Maker](https://tactile.earth/signs/) to preview a street name in
all 71 styles and download a transparent PNG. Local examples appear by default;
type a name to compare it across cities, or clear it to restore the examples.
These are city-inspired illustrations, not exact reproductions of municipal standards.
For example, Athens uses drawn capitals based on the [Ermou plaque](https://commons.wikimedia.org/wiki/File:Place_name_sign,_Odos_Ermou_(cropped).jpg).
Cinzel approximates carved Roman lettering, Stardos Stencil suggests Venice’s
[painted nizioleti](https://www.anordestdiche.com/cosa-sono-i-nizioleti-sui-muri-di-venezia-indicano-i-nomi-delle-calli/),
and Roboto Slab stands in for Vienna’s [Lapidar](https://www.derstandard.at/story/2000146385707/grafikdesigner-erwin-k-bauerdie-schrift-des-strassenschilds-wirkt-irgendwie-gemuetlich).

Choose a city and neighbourhood explicitly (e.g. `toronto-koreatown` or
`london-banglatown`). Chinatown variants cover San Francisco, New York,
Los Angeles, Honolulu, Vancouver and London. Only street-name plates are
included, not standalone neighbourhood markers.

The Dubai style depicts the red horse plate from Zaa'beel 1, not a citywide
colour. [Dubai uses five colours across its areas](https://www.wam.ae/en/article/c2mg2z8-urban-planning-committee-rta-and-dubai).

Sydney follows [City of Sydney drawing 6.2.1](https://www.cityofsydney.nsw.gov.au/-/media/corporate/files/publications/design-codes-technical-specifications/sydney-streets-technical-specifications-2025/standard-drawings/c6-road-signage-and-pavement-markings.pdf#page=2)
and the [George Street blade](https://commons.wikimedia.org/wiki/File:George_Street,_Sydney_sign.jpg).
Use `block` for the optional address range. Gill Sans Regular is used when
installed; bundled Cabin Regular provides the fallback and layout metrics.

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

## Inputs and geometry

`styleFor({ city, country, lat, lon })` returns a style ID or `undefined`.
See the [full list of style IDs and examples](demo/signs.js). Most styles
require a city name. City boxes and the polygons for New York, the French
Quarter and Waikīkī are approximate. Honolulu defaults to `honolulu`;
coordinates inside Waikīkī or the neighbourhood name select `waikiki`.
Los Angeles defaults to `los-angeles`; choose `los-angeles-historic` for
the [mid-century shotgun sign](https://militantangeleno.blogspot.com/2011/03/signs-of-times.html).
Supply coordinates for New Orleans or explicitly name the French Quarter.
Country codes are case-insensitive
(two-letter codes such as `US`, `GB`, `FR`, `DE`, `JP`, `HK`, `KR`). A conflicting country rules out
a match. `KR` alone selects Korea.

`Sign` requires `name`. Other fields are optional:

- `name2`: a second line, such as a romanisation, local script or short
  biography in Rio. `name3` adds a third line in Jerusalem. No automatic
  translation is performed. In the French Quarter `name2`
  overrides the [sourced French names](src/names.ts). The list includes
  historical names; individual modern plates may differ.
- `block`: string or number; `arrow`: `'left'` or `'right'`; `suffixDirection`:
  e.g. `'W'` for a Los Angeles block.
- `outer`: the end away from the pole, `'left'` or `'right'`. Switch it for
  the back face of a Los Angeles, Korean, Tokyo or Hong Kong sign. It moves
  the slant, point or chevron without reversing the lettering or Korean range
  arrow. If omitted, the shape follows `arrow`, then defaults to `'left'`.
- `district`: postcode, district, neighbourhood or directional quadrant.
  `range: { from, to }` supplies the Korean address range.

`abbreviate(style, name)` returns the displayed `name`, `prefix` and `suffix`.
`measure` needs no canvas or loaded fonts. It returns total `width` and
`height`, `plate: { x, y, width, height }` for the main plate, and `outline`,
an array of polygons of `[x, y]` points. All coordinates are metres from the
top left, y down. Close each ring and union the solid parts; curves are sampled.
`draw` fits and centres the whole drawing in `{ width, height }` pixels, or
accepts pixels per metre as a number or `{ scale }`. It leaves the surrounding
pixels untouched, so clear reused canvases first.

San Francisco, New York, both Los Angeles styles, Honolulu and Chicago use centre-line lettering.
San Francisco fits stock blanks by changing letter widths and spacing; names
too long for the narrowest series get a longer blank. Unsupported runs use
Overpass. Characters outside the bundled coverage, including Japanese,
Chinese, Bengali, Arabic, Hebrew, Thai, Devanagari and uncommon Hangul,
require device fonts; full-width characters
are estimated at one em. See [FONTS.md](FONTS.md) for file sizes and licenses.

## Development

Use `npm ci`, `npm test` and `npm run build`. Serve the repository root with
any static server and open `/demo/`, or run `npm run demo` and visit
`http://127.0.0.1:8000/demo/`. With Playwright Chromium installed,
`npm run preview` checks both renderers and a worker and saves `.pictures/`.

`npm run maker` builds the standalone Sign Maker in `maker/dist/`. Serve that
directory at `/signs/` or any other directory URL with a trailing slash.

The WOFF2 files and advances are checked in. Only regeneration (`npm run fonts`)
needs Python 3 with `fonttools[woff]`. The script reads Fontsource packages,
checks name reservations, subsets Gothic A1 and regenerates the inventory.
Code: [MIT](LICENSE). Bundled fonts: SIL OFL 1.1 or Apache 2.0 (Roboto Slab).
