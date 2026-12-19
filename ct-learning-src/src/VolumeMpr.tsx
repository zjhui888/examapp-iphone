import { imageLoader, type Types } from '@cornerstonejs/core'
import loader from '@cornerstonejs/dicom-image-loader'
import { useEffect, useMemo, useRef, useState } from 'react'
import { coverageReason, sourceIndex, validateOrthogonalGeometry, type MprGeometry, type MprSliceGeometry } from './mprGeometry'

type Slice = MprSliceGeometry & {
  file: File
  sliceThickness: number | null
  spacingBetweenSlices: number | null
}
type Dataset = { slices: readonly Slice[] }
type Volume = { source: Dataset; geometry: MprGeometry; gray: Uint8Array }
type Stage =
  | { kind: 'idle' | 'canceled' | 'stopping' }
  | { kind: 'loading'; done: number }
  | { kind: 'error'; message: string }
  | { kind: 'ready' }
type Plane = 'axial' | 'coronal' | 'sagittal'
type Range = { low: number; high: number }
const MAX_SOURCE_BYTES = 16 * 1024 ** 2
const DECODER_TIMEOUT_MS = 15_000

class MprError extends Error {}
const palette = (v: number) => v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v)
const toSingle = (v: number | number[] | undefined) => Array.isArray(v) ? v[0] : v
const yieldFrame = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0))

async function withLocalSlice<T>(file: File, consume: (image: Types.IImage) => T) {
  // Register a private file reference for this *one* decode. This avoids saving MPR decodes in
  // the visible stack image cache, cancelling those stack requests, or unloading their metadata.
  const imageId = loader.wadouri.fileManager.add(file)
  if (!/^dicomfile:\d+$/.test(imageId)) throw new MprError('未能建立本地文件引用。')
  const index = imageId.slice('dicomfile:'.length)
  const release = () => {
    try {
      if (loader.wadouri.dataSetCacheManager.isLoaded(index)) loader.wadouri.dataSetCacheManager.unload(index)
    } catch { /* independently removable from the temporary file reference */ }
  }
  let done = false
  let timer: number | undefined
  try {
    const decode = imageLoader.loadImage(imageId, { priority: 0, requestType: 'interaction', ignoreCache: true })
      .finally(() => { if (done) release() })
    const limit = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new MprError('本地单层解码超时；建议使用可验证的非压缩标准 CT 序列。')), DECODER_TIMEOUT_MS)
    })
    const image = await Promise.race([decode, limit])
    return consume(image)
  } finally {
    done = true
    if (timer !== undefined) window.clearTimeout(timer)
    release()
    loader.wadouri.fileManager.remove(Number(index))
  }
}

function copyPlane(image: Types.IImage, g: MprGeometry, gray: Uint8Array, z: number, known: Range | null) {
  if (image.color || image.rgba || image.numberOfComponents !== 1 || image.modalityLUT ||
      image.rows !== g.sourceRows || image.columns !== g.sourceColumns)
    throw new MprError('解码所得维度、像素格式或强度变换不适合此简化灰阶重排。')
  const data = image.getPixelData()
  if (data.length !== g.sourceRows * g.sourceColumns) throw new MprError('解码的像素数与原始几何不一致。')
  const scaled = image.preScale?.scaled === true || image.isPreScaled === true
  const slope = scaled ? 1 : image.slope
  const intercept = scaled ? 0 : image.intercept
  if (!Number.isFinite(slope) || slope <= 0 || !Number.isFinite(intercept))
    throw new MprError('强度变换信息不可靠，已停用重排。')

  let range = known
  if (!range) {
    const wc = toSingle(image.windowCenter), ww = toSingle(image.windowWidth)
    if (typeof ww === 'number' && typeof wc === 'number' && Number.isFinite(ww) && Number.isFinite(wc) && ww > 1)
      range = { low: wc - ww / 2, high: wc + ww / 2 }
    else {
      let lo = Infinity, hi = -Infinity
      for (const v of data) {
        const mapped = v * slope + intercept
        if (!Number.isFinite(mapped)) throw new MprError('遇到无法显示的像素值。')
        lo = Math.min(lo, mapped); hi = Math.max(hi, mapped)
      }
      range = hi > lo ? { low: lo, high: hi } : { low: lo - 128, high: lo + 127 }
    }
  }
  const factor = 255 / (range.high - range.low)
  if (!Number.isFinite(factor) || factor <= 0) throw new MprError('无法建立统一灰阶。')
  const offset = z * g.nx * g.ny
  for (let y = 0; y < g.ny; y++) for (let x = 0; x < g.nx; x++) {
    const value = data[sourceIndex(g, x, y)] * slope + intercept
    if (!Number.isFinite(value)) throw new MprError('遇到无法显示的像素值。')
    const shade = palette((value - range.low) * factor)
    gray[offset + y * g.nx + x] = image.invert ? 255 - shade : shade
  }
  return range
}

