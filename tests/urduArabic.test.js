import { expect, it } from 'vitest'
import { svg } from '../src/drawing.ts'
import { urduArabic } from '../src/urduArabic.ts'

const labels = d => d.items.filter(item => item.kind === 'text')

it.each([
  ['karachi','شاہراہ فیصل','Shahrah-e-Faisal','SHAHRAH-E-FAISAL'],
  ['lahore','مال روڈ','Mall Road','Mall Road'],
  ['cairo','ش قصر النيل','Kasr El Nil St.','KASR EL NIL ST.'],
  ['tehran','خیابان ولیعصر','Valiasr St.','Valiasr St.'],
  ['alexandria','شارع أديب بك إسحاق','Rue Adib Bey Isaac','RUE ADIB BEY ISAAC'],
  ['riyadh','طريق الملك فهد','King Fahd Road','King Fahd Road'],
])('%s keeps a joined native line above the supplied Latin name in either order', (city,name,name2,latin) => {
  const render = urduArabic[city]
  const d = render({name,name2})
  expect(d).toEqual(render({name:name2,name2:name}))
  const [top,bottom] = labels(d)
  expect(top).toMatchObject({value:name,direction:'rtl',spacing:0,centered:true})
  expect(bottom).toMatchObject({value:latin,direction:'ltr'})
  expect(top.y+top.descent*top.scale).toBeLessThan(bottom.y-bottom.ascent*bottom.scale)
  expect(svg(d)).toContain('direction="rtl" text-anchor="middle"')
  for (const value of [name,'Custom 24']) {
    const single = render({name:value})
    const [only] = labels(single)
    expect(labels(single)).toHaveLength(1)
    expect(only.value.toUpperCase()).toBe(value.toUpperCase())
    expect(only.y+(only.descent-only.ascent)*only.scale/2).toBeCloseTo(single.height/2)
  }
})

it('changes the Lahore arrow end without reversing either inscription', () => {
  const sign = {name:'فیروزپور روڈ',name2:'Ferozepur Road'}
  const left = urduArabic.lahore({...sign,arrow:'left'})
  const right = urduArabic.lahore({...sign,arrow:'right'})
  expect(labels(left).map(t => t.value)).toEqual(labels(right).map(t => t.value))
  for (const run of labels(left)) expect(run.x-run.width/2).toBeGreaterThan(69)
  for (const run of labels(right)) expect(run.x+run.width/2).toBeLessThan(right.width-69)
})
