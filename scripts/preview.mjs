import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { examples } from '../demo/signs.js'

const count = examples.reduce((total,[,,signs]) => total+signs.length,0)
const browser = await chromium.launch({executablePath: chromium.executablePath()})
try {
  const page = await browser.newPage({viewport:{width:1380,height:950}})
  const errors = []
  page.on('pageerror', error => errors.push(error))
  // Serve the built files to this browser only. No listening socket or dev transforms.
  await page.context().route('http://localhost/**', route => {
    const file = new URL(route.request().url()).pathname
    return /^\/(demo|dist|fonts)\/[\w.-]+$/.test(file)
      ? route.fulfill({path:'.'+file}) : route.abort()
  })
  await page.goto('http://localhost/demo/index.html')
  await page.waitForSelector('main[aria-busy=false]')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(async () => {
    const { loadTransitFonts } = await import('/dist/index.js')
    for (const [system,text] of [['tube','Bank'],['mtr','中環'],['skyline','ʻAiea Hālawa'],['metro','Opéra']]) {
      const { family,weight,fonts } = await loadTransitFonts(system,text,{base:'/fonts/'})
      const loaded = await document.fonts.load(`${weight} 36px ${family}`,text)
      if (!fonts.length || !loaded.length) throw Error(`Missing transit font: ${system}`)
    }
  })
  assert.equal(await page.locator('.plate > svg').count(),count)
  await page.screenshot({path:'.pictures/demo.png',fullPage:true})
  await page.getByText('Canvas',{exact:true}).click()
  assert.equal(await page.locator('.plate > canvas').count(),count)
  await page.screenshot({path:'.pictures/canvas.png',fullPage:true})
  await page.setViewportSize({width:380,height:800})
  assert.equal(await page.evaluate(() => document.body.scrollWidth),380)
  assert.deepEqual(errors,[])

  const painted = await page.evaluate(() => new Promise((resolve,reject) => {
    const source = `
      import { draw, loadFonts } from 'http://localhost/dist/index.js'
      import { examples } from 'http://localhost/demo/signs.js'
      const canvas = new OffscreenCanvas(720,360)
      const ctx = canvas.getContext('2d')
      let count = 0
      for (const [id,,signs] of examples) for (const sign of signs) {
        await loadFonts(id,sign,{base:'http://localhost/fonts/'})
        ctx.clearRect(0,0,720,360)
        draw(ctx,id,sign,canvas)
        if (!ctx.getImageData(360,180,1,1).data[3]) throw Error('Empty '+id)
        count++
      }
      postMessage(count)
    `
    const url = URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
    const worker = new Worker(url,{type:'module'})
    worker.onmessage = event => resolve(event.data)
    worker.onerror = event => reject(Error(event.message))
  }))
  assert.equal(painted,count)
  console.log(`${count} signs in SVG, Canvas and OffscreenCanvas. See .pictures/`)
} finally {
  await browser.close()
}