function PlaneView({ volume, kind }: { volume: Volume; kind: Plane }) {
  const g = volume.geometry
  const canvas = useRef<HTMLCanvasElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const base = {
    axial: { label:'轴位', upper:'前 A', lower:'后 P', left:'右 R', right:'左 L', width:g.nx, height:g.ny, h:g.dx, v:g.dy, count:g.nz },
    coronal: { label:'冠状位', upper:'头 S', lower:'足 I', left:'右 R', right:'左 L', width:g.nx, height:g.nz, h:g.dx, v:g.dz, count:g.ny },
    sagittal: { label:'矢状位', upper:'头 S', lower:'足 I', left:'前 A', right:'后 P', width:g.ny, height:g.nz, h:g.dy, v:g.dz, count:g.nx },
  }[kind]
  const position = Math.min(index ?? Math.floor(base.count / 2), base.count - 1)
  const { width, height } = base
  const ratio = width * base.h / (height * base.v)
  useEffect(() => {
    const node = canvas.current
    if (!node) return
    try {
      node.width = width; node.height = height
      const ctx = node.getContext('2d')
      if (!ctx) throw new Error('No canvas')
      const rgba = ctx.createImageData(width, height)
      const planeStride = g.nx * g.ny
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const offset = kind === 'axial' ? position * planeStride + y * g.nx + x
          : kind === 'coronal' ? (g.nz - 1 - y) * planeStride + position * g.nx + x
          : (g.nz - 1 - y) * planeStride + x * g.nx + position
        const pix = (y * width + x) * 4, value = volume.gray[offset]
        rgba.data[pix] = value; rgba.data[pix+1] = value; rgba.data[pix+2] = value; rgba.data[pix+3] = 255
      }
      ctx.putImageData(rgba, 0, 0); setError(false)
    } catch { setError(true) }
  }, [volume, g, width, height, kind, position])
  return <figure style={{ margin: 0, minWidth: 0 }}>
    <figcaption><strong>{base.label}</strong> · 第 {position+1} / {base.count} 张</figcaption>
    <div style={{ width: '100%', maxWidth: 270, marginInline:'auto', textAlign:'center', fontSize: '.85em' }}>
      <span>{base.upper}</span>
      <div style={{ display:'grid', gridTemplateColumns:'auto minmax(0,1fr) auto', gap:'.3em', alignItems:'center' }}>
        <span>{base.left}</span>
        <div style={{ width:'100%', maxWidth:Math.min(270, ratio * 210), marginInline:'auto', aspectRatio:ratio, background:'#111827', overflow:'hidden' }}>
          <canvas ref={canvas} role="img" aria-label={base.label+'定性灰阶图'} style={{ display:'block', width:'100%', height:'100%' }}/>
        </div>
        <span>{base.right}</span>
      </div>
      <span>{base.lower}</span>
    </div>
    {error && <p role="alert">本浏览器无法绘制此平面。</p>}
    <label style={{ display:'block' }}>{base.label}位置
      <input style={{ width:'100%' }} type="range" min={0} max={base.count-1} value={position} onChange={e => setIndex(Number(e.currentTarget.value))}/>
    </label>
  </figure>
}

