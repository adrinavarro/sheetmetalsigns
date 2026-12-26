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

## Inputs and geometry

`styleFor({ city, country, lat, lon })` returns a style ID or `undefined`.
The IDs are `san-francisco`, `new-york`, `los-angeles`, `london`,
`new-orleans`, `korea`, `paris`, `berlin`, `tokyo`, `hong-kong`, `waikiki`
and `chicago`. City boxes and neighbourhood polygons are approximate. Supply
coordinates for New Orleans and Honolulu, or explicitly name the French
Quarter or Waikīkī. Country `KR` selects Korea regardless of city.

`Sign` requires `name`. Other fields are optional:

- `name2`: romanisation, local script or French. Automatic French labels are
  limited to [St. Ann](https://vcs.hnoc.org/property_info.php?cotpage=2&lot=18519)
  and [Chartres](https://vcs.hnoc.org/property_info.php?lot=18488).
- `block`: string or number; `arrow`: `'left'` or `'right'`; `suffixDirection`:
  e.g. `'W'` for a Los Angeles block.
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

San Francisco, New York, Los Angeles and Chicago use centre-line lettering.
San Francisco fits stock blanks by changing letter widths and spacing; names
too long for the narrowest series get a longer blank. Unsupported runs use
Overpass. Characters outside the bundled coverage, including Japanese,
Chinese and uncommon Hangul, require device fonts; full-width characters
are estimated at one em. See [FONTS.md](FONTS.md) for file sizes and licenses.

## Development

Use `npm ci`, `npm test` and `npm run build`. Serve the repository root with
any static server and open `/demo/`, or run `npm run demo` and visit
`http://127.0.0.1:8000/demo/`. With Playwright Chromium installed,
`npm run preview` checks both renderers and a worker and saves `.pictures/`.

The WOFF2 files and advances are checked in. Only regeneration (`npm run fonts`)
needs Python 3 with `fonttools[woff]`. The script reads Fontsource packages,
checks name reservations, subsets Gothic A1 and regenerates the inventory.
Code: [MIT](LICENSE). Bundled fonts: SIL OFL 1.1.
