import { test } from 'node:test'
import assert from 'node:assert/strict'
import { coverageReason, sourceIndex, validateOrthogonalGeometry, type MprSliceGeometry } from '../src/mprGeometry.ts'

const s = (z: number, i: number, extra: Partial<MprSliceGeometry> = {}): MprSliceGeometry => ({
  ipp:[10,20,z], iop:[1,0,0,0,1,0], spacing:[.8,.6], rows:4, cols:6, frame:'one', imageId:'dicomfile:'+i, ...extra,
})
const from = (...planes: number[]) => planes.map((z,i) => s(z,i))
const g = () => validateOrthogonalGeometry(from(0,2.5,5)).geometry!

test('axial spacing, canonical dimensions, source coordinates', () => {
  const out = validateOrthogonalGeometry(from(-2.5,0,2.5))
  assert.ok(out.geometry)
  assert.deepEqual([out.geometry.nx, out.geometry.ny, out.geometry.nz, out.geometry.dx, out.geometry.dy, out.geometry.dz], [6,4,3,.6,.8,2.5])
  assert.equal(sourceIndex(out.geometry, 2, 1), 8)
  assert.equal(validateOrthogonalGeometry(from(5,2.5,0)).geometry?.reverseSlices, true)
})

test('canonical coordinates preserve swapped XY and flip signed acquisition', () => {
  const out = validateOrthogonalGeometry(from(0,2.5,5).map(x => ({...x,iop:[0,-1,0,1,0,0]}))).geometry!
  assert.deepEqual([out.nx,out.ny,out.dx,out.dy,out.xSign,out.ySign], [4,6,.8,.6,1,-1])
  assert.equal(sourceIndex(out, 1, 2), 1*6+3)
})

test('only strict cardinal consistent axial orientations', () => {
  assert.equal(validateOrthogonalGeometry(from(0,2.5,5).map(x => ({...x,iop:[.707,.707,0,-.707,.707,0]}))).geometry, undefined)
  assert.equal(validateOrthogonalGeometry(from(0,2.5,5).map(x => ({...x,iop:[1,0,0,0,0,1]}))).geometry, undefined)
  assert.equal(validateOrthogonalGeometry([...from(0,2.5),s(5,2,{iop:[1,0,0,0,-1,0]})]).geometry, undefined)
})

test('rejects drift, crossing frames, unequal spacing, nonlocal ids and absent metadata', () => {
  const valid = from(0, 2.5)
  for (const bad of [
    {ipp:[10.04,20,5]}, {frame:'two'}, {spacing:[.8,.602]}, {rows:5},
    {imageId:'wadouri:https://example.invalid/ct'}, {imageId:'dicomfile:0'}, {iop:null}, {ipp:null},
  ]) assert.equal(validateOrthogonalGeometry([...valid, s(5,2,bad)]).geometry, undefined)
  assert.equal(validateOrthogonalGeometry(from(0, 2.5, 5).map(x => ({...x,frame:''}))).geometry, undefined)
})

test('rejects duplicates, missing interior plane and cumulative jitter', () => {
  for (const planes of [[0,2.5,2.5],[0,5,2.5],[0,2.5,7.5,10]]) {
    const result = validateOrthogonalGeometry(from(...planes))
    assert.equal(result.geometry, undefined)
  }
  const irregular = [...Array.from({length:11}, (_, i)=> i*1.015), ...Array.from({length:10},(_,i)=> 10.15+(i+1)*.985)]
  assert.equal(validateOrthogonalGeometry(from(...irregular)).geometry, undefined)
})

test('uniform spacing is insufficient alone; coverage and memory caps are enforced', () => {
  assert.ok(coverageReason(g(), undefined, undefined))
  assert.ok(coverageReason(g(), 2, undefined))
  assert.ok(coverageReason(g(), 3, 1.25))
  assert.equal(coverageReason(g(), 2.5, 2.5), null)
  assert.equal(coverageReason(g(), 3, undefined), null)
  const large = Array.from({length:16}, (_,i) => s(i*2.5,i,{rows:1024,cols:1024}))
  assert.match(validateOrthogonalGeometry(large).reason!, /1,600 万/)
})
