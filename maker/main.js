import { draw, loadFonts, measure, toSVG } from '../dist/index.js'
import { examples } from '../demo/signs.js'

const street = document.querySelector('#street')
const detail = document.querySelector('#detail')
const styles = document.querySelector('#styles')
const canvas = document.querySelector('canvas')
const message = document.querySelector('[role=alert]')
const save = document.querySelector('#save')
const fonts = { base: './fonts/' }
const fields = {
  'san-francisco': ['block', 'Block'],
  'los-angeles': ['block', 'Block'],
  waikiki: ['block', 'Block'],
  london: ['district', 'Postcode district'],
  paris: ['district', 'Arrondissement'],
  'new-orleans': ['name2', 'French name'],
  korea: ['name2', 'Romanization'],
  tokyo: ['name2', 'Second line'],
  'hong-kong': ['name2', 'Second line'],
}

let style
let revision = 0
async function render() {
  const current = ++revision
  const sign = { name: street.value.trim() }
  save.disabled = true
  message.textContent = ''
  if (!sign.name) {
    canvas.hidden = true
    message.textContent = 'Enter a street name to see your sign.'
    return
  }
  if (fields[style] && detail.value.trim()) sign[fields[style][0]] = detail.value.trim()
  try {
    await loadFonts(style, sign, fonts)
    if (current !== revision) return
    const { width, height } = measure(style, sign)
    canvas.width = 2400
    canvas.height = Math.round(canvas.width * height / width)
    draw(canvas.getContext('2d'), style, sign, canvas)
    canvas.setAttribute('aria-label', Object.values(sign).join(', '))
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
  if (sample) street.value = sample.name
  const [key, title] = fields[id] ?? []
  detail.parentElement.hidden = !key
  detail.previousElementSibling.textContent = title ?? ''
  detail.maxLength = key === 'name2' ? 60 : 6
  detail.value = sample?.[key] ?? ''
  render()
}

for (const [id, city, [sample]] of examples) {
  const label = document.createElement('label')
  label.innerHTML = `<input type="radio" name="style" value="${id}">
    <span><span aria-hidden="true">${toSVG(id, sample)}</span>${city}</span>`
  const radio = label.querySelector('input')
  radio.checked = id === examples[0][0]
  radio.onchange = () => select(id)
  styles.append(label)
  loadFonts(id, sample, fonts).catch(error => {
    console.error(error)
    label.querySelector('svg').remove()
  })
}

street.oninput = detail.oninput = render
document.querySelector('#sample').onclick = () => {
  const samples = examples.find(([id]) => id === style)[2]
  const next = samples.findIndex(sign => sign.name === street.value) + 1
  select(style, samples[next % samples.length])
}
save.onclick = () => {
  const link = document.createElement('a')
  link.download = `${style}-sign.png`
  link.href = canvas.toDataURL()
  link.click()
}
select(examples[0][0], examples[0][2][0])
