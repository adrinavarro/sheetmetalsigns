import { describe, expect, it } from 'vitest'
import { britainExamples } from '../demo/britain.js'
import { britain } from '../src/britain.ts'
import { dimensions } from '../src/drawing.ts'

const runs = d => d.items.filter(item => item.kind === 'text')
const lettering = d => runs(d).map(run => run.value).join('')

describe('British cast street plates', () => {
  it.each(britainExamples)('%s fits its samples and a single custom name', (id, _, samples) => {
    const render = britain[id]
    const custom = render({ name: 'Willow' })
    expect(lettering(custom)).toBe('WILLOW')
    const long = render({ name: 'Willowbank Gardens West' })
    expect(dimensions(long).width).toBeGreaterThan(dimensions(custom).width)
    for (const d of [custom,long,...samples.map(render)]) {
      for (const run of runs(d)) {
        const left = run.x - (run.centered ? run.width/2 : 0)
        expect(left).toBeGreaterThan(0)
        expect(left+run.width).toBeLessThan(d.width)
      }
    }
  })

  it('shortens terminal street types only and leaves room for postal numbers', () => {
    const name = 'Streetly Road'
    const numbered = britain.birmingham({ name, district: 15 })
    expect(lettering(numbered)).toBe('STREETLY RD15')
    expect(numbered.width).toBeGreaterThan(britain.birmingham({name}).width)
    expect(lettering(britain.leeds({name:'Commercial Street'}))).toBe('COMMERCIALST.')
  })

  it('stacks the Glasgow street type above the optional area', () => {
    const name = 'Hope Street'
    const d = britain.glasgow({ name, district:'City Centre' })
    expect([...new Set(runs(d).map(run => run.y))]).toHaveLength(3)
    expect(lettering(d)).toBe('HOPESTREETCITY CENTRE')
    expect(d.height).toBeGreaterThan(britain.glasgow({name}).height)
  })
})
