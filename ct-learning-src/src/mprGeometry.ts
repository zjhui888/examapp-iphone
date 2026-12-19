export type MprSliceGeometry = {
  ipp: readonly number[] | null
  iop: readonly number[] | null
  spacing: readonly number[] | null
  rows: number
  cols: number
  frame: string
  imageId?: string
}
type Axis = { component: 0 | 1; sign: -1 | 1 }

export type MprGeometry = {
  sourceRows: number
  sourceColumns: number
  nx: number
  ny: number
  nz: number
  dx: number
  dy: number
  dz: number
  xFromColumns: boolean
  xSign: -1 | 1
  ySign: -1 | 1
  reverseSlices: boolean
  voxelCount: number
}
type GeometryResult = { geometry: MprGeometry; reason?: undefined } | { geometry?: undefined; reason: string }
const EPS_ORIENTATION = 0.0001
const EPS_IN_PLANE_MM = 0.03
export const MAX_MPR_VOXELS = 16_000_000
const fail = (reason: string): GeometryResult => ({ reason })
const finite = (v: readonly number[] | null | undefined, n: number): v is readonly number[] =>
  v?.length === n && v.every(Number.isFinite)
const same = (a: readonly number[], b: readonly number[], eps: number) => a.every((p, i) => Math.abs(p-b[i]) <= eps)
const cardinal = (v: readonly number[]): Axis | null => {
  if (Math.abs(v[2]) > EPS_ORIENTATION) return null
  for (const component of [0, 1] as const) {
    if (Math.abs(Math.abs(v[component]) - 1) <= EPS_ORIENTATION && Math.abs(v[1 - component]) <= EPS_ORIENTATION)
      return { component, sign: v[component] < 0 ? -1 : 1 }
  }
  return null
}

export function validateOrthogonalGeometry(slices: readonly MprSliceGeometry[]): GeometryResult {
  if (slices.length < 3) return fail('至少需要 3 张相邻轴面单帧切片。')
  if (slices.length > 512) return fail('本页的浏览器内存限制为 512 层。')
  const first = slices[0]
  const { rows, cols, frame } = first
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 2 || cols < 2 || rows > 1024 || cols > 1024)
    return fail('仅支持单层行列各 2–1024 像素。')
  const voxelCount = rows * cols * slices.length
  if (voxelCount > MAX_MPR_VOXELS) return fail('超过 1,600 万像素的体数据上限。')
  if (!frame.trim()) return fail('缺少坐标参照系（Frame of Reference UID），不能确认同一空间。')
  if (!finite(first.iop, 6) || !finite(first.ipp, 3) || !finite(first.spacing, 2))
    return fail('缺少有效的患者坐标、图像方向或像素间距。')
  const r = cardinal(first.iop.slice(0,3)), c = cardinal(first.iop.slice(3))
  if (!r || !c || r.component === c.component) return fail('只接收严格标准正交轴面；斜面或机架倾斜不进行重排。')
  const corner = first.ipp, spacings = first.spacing, direction = first.iop
  if (spacings.some(v => v <= 0 || v > 20)) return fail('像素间距不在本练习支持的范围内。')
  const ids = new Set<string>()
  const positions: number[] = []
  for (const slice of slices) {
    if (slice.frame !== frame || slice.rows !== rows || slice.cols !== cols)
      return fail('切片的坐标参照系或行列数不一致。')
    if (!finite(slice.iop,6) || !same(slice.iop,direction,EPS_ORIENTATION) || !cardinal(slice.iop.slice(0,3)) || !cardinal(slice.iop.slice(3)))
      return fail('切片之间的采集朝向不一致，不能构成正交体数据。')
    if (!finite(slice.spacing, 2) || !same(slice.spacing,spacings,Math.min(0.001,0.005*Math.min(...spacings))) || slice.spacing.some(s => s <= 0))
      return fail('切片的像素间距不一致。')
    if (!finite(slice.ipp, 3)) return fail('存在缺少患者坐标的切片。')
    if (Math.hypot(slice.ipp[0]-corner[0], slice.ipp[1]-corner[1]) > EPS_IN_PLANE_MM)
      return fail('切片原点在平面内漂移，可能为不规则重建、移动或机架倾斜。')
    if (!slice.imageId || !/^dicomfile:\d+$/.test(slice.imageId))
      return fail('没有有效的本地 DICOM 文件引用。')
    if (ids.has(slice.imageId)) return fail('序列中出现重复的文件引用。')
    ids.add(slice.imageId)
    positions.push(slice.ipp[2])
  }
  const endDistance = positions.at(-1)! - positions[0]
  if (!Number.isFinite(endDistance) || Math.abs(endDistance) <= 0.015) return fail('切片坐标重复或范围无效。')
  const reverseSlices = endDistance < 0
  const dz = Math.abs(endDistance) / (positions.length - 1)
  if (dz < 0.05 || dz > 20) return fail('层中心间距不在本练习支持的范围内。')
  const sign = reverseSlices ? -1 : 1
  const epsGap = Math.min(0.03, dz * 0.02)
  const epsGrid = Math.min(0.06,dz * 0.1)
  for (let i = 1; i < positions.length; i++) {
    const step = (positions[i]-positions[i-1]) * sign
    if (step <= 0.015) return fail('层坐标重复，或未按同一方向单调排列。')
    if (Math.abs(step-dz) > epsGap || Math.abs(positions[i]-(positions[0]+sign*dz*i)) > epsGrid)
      return fail('层间距不均匀，可能存在跳层或混合采集；不插值补层。')
  }
  const xFromColumns = r.component === 0
  return { geometry: {
    sourceRows: rows, sourceColumns: cols, nx: xFromColumns ? cols : rows, ny: xFromColumns ? rows : cols,
    nz: slices.length, dx: xFromColumns ? spacings[1] : spacings[0], dy: xFromColumns ? spacings[0] : spacings[1],
    dz, xFromColumns, xSign: xFromColumns ? r.sign : c.sign, ySign: xFromColumns ? c.sign : r.sign,
    reverseSlices, voxelCount,
  } }
}

export function coverageReason(g: MprGeometry, thickness: number | undefined, declaredSpacing: number | undefined) {
  if (typeof thickness !== 'number' || !Number.isFinite(thickness) || thickness <= 0)
    return '有切片缺少有效层厚，无法排除层与层之间的覆盖缺口。'
  const tolerance = Math.min(0.05, g.dz * 0.025)
  if (g.dz > thickness + tolerance)
    return '实际层中心间距大于标注层厚，切片之间可能存在覆盖缺口。'
  if (declaredSpacing !== undefined && (!Number.isFinite(declaredSpacing) || declaredSpacing <= 0 || Math.abs(declaredSpacing - g.dz) > tolerance))
    return '标注层间距与切片位置推算间距不符，可能有规律地缺层。'
  return null
}

export function sourceIndex(g: MprGeometry, x: number, y: number) {
  const sx = g.xSign > 0 ? x : g.nx - 1 - x
  const sy = g.ySign > 0 ? y : g.ny - 1 - y
  return g.xFromColumns ? sy * g.sourceColumns + sx : sx * g.sourceColumns + sy
}
