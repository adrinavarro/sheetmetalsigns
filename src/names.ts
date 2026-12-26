export type Sign = {
  name: string
  name2?: string
  block?: string | number
  arrow?: 'left' | 'right'
  suffixDirection?: string
  district?: string | number
  range?: { from: string | number; to: string | number }
}

const cities = {
  'san-francisco': ['san francisco', 'sf'],
  'new-york': ['new york', 'new york city', 'nyc', 'manhattan', 'brooklyn', 'queens', 'bronx', 'staten island'],
  'los-angeles': ['los angeles', 'la'],
  london: ['london', 'city of london', 'westminster'],
  'new-orleans': ['french quarter', 'vieux carre', 'new orleans french quarter'],
  korea: ['seoul', '서울', '서울특별시', 'busan', 'incheon', 'gimpo', 'south korea', 'korea'],
  paris: ['paris'],
  berlin: ['berlin'],
  tokyo: ['tokyo', '東京', '東京都'],
  'hong-kong': ['hong kong', '香港', 'kowloon'],
  waikiki: ['waikiki', 'honolulu waikiki'],
  chicago: ['chicago'],
}
export type StyleId = keyof typeof cities
export type Location = { city?: string; country?: string; lat?: number; lon?: number }

// South, west, north, east. These are lookup hints, not municipal boundaries.
const boxes: Partial<Record<StyleId, [number, number, number, number]>> = {
  'san-francisco': [37.707, -122.52, 37.834, -122.35],
  'new-york': [40.49, -74.26, 40.92, -73.7],
  'los-angeles': [33.70, -118.67, 34.34, -118.15],
  london: [51.28, -0.51, 51.69, 0.34],
  korea: [33.1, 126.1, 38.62, 129.7],
  paris: [48.81, 2.22, 48.91, 2.48],
  berlin: [52.33, 13.08, 52.68, 13.77],
  tokyo: [35.51, 139.55, 35.9, 139.93],
  'hong-kong': [22.15, 113.82, 22.56, 114.44],
  chicago: [41.64, -87.95, 42.03, -87.52],
}

// Canal, Rampart, Esplanade and the bend of the Mississippi.
const quarter = [
  [29.9490, -90.0624], [29.9569, -90.0730], [29.9666, -90.0639],
  [29.9607, -90.0547], [29.9564, -90.0592], [29.9523, -90.0614],
]
const waikiki = [
  [21.2825, -157.841], [21.2891, -157.835], [21.2838, -157.823],
  [21.2748, -157.813], [21.2664, -157.822], [21.2759, -157.834],
]

function inside(lat: number, lon: number, polygon: number[][]) {
  let hit = false
  let [y, x] = polygon[polygon.length - 1]
  for (const [v, u] of polygon) {
    if ((v > lat) !== (y > lat) && lon < (x - u) * (lat - v) / (y - v) + u) hit = !hit
    y = v
    x = u
  }
  return hit
}

function key(text = '') {
  return text.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
    .toLowerCase().replace(/[-_,.\s]+/g, ' ').trim()
}

export function styleFor({ city, country, lat, lon }: Location): StyleId | undefined {
  const place = key(city)
  if (['kr', 'kor', 'korea', 'south korea', 'republic of korea', '대한민국'].includes(key(country))) return 'korea'
  if (lat !== undefined && lon !== undefined) {
    if (inside(lat, lon, quarter)) return 'new-orleans'
    if (inside(lat, lon, waikiki)) return 'waikiki'
    if (['new orleans', 'nola', 'honolulu', ...cities['new-orleans'], ...cities.waikiki].includes(place)) return
    for (const id of Object.keys(boxes) as StyleId[]) {
      const [s, w, n, e] = boxes[id]!
      if (lat >= s && lat <= n && lon >= w && lon <= e) return id
    }
  }
  return (Object.keys(cities) as StyleId[]).find(id => cities[id].includes(place))
}

const directions: Record<string, string> = { NORTH: 'N', SOUTH: 'S', EAST: 'E', WEST: 'W' }
const endings = {
  ST: ['STREET', 'ST'], AVE: ['AVENUE', 'AVE', 'AV'], BLVD: ['BOULEVARD', 'BLVD', 'BL'],
  DR: ['DRIVE', 'DR'], RD: ['ROAD', 'RD'], LN: ['LANE', 'LN'], WAY: ['WAY'],
  PLAZA: ['PLAZA', 'PLZ'], TER: ['TERRACE', 'TER', 'TERR'], CT: ['COURT', 'CT'],
  PL: ['PLACE', 'PL'], ALY: ['ALLEY', 'ALY'], HWY: ['HIGHWAY', 'HWY'],
  PKWY: ['PARKWAY', 'PKWY'], CIR: ['CIRCLE', 'CIR'], SQ: ['SQUARE', 'SQ'],
}

export function abbreviate(style: StyleId, input: string) {
  let name = input.normalize('NFC').trim().replace(/\s+/g, ' ')
  let prefix = '', suffix = ''
  if (['san-francisco', 'new-york', 'los-angeles', 'chicago', 'waikiki', 'new-orleans'].includes(style)) {
    const words = name.split(' ')
    const last = words[words.length - 1].toUpperCase().replace(/\.$/, '')
    const type = Object.entries(endings).find(([, list]) => list.includes(last))?.[0]
    if (words.length > 1 && type && (style !== 'new-orleans' || type === 'ST')) {
      words.pop()
      suffix = type
    }
    name = words.join(' ')
  }
  switch (style) {
    case 'san-francisco':
      if (suffix === 'ST' || (suffix === 'AVE' && !/\b\d+(?:st|nd|rd|th)?$/i.test(name))) suffix = ''
      name = [name.toUpperCase(), suffix].filter(Boolean).join(' ')
      suffix = ''
      break
    case 'new-york':
    case 'chicago': {
      name = name.toUpperCase().replace(/^(NORTH|SOUTH|EAST|WEST)(?= )/, d => directions[d])
      if (style === 'new-york') {
        name = name.replace(/\b(\d+)(ST|ND|RD|TH)\b/g, '$1')
        if (suffix === 'AVE') suffix = 'AV'
      } else if (/^[NSEW]\.? /.test(name)) {
        prefix = name[0]
        name = name.slice(name.indexOf(' ') + 1)
      }
      break
    }
    case 'los-angeles':
      if (suffix === 'BLVD') suffix = 'BL'
      if (suffix === 'AVE') suffix = 'AV'
      suffix = suffix.slice(0, 1) + suffix.slice(1).toLowerCase()
      break
    case 'waikiki':
      name = name.toUpperCase()
      if (suffix === 'AVE') suffix = 'AV'
      break
    case 'new-orleans':
      if (name === name.toUpperCase() || name === name.toLowerCase()) {
        name = name.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase())
      }
      name = name.replace(/^(?:st\.?|saint) /i, 'St. ')
      suffix = ''
      break
    case 'paris':
    case 'london':
      name = name.toUpperCase()
  }
  return { name, prefix, suffix }
}

export const frenchNames = new Map([
  ['chartres', { name: 'Rue de Chartres', source: 'https://vcs.hnoc.org/property_info.php?lot=18488' }],
  ['st. ann', { name: 'Rue Ste. Anne', source: 'https://vcs.hnoc.org/property_info.php?cotpage=2&lot=18519' }],
])
