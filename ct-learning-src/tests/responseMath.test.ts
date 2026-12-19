import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculate, type Lesion } from '../src/responseMath.ts'

const mass = (baseline: number, current: number): Lesion =>
  ({ name: '原靶灶', kind: 'mass', baseline: String(baseline), current: String(current) })
const node = (baseline: number, current: number): Lesion =>
  ({ name: '原靶淋巴结', kind: 'node', baseline: String(baseline), current: String(current) })
const exact = (rows: Lesion[], nadir: string) => calculate(rows, nadir, 'absent', 'no')

test('PR uses baseline and includes shrinking target node short axis', () => {
  const r = exact([mass(32, 20), mass(30, 10), node(18, 8)], '80')
  assert.deepEqual([r.baseline, r.current, r.target, r.overall], [800,380,'PR','PR'])
})

test('PD demands both thresholds (including exact boundary)', () => {
  assert.equal(exact([mass(22, 22)], '18').overall, 'SD')
  assert.equal(exact([mass(28, 29.9)], '25').overall, 'SD')
  assert.equal(exact([mass(29, 30)], '25').overall, 'PD')
  assert.equal(exact([mass(80, 46)], '38').overall, 'PD')
})

test('overall PD also follows clear new or non-target progression', () => {
  assert.equal(calculate([mass(80,38)], '80','absent','yes').overall, 'PD')
  assert.equal(calculate([mass(80,38)], '80','progress','no').overall, 'PD')
  assert.equal(calculate([mass(80,38)], '80','absent','unclear').overall, '暂不能判定')
})

test('CR accepts pathological nodes below short axis 10 mm; persists non-target blocks overall CR', () => {
  assert.equal(exact([mass(35,0), node(18,9.9)], '53').overall,'CR')
  assert.equal(exact([mass(35,0), node(18,10)], '53').overall,'PR')
  assert.equal(calculate([mass(35,0),node(18,8)], '53','persist','no').overall,'PR')
})

test('exact PR cut, valid field parsing and zero nadir require review', () => {
  assert.equal(exact([mass(25,17.5)], '25').overall, 'PR')
  assert.equal(exact([node(14.9, 8)], '14.9').error?.startsWith('示例限定'), true)
  assert.equal(exact([mass(25, 27)], '28').error?.startsWith('历史最小'), true)
  assert.equal(exact([mass(25,5)], '0').overall, '暂不能判定')
})
