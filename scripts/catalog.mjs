import { readFile, writeFile } from 'node:fs/promises'
import { examples } from '../demo/signs.js'

const base = 'https://tactile.earth/signs/'
const styles = examples.map(([id, label, choices]) => ({
  id, label, url: `${base}#${id}`,
  examples: choices.map(({ city, slug, ...sign }) => ({
    city, url: slug ? `${base}#${slug}` : undefined, sign,
  })),
}))
const links = new Map()
for (const style of styles) {
  links.set(style.label, style.url)
  for (const { city, url } of style.examples) {
    if (city && url && !links.has(city)) links.set(city, url)
  }
}
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const list = [...links].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([label, url]) =>
  `<li><a href="${new URL(url).hash}">${escape(label)}</a></li>`).join('\n')
const count = styles.reduce((n, style) => n + style.examples.length, 0)
const file = 'maker/dist/index.html'
const html = await readFile(file, 'utf8')
await writeFile(file, html.replace('<ul id="directory"></ul>', `<ul id="directory">${list}</ul>`)
  .replace('Browse street sign designs', `Browse ${styles.length} street sign designs and ${count} examples`))
await writeFile('maker/dist/catalog.json', JSON.stringify({ styles }, null, 2) + '\n')
