import { draw, letteringFor, loadFonts, measure, toSVG } from '../dist/index.js'
import { typefaces } from './typefaces.js'
import { examples } from '../demo/signs.js'

const street = document.querySelector('#street')
const detail = document.querySelector('#detail')
const third = document.querySelector('#third')
const samples = document.querySelector('#samples')
const search = document.querySelector('#search')
const styles = document.querySelector('#styles')
const canvas = document.querySelector('canvas')
const message = document.querySelector('[role=alert]')
const save = document.querySelector('#save')
const fonts = { base: './fonts/' }
const fields = {
  ...Object.fromEntries(examples.filter(([id]) => id.endsWith('-chinatown'))
    .map(([id]) => [id, ['name2', 'Chinese name']])),
  'london-banglatown': ['name2', 'Bengali name'],
  'toronto-koreatown': ['name2', 'Korean inscription'],
  'san-francisco': ['block', 'Block'],
  'los-angeles': ['block', 'Block'],
  'los-angeles-historic': ['block', 'Block'],
  honolulu: ['block', 'Block'],
  'beverly-hills': ['block', 'Block'],
  waikiki: ['block', 'Block'],
  london: ['district', 'Postcode district'],
  paris: ['district', 'Arrondissement'],
  'new-orleans': ['name2', 'French name'],
  korea: ['name2', 'Romanization'],
  seoul: ['name2', 'Romanization'],
  generic: ['name2', 'Second line'],
  warsaw: ['district', 'District'],
  szczecin: ['district', 'District'],
  toronto: ['district', 'Neighbourhood'],
  dhaka: ['name2', 'English name'],
  'dubai-zaabeel': ['name2', 'Arabic name'],
  'rio-corner': ['name2', 'Biography'],
  tokyo: ['name2', 'Second line'],
  'hong-kong': ['name2', 'Second line'],
  macau: ['name2', 'Chinese name'],
  dubai: ['name2', 'Arabic name'],
  ...Object.fromEntries(['helsinki', 'brussels', 'dublin', 'athens', 'bangkok', 'taipei',
    'shanghai', 'beijing', 'mumbai', 'jerusalem', 'wellington']
    .map(id => [id, ['name2', 'Second line']])),
  'rio-de-janeiro': ['name2', 'Biography'],
  vienna: ['district', 'District'],
  prague: ['district', 'District'],
  budapest: ['district', 'District'],
  liverpool: ['district', 'Postcode'],
  istanbul: ['district', 'District'],
  montreal: ['district', 'Borough'],
  vancouver: ['district', 'Neighbourhood'],
  'washington-dc': ['district', 'Quadrant'],
  seattle: ['district', 'Direction'],
  portland: ['district', 'Direction'],
  philadelphia: ['block', 'Block'],
  stockholm: ['block', 'Block range'],
  sydney: ['block', 'Address range'],
  'buenos-aires': ['block', 'Block range'],
}

const extraFields = {
  toronto: ['block', 'Address'],
  mumbai: ['name3', 'Marathi district'],
  'rio-de-janeiro': ['district', 'District'],
  jerusalem: ['name3', 'Third line'],
  'san-francisco-chinatown': ['block', 'Block'],
  'los-angeles-chinatown': ['block', 'Block'],
  'honolulu-chinatown': ['block', 'Block'],
  'vancouver-chinatown': ['block', 'Block'],
  'london-chinatown': ['district', 'Postcode district'],
  'london-banglatown': ['district', 'Postcode district'],
}

const initial = examples.find(([id]) => id === location.hash.slice(1)) ?? examples[0]
let style
const additional = new Map()
let localExample
let revision = 0
async function render() {
  const current = ++revision
  const sign = { name: street.value.trim() || street.placeholder }
  if (localExample) {
    const { arrow, outer, green } = localExample
    Object.assign(sign, { arrow, outer, green })
  }
  save.disabled = true
  message.textContent = ''
  if (fields[style] && detail.value.trim()) sign[fields[style][0]] = detail.value.trim()
  if (extraFields[style] && third.value.trim()) sign[extraFields[style][0]] = third.value.trim()
  for (const [key, input] of additional) {
    if (key === 'from' || key === 'to') continue
    if (input.value.trim()) sign[key] = input.value.trim()
  }
  const from = additional.get('from')?.value.trim(), to = additional.get('to')?.value.trim()
  if (from && to) sign.range = { from, to }
  try {
    await loadFonts(style, sign, fonts)
    if (current !== revision) return
    const { width, height } = measure(style, sign)
    canvas.width = 2400
    canvas.height = Math.round(canvas.width * height / width)
    draw(canvas.getContext('2d'), style, sign, canvas)
    const lettering = new Set()
    for (const stack of letteringFor(style, sign)) {
      for (const face of stack.replaceAll('"', '').split(', ')) {
        if (face === 'system-ui') {
          lettering.add('Device fonts')
          break
        }
        if (face === 'sans-serif') continue
        lettering.add(face.replace(/^SMS /, '').replace(/ (Ext|Cyrillic)$/, ''))
        if (face.startsWith('SMS ')) break
      }
    }
    document.querySelector('#lettering').textContent = `Preview font choices: ${[...lettering].join(' · ') || 'Drawn lettering'}`
    document.querySelector('#reference').textContent = typefaces[style] ? `On the street: ${typefaces[style]}` : ''
    canvas.setAttribute('aria-label', [sign.name, sign.name2, sign.name3, sign.block, sign.district].filter(Boolean).join(', '))
    canvas.hidden = false
    save.disabled = false
  } catch (error) {
    if (current !== revision) return
    console.error(error)
    canvas.hidden = true
    message.textContent = 'Could not draw this sign. Edit the name or try again.'
  }
}

