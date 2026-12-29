import { describe, expect, it } from 'vitest'
import { massachusettsMaroon, massachusettsRed, melrose, northAndover } from '../src/america.ts'
import { gothic } from '../src/gothic.ts'
import { styleFor } from '../src/names.ts'

const blades = [northAndover, melrose, massachusettsRed, massachusettsMaroon]
const paths = d => d.items.filter(item => item.kind === 'path')
const lettering = d => paths(d).filter(item => item.clip)

describe('Massachusetts blades', () => {
  it('resolves the identified towns without assuming every Reading is in Massachusetts', () => {
    expect(styleFor({city:'Saugus',country:'US'})).toBe('massachusetts-red')
    expect(styleFor({city:'Reading, MA',country:'US'})).toBe('massachusetts-maroon')
    expect(styleFor({city:'Reading',country:'US'})).toBeUndefined()
  })

  it('drops an oversized North Andover initial below the rest of the name', () => {
    const [initial, ...rest] = lettering(northAndover({name:'Bingham Way'}))
    const bottom = item => item.y+item.scale
    expect(initial.scale).toBeGreaterThan(rest[0].scale)
    expect(bottom(initial)).toBeGreaterThan(bottom(rest[0]))
  })

  it('sets red blades in capitals with abbreviated street types', () => {
    for (const blade of [melrose, massachusettsRed]) {
      expect(blade({name:'Gooch Street'})).toEqual(blade({name:'GOOCH ST'}))
      expect(lettering(blade({name:'Gooch Street'}))).toHaveLength('GOOCHST'.length)
    }
  })

  it('keeps mixed case on navy and maroon blades', () => {
    for (const blade of [northAndover, massachusettsMaroon]) {
      expect(blade({name:'South Street'})).toEqual(blade({name:'South St.'}))
      expect(blade({name:'South St'})).not.toEqual(blade({name:'SOUTH ST'}))
    }
    const shapes = lettering(massachusettsMaroon({name:'West Avenue'})).map(item => item.d)
    const e = gothic('Ave',34,1,.15,.17).glyphs.at(-1).d
    expect(shapes.at(-1)).toBe(e)
  })

  it('widens for long names and accepts a name without a street type', () => {
    for (const blade of blades) {
      const long = blade({name:'Massachusetts Agricultural College Road'})
      expect(long.width).toBeGreaterThan(blade({name:'Elm St'}).width)
      for (const item of lettering(long)) {
        expect(item.x+item.clip.width*item.scale).toBeLessThan(long.width)
      }
      expect(lettering(blade({name:'Broadway'}))).toHaveLength(8)
    }
  })
})
