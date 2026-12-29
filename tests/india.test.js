import { expect, it } from 'vitest'
import { india } from '../src/india.ts'

const labels = d => d.items.filter(i => i.kind === 'text')

it('orders the NDMC translations by script and keeps Urdu joined and right-to-left', () => {
  const sign = {name:'Akbar Road',name2:'अकबर रोड',name3:'اکبر روڈ',name4:'ਅਕਬਰ ਰੋਡ',block:110001}
  const left = india['new-delhi'](sign)
  const right = india['new-delhi']({...sign,arrow:'right'})
  expect(right.outline[0]).toEqual(left.outline[0].map(([x,y]) => [left.width-x,y]))
  for (const d of [left,right]) {
    const rows = labels(d)
    expect(rows.map(t => t.value)).toEqual([sign.name2,'AKBAR ROAD',sign.name4,sign.name3,'Pin code: 110001'])
    expect(rows[3]).toMatchObject({direction:'rtl',spacing:0})
    rows.slice(1).forEach((r,i) => expect(r.y-r.ascent).toBeGreaterThan(rows[i].y+rows[i].descent))
  }
})

it('omits absent translations and PIN on a custom Delhi blade', () => {
  const d = india['new-delhi']({name:'  Janpath ',name2:' '})
  expect(labels(d).map(t => t.value)).toEqual(['JANPATH'])
})

it('puts Bengali above the Kolkata arrow and English below, retaining the municipal credit', () => {
  const sign = {name:'College Street',name2:'কলেজ স্ট্রিট'}
  const d = india.kolkata(sign)
  expect(d).toEqual(india.kolkata({name:sign.name2,name2:sign.name}))
  const [native,english,credit] = labels(d)
  expect(native).toMatchObject({value:sign.name2,spacing:0})
  expect(native.y+native.descent).toBeLessThan(english.y-english.ascent)
  expect(english.value).toBe('COLLEGE STREET')
  expect(credit.value).toContain('KOLKATA MUNICIPAL CORPORATION')
  expect(labels(india.kolkata({name:sign.name2})).map(t => t.value)).toEqual([native.value,credit.value])
})