function select(id, sample) {
  style = id
  localExample = sample
  const example = sample ?? examples.find(([key]) => key === id)[2][0]
  street.placeholder = example.name
  if (sample) street.value = ''
  const [key, title] = fields[id] ?? []
  detail.parentElement.hidden = !key
  detail.previousElementSibling.textContent = title ?? ''
  detail.maxLength = key === 'name2' ? 60 : 24
  detail.placeholder = sample?.[key] ?? ''
  detail.value = sample ? [sample[key], sample.suffixDirection].filter(v => v != null).join(' ') : ''
  const [extra, caption] = extraFields[id] ?? []
  third.parentElement.hidden = !extra
  third.previousElementSibling.textContent = caption ?? ''
  third.value = sample?.[extra] ?? ''
  for (const input of additional.values()) input.parentElement.remove()
  additional.clear()
  function add(key, title, value) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.maxLength = 32
    input.value = value ?? ''
    input.oninput = render
    label.append(title, input)
    save.before(label)
    additional.set(key, input)
  }
  if (id === 'mumbai') add('district', 'English district', sample?.district)
  if (id === 'rio-de-janeiro') add('block', 'Postal code', sample?.block)
  if (['warsaw', 'szczecin', 'shanghai', 'rio-de-janeiro', 'korea', 'seoul'].includes(id)) {
    add('from', 'From', sample?.range?.from)
    add('to', 'To', sample?.range?.to)
  }
  render()
}

const cards = []
for (const [id, city, [sample]] of examples) {
  const label = document.createElement('label')
  label.innerHTML = `<input type="radio" name="style" value="${id}">
    <span><span aria-hidden="true"></span>${city}</span>`
  const radio = label.querySelector('input')
  radio.checked = id === initial[0]
  radio.onclick = () => {
    history.replaceState(null, '', `#${id}`)
    if (samples.checked || !street.value.trim()) select(id, sample)
    else if (style !== id) select(id)
    if (document.querySelector('.sky').getBoundingClientRect().top < 0) window.scrollTo(0, 0)
  }
  styles.append(label)
  cards.push({ id, city, sample, label, preview: label.querySelector('span span') })
}

let gridRevision = 0
async function updateGrid() {
  const current = ++gridRevision
  const name = street.value.trim() || street.placeholder
  const warning = document.querySelector('#warning')
  warning.textContent = ''
  await Promise.all(cards.map(async ({ id, sample, preview }) => {
    const sign = samples.checked ? sample : { name }
    try {
      await loadFonts(id, sign, fonts)
      if (current === gridRevision) preview.innerHTML = toSVG(id, sign)
    } catch (error) {
      if (current !== gridRevision) return
      console.error(error)
      preview.replaceChildren()
      warning.textContent = 'Some previews could not load. Edit the street name to retry.'
    }
  }))
}

const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
search.oninput = () => {
  const query = normalize(search.value.trim())
  for (const { label, city, id } of cards) label.hidden = !normalize(city).includes(query) && !id.includes(query)
  document.querySelector('#empty').hidden = cards.some(({ label }) => !label.hidden)
}
samples.onchange = () => {
  if (!samples.checked && !street.value.trim()) street.value = street.placeholder
  updateGrid()
}
let timer
street.oninput = () => {
  samples.checked = !street.value.trim()
  if (samples.checked) select(style, examples.find(([id]) => id === style)[2][0])
  else if (localExample) select(style)
  else render()
  clearTimeout(timer)
  timer = setTimeout(updateGrid, 120)
}
detail.oninput = third.oninput = render
document.querySelector('#sample').onclick = () => {
  const choices = examples.find(([id]) => id === style)[2]
  const next = choices.findIndex(sign => sign.name === (street.value || street.placeholder)) + 1
  samples.checked = true
  select(style, choices[next % choices.length])
  updateGrid()
}
save.onclick = () => {
  const link = document.createElement('a')
  link.download = `${style}-sign.png`
  link.href = canvas.toDataURL()
  link.click()
}
select(initial[0], initial[2][0])
window.onhashchange = () => {
  const card = cards.find(({ id }) => id === location.hash.slice(1))
  if (!card) return
  samples.checked = true
  card.label.querySelector('input').checked = true
  select(card.id, card.sample)
  updateGrid()
}
updateGrid()