export default function VolumeMpr({ dataset }: { dataset: Dataset }) {
  const eligibility = useMemo(() => {
    const result = validateOrthogonalGeometry(dataset.slices)
    if (!result.geometry) return result
    for (const s of dataset.slices) {
      if (!s.file || s.file.size > MAX_SOURCE_BYTES) return { reason:'存在超过 16 MiB 或不可读取的单层文件。' }
      const reason = coverageReason(result.geometry, s.sliceThickness ?? undefined, s.spacingBetweenSlices ?? undefined)
      if (reason) return { reason }
    }
    return result
  }, [dataset])
  const job = useRef<AbortController | null>(null)
  const [stage, setStage] = useState<Stage>({ kind:'idle' })
  const [volume, setVolume] = useState<Volume | null>(null)
  useEffect(() => {
    setVolume(null); setStage({kind:'idle'})
    return () => { job.current?.abort(); job.current = null }
  }, [dataset])
  const g = eligibility.geometry
  const ready = volume?.source === dataset ? volume : null
  const active = stage.kind === 'loading' || stage.kind === 'stopping'

  async function begin() {
    if (!g || job.current) return
    const token = new AbortController()
    job.current = token
    setVolume(null); setStage({ kind:'loading', done:0 })
    try {
      const gray = new Uint8Array(g.voxelCount)
      let range: Range | null = null, inverted: boolean | undefined
      for (let k = 0; k < dataset.slices.length; k++) {
        if (token.signal.aborted) break
        const source = dataset.slices[g.reverseSlices ? g.nz - 1 - k : k]
        await withLocalSlice(source.file, (image) => {
          if (token.signal.aborted) return
          if (inverted !== undefined && inverted !== image.invert)
            throw new MprError('不同层的灰阶极性不一致，已停用重排。')
          inverted = image.invert
          range = copyPlane(image, g, gray, k, range)
        })
        if (job.current === token && !token.signal.aborted) setStage({kind:'loading', done:k+1})
        await yieldFrame()
      }
      if (job.current === token && !token.signal.aborted) {
        setVolume({source:dataset, geometry:g, gray})
        setStage({kind:'ready'})
      }
    } catch (err) {
      if (job.current === token && !token.signal.aborted)
        setStage({kind:'error', message:err instanceof MprError ? err.message : '某层本地解码失败或浏览器内存不足。已停止，不显示不完整重排。'})
    } finally {
      if (job.current === token) {
        job.current = null
        if (token.signal.aborted) setStage({kind:'canceled'})
      }
    }
  }

  return <details className="lesson" style={{ marginBlock:'1rem' }}>
    <summary><strong>正交三平面浏览（可选）</strong></summary>
    <p>仅重排符合条件的本地 A 栏 CT 序列。显示轴位、冠状位、矢状位，按物理间距排布，不补缺层、不做配准或诊断；可见的是<strong>定性灰阶</strong>，不显示 CT 值或长度，不用于临床。</p>
    {!g ? <p className="notice" role="status">该序列不提供三平面：{eligibility.reason} 原采集层可继续在上方浏览。</p> : <>
      <p>空间几何检查通过：{g.nz} 层。未点击构建不会解码整组影像。所有图像和计算均保留在当前浏览器中。</p>
      {!ready && <button className="btn" type="button" disabled={active} onClick={() => void begin()}>在本地构建三平面</button>}
      {stage.kind === 'loading' && <>
        <button className="btn" type="button" onClick={() => { job.current?.abort(); setStage({kind:'stopping'}) }}>取消重排</button>
        <p role="status">已读取 {stage.done} / {g.nz} 层。</p>
      </>}
      {stage.kind === 'stopping' && <p role="status">正在停止。若一层正在解码，待该层结束后不再读取新层。</p>}
      {stage.kind === 'canceled' && <p role="status">已取消，没有保留未完成的体数据。</p>}
      {stage.kind === 'error' && <p className="notice" role="alert">{stage.message}</p>}
      {ready && <>
        <div className="module-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 13rem), 1fr))', gap:'1rem' }}>
          <PlaneView volume={ready} kind="axial"/><PlaneView volume={ready} kind="coronal"/><PlaneView volume={ready} kind="sagittal"/>
        </div>
        <button className="btn" type="button" onClick={() => {setVolume(null);setStage({kind:'idle'})}}>释放当前三平面</button>
      </>}
    </>}
    <p><small>参考：<a href="https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_c.7.6.2.html" target="_blank" rel="noreferrer">DICOM PS3.3 图像平面定义</a>。这里采用比 DICOM 通用格式更窄的教学限制，不能据此判定其他序列不正规。</small></p>
  </details>
}
