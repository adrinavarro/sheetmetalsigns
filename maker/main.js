import { draw, loadFonts, measure, toSVG } from '../dist/index.js'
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
  jerusalem: ['name3', 'Third line'],
  'san-francisco-chinatown': ['block', 'Block'],
  'los-angeles-chinatown': ['block', 'Block'],
  'honolulu-chinatown': ['block', 'Block'],
  'vancouver-chinatown': ['block', 'Block'],
  'london-chinatown': ['district', 'Postcode district'],
  'london-banglatown': ['district', 'Postcode district'],
}

let style
let localExample
let revision = 0
async function render() {
  const current = ++revision
  const sign = { name: street.value.trim() || street.placeholder }
  if (localExample) {
    const { arrow, outer, range } = localExample
    Object.assign(sign, { arrow, outer, range })
  }
  save.disabled = true
  message.textContent = ''
  if (fields[style] && detail.value.trim()) sign[fields[style][0]] = detail.value.trim()
  if (extraFields[style] && third.value.trim()) sign[extraFields[style][0]] = third.value.trim()
  try {
    await loadFonts(style, sign, fonts)
    if (current !== revision) return
    const { width, height } = measure(style, sign)
    canvas.width = 2400
    canvas.height = Math.round(canvas.width * height / width)
    draw(canvas.getContext('2d'), style, sign, canvas)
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
  render()
}

const cards = []
for (const [id, city, [sample]] of examples) {
  const label = document.createElement('label')
  label.innerHTML = `<input type="radio" name="style" value="${id}">
    <span><span aria-hidden="true"></span>${city}</span>`
  const radio = label.querySelector('input')
  radio.checked = id === examples[0][0]
  radio.onclick = () => {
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
detail.oninput = third.oninput = () => {
  localExample = undefined
  render()
}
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
select(examples[0][0], examples[0][2][0])
updateGrid()
