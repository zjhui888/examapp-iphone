import { Enums as CoreEnums, RenderingEngine, StackViewport, cache, getShouldUseCPURendering, init as initCore, isCornerstoneInitialized, utilities } from '@cornerstonejs/core';
import loader, { init as initLoader } from '@cornerstonejs/dicom-image-loader';
import { addTool, Enums as ToolEnums, init as initTools, PanTool, ToolGroupManager, WindowLevelTool, ZoomTool } from '@cornerstonejs/tools';
import { parseDicom, type DataSet } from 'dicom-parser';
import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointer } from 'react';
import { geometryDemos } from './localSynthetic';
import './viewer.css';
import VolumeMpr from './VolumeMpr';

type P3 = [number, number, number];
type P2 = [number, number];
type Mode = 'window' | 'pan' | 'zoom' | 'arrow' | 'circle' | 'length';
export type Slice = { file: File; uid: string; instance: number | null; ipp: P3 | null; iop: number[] | null; spacing: P2 | null; rows: number; cols: number; frame: string; hu: boolean; sliceThickness: number | null; spacingBetweenSlices: number | null; imageId?: string };
export type Series = { key: string; slices: Slice[]; ordered: boolean; physical: boolean; direction: string; hu: boolean; medianGap: number | null; irregular: boolean };
type Mark = { kind: 'arrow' | 'circle' | 'length'; frame: string; a: P3; b: P3 };
class Skipped extends Error {}

const standardCT = '1.2.840.10008.5.1.4.1.1.2';
const enhancedCT = '1.2.840.10008.5.1.4.1.1.2.1';
const legacyEnhancedCT = '1.2.840.10008.5.1.4.1.1.2.2';
const maxBytes = 650 * 1024 ** 2;
const maxFiles = 1600;

const windows = [
  ['肺窗', 1500, -600], ['纵隔窗', 350, 40], ['腹部软组织窗', 400, 50], ['骨窗', 1800, 400]
] as const;

function nums(ds: DataSet, tag: string, length: number) {
  const s = ds.string(tag);
  if (!s) return null;
  const parts = s.split('\\').map(s => s.trim());
  if (parts.length !== length || parts.some(s => !s)) return null;
  const values = parts.map(Number);
  return values.every(Number.isFinite) ? values : null;
}
const dot = (x: number[], y: number[]) => x.reduce((s, v, i) => s + v * y[i], 0);
const dist = (x: number[], y: number[]) => Math.hypot(...x.map((v, i) => v - y[i]));
function normal(a: number[] | null): P3 | null {
  if (!a) return null;
  const r = a.slice(0, 3), c = a.slice(3);
  if (Math.abs(Math.hypot(...r) - 1) > 0.01 || Math.abs(Math.hypot(...c) - 1) > 0.01 || Math.abs(dot(r, c)) > 0.01) return null;
  return [r[1]*c[2] - r[2]*c[1], r[2]*c[0] - r[0]*c[2], r[0]*c[1] - r[1]*c[0]];
}
function str(ds: DataSet, tag: string) { return ds.string(tag)?.trim() || ''; }

async function readSlice(file: File) {
  // Read only in this tab. The parser stops at the Pixel Data element; decode is deferred to Cornerstone.
  const ds = parseDicom(new Uint8Array(await file.arrayBuffer()), { untilTag: 'x7fe00010' });
  if (!ds.elements.x7fe00010) throw new Skipped('无像素数据');
  const sop = str(ds, 'x00080016');
  const modality = str(ds, 'x00080060');
  if (modality !== 'CT' || ![standardCT, enhancedCT, legacyEnhancedCT].includes(sop)) throw new Skipped('非 CT 图像');
  if ((ds.intString('x00280008') ?? 1) !== 1 || sop !== standardCT) throw new Skipped('暂不支持增强型或多帧 CT');
  const rows = ds.uint16('x00280010') ?? 0, cols = ds.uint16('x00280011') ?? 0;
  if (!rows || !cols || rows > 4096 || cols > 4096 || ds.uint16('x00280002') !== 1) throw new Skipped('图像维度或像素格式不支持');
  const pi = str(ds, 'x00280004');
  if (!['MONOCHROME1', 'MONOCHROME2'].includes(pi)) throw new Skipped('仅支持灰阶 CT');
  const study = str(ds, 'x0020000d'), series = str(ds, 'x0020000e'), uid = str(ds, 'x00080018');
  if (!study || !series || !uid) throw new Skipped('缺失检查、序列或图像 UID');
  const ipp = nums(ds, 'x00200032', 3) as P3 | null;
  const iop = nums(ds, 'x00200037', 6);
  const spacing0 = nums(ds, 'x00280030', 2);
  const spacing = spacing0?.every(v => v > 0) ? spacing0 as P2 : null;
  const rawInstance = ds.intString('x00200013');
  const instance = typeof rawInstance === 'number' && Number.isFinite(rawInstance) ? rawInstance : null;
  const frame = str(ds, 'x00200052');
  const sliceThickness = nums(ds, 'x00180050', 1)?.[0] ?? null;
  const spacingBetweenSlices = nums(ds, 'x00180088', 1)?.[0] ?? null;
  const type = str(ds, 'x00080008').toUpperCase().split('\\');
  const slope = nums(ds, 'x00281053', 1)?.[0], intercept = nums(ds, 'x00281052', 1)?.[0];
  const units = str(ds, 'x00281054').toUpperCase();
  const multi = str(ds, 'x00189361').toUpperCase();
  const hu = typeof slope === 'number' && slope > 0 && typeof intercept === 'number' &&
    (units === 'HU' || (!units && type[0] === 'ORIGINAL' && Boolean(type[2]) && type[2] !== 'LOCALIZER' && (!multi || multi === 'NO')));
  const key = [study, series].join('/');
  return { key, slice: { file, uid, instance, ipp, iop, spacing, rows, cols, frame, hu, sliceThickness, spacingBetweenSlices } satisfies Slice };
}

function characterize(key: string, slices: Slice[]): Series {
  const f = slices[0], axis = normal(f.iop);
  const ordered = Boolean(axis && f.ipp && slices.every(s => s.ipp && normal(s.iop) && s.iop && f.iop &&
    dist(s.iop, f.iop) < 0.01 && s.frame === f.frame));
  const physical = Boolean(ordered && f.spacing && f.frame && slices.every(s => s.spacing && f.spacing &&
    dist(s.spacing, f.spacing) < 0.001 && s.cols === f.cols && s.rows === f.rows));
  if (ordered && axis) slices.sort((a, b) => dot(a.ipp!, axis) - dot(b.ipp!, axis) || (a.instance ?? 0) - (b.instance ?? 0));
  else slices.sort((a, b) => (a.instance ?? Number.MAX_SAFE_INTEGER) - (b.instance ?? Number.MAX_SAFE_INTEGER));
  const abs = axis?.map(Math.abs);
  const direction = (!ordered || !abs) ? '方向未核验' : abs[2] > .97 ? '轴面采集' : abs[1] > .97 ? '冠状面采集' : abs[0] > .97 ? '矢状面采集' : '斜面采集';
  const gaps = ordered && axis ? slices.slice(1).map((s, i) => Math.abs(dot(s.ipp!, axis) - dot(slices[i].ipp!, axis))).sort((a, b) => a - b) : [];
  const medianGap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : null;
  const irregular = medianGap !== null && gaps.some(v => v <= 0.01 || Math.abs(v - medianGap) > Math.max(0.1, medianGap * 0.10));
  return { key, slices, ordered, physical, direction, hu: slices.every(s => s.hu), medianGap, irregular };
}

const interact = { window: WindowLevelTool.toolName, pan: PanTool.toolName, zoom: ZoomTool.toolName } as const;
let initPromise: Promise<void> | undefined;
function initialize() {
  initPromise ??= Promise.resolve().then(() => {
    if (!isCornerstoneInitialized()) initCore({ rendering: { webGlContextCount: 1 }, debug: {} });
    initLoader({ maxWebWorkers: Math.max(1, Math.min(4, navigator.hardwareConcurrency || 1)) });
    initTools();
    [WindowLevelTool, PanTool, ZoomTool].forEach(tool => addTool(tool));
  });
  return initPromise;
}

function release(series: Series[]) {
  for (const scan of series) for (const slice of scan.slices) {
    if (!slice.imageId) continue;
    const i = slice.imageId.slice(slice.imageId.indexOf(':') + 1);
    try { if (cache.getImageLoadObject(slice.imageId)) cache.removeImageLoadObject(slice.imageId, { force: true }); } catch { /* already evicted */ }
    try { if (loader.wadouri.dataSetCacheManager.isLoaded(i)) loader.wadouri.dataSetCacheManager.unload(i); } catch { /* already disposed */ }
    const ix = Number(i);
    if (Number.isSafeInteger(ix)) loader.wadouri.fileManager.remove(ix);
  }
}

function Pane({ dataset, name, demo }: { dataset: Series; name: string; demo: boolean }) {
  const dom = useId().replaceAll(':', '').replaceAll('«', '').replaceAll('»', '');
  const element = useRef<HTMLDivElement>(null);
  const viewport = useRef<StackViewport | null>(null);
  const groupRef = useRef<ReturnType<typeof ToolGroupManager.createToolGroup>>(undefined);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [slideError, setSlideError] = useState(false);
  const [mode, setMode] = useState<Mode>('window');
  const [marks, setMarks] = useState<Mark[]>([]);
  const [draft, setDraft] = useState<Mark | null>(null);
  const drag = useRef<Mark | null>(null);
  const latestIndex = useRef(0);
  const busy = useRef(false);
  const targetIndex = useRef<number | null>(null);
  const wheelBusy = useRef(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let engine: RenderingEngine | undefined; let ro: ResizeObserver | undefined; let disposed = false; let frame = 0;
    const el = element.current;
    if (!el) return;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { if (!disposed) setTick(t => t + 1); });
    };
    const newImage = () => {
      if (!viewport.current) return;
      const n = viewport.current.getCurrentImageIdIndex();
      if (n >= 0 && n < dataset.slices.length) { latestIndex.current = n; setIndex(n); }
      drag.current = null; setDraft(null);
      refresh();
    };
    const nav = (event: WheelEvent) => {
      event.preventDefault();
      if (!event.deltaY || Date.now() < wheelBusy.current) return;
      wheelBusy.current = Date.now() + 70;
      void changeSlice(latestIndex.current + Math.sign(event.deltaY));
    };
    initialize().then(async () => {
      if (disposed) return;
      engine = new RenderingEngine('ct-engine-' + dom);
      engine.enableElement({ viewportId: 'ct-stack-' + dom, type: CoreEnums.ViewportType.STACK, element: el, defaultOptions: { background: [0.02, .04, .08] } });
      const vp = engine.getViewport('ct-stack-' + dom) as StackViewport;
      viewport.current = vp;
      const group = ToolGroupManager.createToolGroup('ct-tools-' + dom);
      groupRef.current = group;
      if (group) {
        Object.values(interact).forEach(tool => group.addTool(tool));
        group.addViewport(vp.id, engine.id);
        group.setToolActive(interact.window, { bindings: [{ mouseButton: ToolEnums.MouseBindings.Primary }] });
      }
      el.addEventListener(CoreEnums.Events.STACK_NEW_IMAGE, newImage);
      el.addEventListener(CoreEnums.Events.CAMERA_MODIFIED, refresh);
      el.addEventListener(CoreEnums.Events.VOI_MODIFIED, refresh);
      el.parentElement?.addEventListener('wheel', nav, { passive: false });
      const ids = dataset.slices.map(s => s.imageId!);
      const start = Math.floor(ids.length / 2);
      try { await vp.setStack(ids, start); }
      catch (err) {
        if (disposed || start === 0) throw err;
        await vp.setStack(ids, 0);
      }
      if (disposed) return;
      vp.render(); newImage(); setStatus('ready');
      ro = new ResizeObserver(() => { if (!disposed) { engine?.resize(true, true); refresh(); } });
      ro.observe(el);
    }).catch(() => { if (!disposed) setStatus('error'); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      viewport.current = null;
      ro?.disconnect();
      el.removeEventListener(CoreEnums.Events.STACK_NEW_IMAGE, newImage);
      el.removeEventListener(CoreEnums.Events.CAMERA_MODIFIED, refresh);
      el.removeEventListener(CoreEnums.Events.VOI_MODIFIED, refresh);
      el.parentElement?.removeEventListener('wheel', nav);
      if (groupRef.current) ToolGroupManager.destroyToolGroup('ct-tools-' + dom);
      groupRef.current = undefined;
      engine?.destroy();
    };
    // Parent remounts a pane when its series changes.
  }, [dataset, dom]);

  async function changeSlice(n: number) {
    const next = Math.max(0, Math.min(dataset.slices.length - 1, Math.round(n)));
    const vp = viewport.current;
    if (!vp) return;
    if (busy.current) { targetIndex.current = next; return; }
    if (latestIndex.current === next) return;
    busy.current = true;
    try {
      await vp.setImageIdIndex(next);
      if (vp === viewport.current) { vp.render(); setSlideError(false); }
    } catch { if (vp === viewport.current) setSlideError(true); }
    finally {
      busy.current = false;
      const pending = targetIndex.current; targetIndex.current = null;
      if (vp === viewport.current && pending !== null && pending !== next) void changeSlice(pending);
    }
  }
  function choose(next: Mode) {
    const group = groupRef.current;
    if (group) {
      Object.values(interact).forEach(tool => group.setToolDisabled(tool));
      if (next in interact) group.setToolActive(interact[next as keyof typeof interact], { bindings: [{ mouseButton: ToolEnums.MouseBindings.Primary }] });
    }
    setMode(next);
  }
  function applyWindow(ww: number, wl: number) {
    const vp = viewport.current; if (!vp) return;
    vp.setProperties({ voiRange: utilities.windowLevel.toLowHighRange(ww, wl), useVOILUTSequence: false });
    vp.render(); setTick(t => t + 1);
  }
  function reset() {
    const vp = viewport.current; if (!vp) return;
    vp.resetProperties(); vp.resetCamera(); vp.render(); setTick(t => t + 1);
  }
  function zoom(by: number) {
    const vp = viewport.current; if (!vp) return;
    const z = vp.getZoom();
    if (Number.isFinite(z)) { vp.setZoom(Math.max(.15, Math.min(16, z * by))); vp.render(); }
  }
  function point(e: ReactPointer<HTMLDivElement>) {
    const vp = viewport.current, el = element.current;
    if (!vp || !el) return null;
    const r = el.getBoundingClientRect();
    try {
      const w = vp.canvasToWorld([e.clientX - r.left, e.clientY - r.top]);
      return w.every(Number.isFinite) ? w as P3 : null;
    } catch { return null; }
  }
  function insideSlice(world: P3) {
    const s = dataset.slices[latestIndex.current];
    if (!s?.ipp || !s.iop || !s.spacing) return false;
    const d = world.map((x, i) => x - s.ipp![i]);
    const x = dot(d, s.iop.slice(0,3)) / s.spacing[1], y = dot(d, s.iop.slice(3,6)) / s.spacing[0];
    return x >= -.5 && x <= s.cols - .5 && y >= -.5 && y <= s.rows - .5;
  }
  function startMark(e: ReactPointer<HTMLDivElement>) {
    if (e.button !== 0 || (mode !== 'arrow' && mode !== 'circle' && mode !== 'length') || (mode === 'length' && !dataset.physical)) return;
    const w = point(e);
    if (!w || !viewport.current || (mode === 'length' && !insideSlice(w))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const m: Mark = { kind: mode, frame: viewport.current.getCurrentImageId(), a: w, b: w };
    drag.current = m; setDraft(m);
  }
  function moveMark(e: ReactPointer<HTMLDivElement>) {
    const w = drag.current && point(e);
    if (!w || !drag.current) return;
    if (drag.current.kind === 'length' && !insideSlice(w)) { setDraft(null); return; }
    drag.current = { ...drag.current, b: w }; setDraft(drag.current);
  }
  function finishMark(e: ReactPointer<HTMLDivElement>) {
    const m = drag.current, p = m && point(e);
    if (m && p && (m.kind !== 'length' || insideSlice(p)) && dist(m.a, p) > 0.1) setMarks(old => [...old.slice(-149), { ...m, b: p }]);
    drag.current = null; setDraft(null);
  }
  const selected = dataset.slices[index] ?? dataset.slices[0];
  const currentId = selected.imageId;
  const annotationMode = ['arrow', 'circle', 'length'].includes(mode);
  let wwInfo = '';
  if (status === 'ready' && viewport.current) {
    const dr = viewport.current.getProperties().voiRange;
    if (dr && Number.isFinite(dr.lower) && Number.isFinite(dr.upper)) {
      const wl = utilities.windowLevel.toWindowLevel(dr.lower, dr.upper);
      wwInfo = '宽 ' + Math.round(wl.windowWidth) + ' / 位 ' + Math.round(wl.windowCenter);
    }
  }
  void tick;
  const marker = dom + '-arrow';
  const marksOnSlice = [...marks, ...(draft ? [draft] : [])].filter(m => m.frame === currentId);
  return <article className="ct-pane">
    <div className="ct-pane-heading"><strong>{name} · {dataset.direction}</strong><span>{demo ? '几何演示 · 非医学影像' : (status === 'ready' && getShouldUseCPURendering() ? 'CPU 2D' : '原始采集层面')}</span></div>
    <div className="ct-pane-stage">
      <div ref={element} className="ct-view-element" />
      {status === 'ready' && <div className="ct-view-hud"><span>{index + 1} / {dataset.slices.length}</span><span>{wwInfo}{dataset.hu ? ' HU' : '（单位未确认）'}</span></div>}
      <svg className="ct-mark-layer" aria-hidden="true">
        <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#ffe074"/></marker></defs>
        {status === 'ready' && viewport.current && marksOnSlice.map((m, i) => {
          let a: P2, b: P2;
          try { a = viewport.current!.worldToCanvas(m.a); b = viewport.current!.worldToCanvas(m.b); } catch { return null; }
          if (![...a, ...b].every(Number.isFinite)) return null;
          return <g key={i} stroke="#ffe074" strokeWidth="2" fill="none">
            {m.kind === 'circle' ? <circle cx={a[0]} cy={a[1]} r={dist(a, b)}/> :
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} markerEnd={m.kind === 'arrow' ? 'url(#' + marker + ')' : undefined}/>}
            {m.kind === 'length' && <text x={b[0]+6} y={b[1]-6} fill="#ffe074" stroke="#101620" strokeWidth="3" paintOrder="stroke" fontSize="14">{dist(m.a,m.b).toFixed(1)} mm</text>}
          </g>;
        })}
      </svg>
      {status === 'ready' && annotationMode && <div className="ct-draw-surface" onPointerDown={startMark} onPointerMove={moveMark} onPointerUp={finishMark} onPointerCancel={() => { drag.current = null; setDraft(null); }}/>}
      {status !== 'ready' && <div className="ct-overlay" role="status">{status === 'loading' ? '正在本机解码…' : '此序列未能解码。可尝试标准未压缩的单帧 CT，或换支持 WebGL 的浏览器。'}</div>}
    </div>
    <div className="ct-geometry">
      <span>{dataset.ordered ? '按图像位置沿层面法向排序' : '方向或位置不完整，按实例号尽力排序'}</span>
      <span>{dataset.physical && selected.spacing ? '层内间距 ' + selected.spacing.map(x => x.toFixed(3)).join(' × ') + ' mm' : '几何未核验：不显示毫米测量'}</span>
      {dataset.medianGap !== null && <span>{dataset.irregular ? '层距不规则或重复' : '相邻层面间距约 ' + dataset.medianGap.toFixed(2) + ' mm'}</span>}
    </div>
    {slideError && <p className="ct-local-alert" role="alert">这一层无法解码，保留上一层。请尝试其他层或更换序列。</p>}
    <fieldset disabled={status !== 'ready'} className="ct-view-controls">
      <legend>图像操作</legend>
      <div className="ct-slice-controls">
        <button type="button" aria-label={name+'上一层'} onClick={() => void changeSlice(index - 1)} disabled={index <= 0}>上一层</button>
        <input type="range" aria-label={name+'层号'} min={0} max={dataset.slices.length-1} value={index} onChange={e => void changeSlice(Number(e.target.value))}/>
        <button type="button" aria-label={name+'下一层'} onClick={() => void changeSlice(index + 1)} disabled={index >= dataset.slices.length - 1}>下一层</button>
      </div>
      <div className="ct-view-buttons" aria-label="拖动工具">
        {([['window','调窗'],['pan','平移'],['zoom','缩放'],['arrow','箭头'],['circle','圆圈'],['length','长度']] as const).map(([value,label]) => <button type="button" key={value} aria-pressed={mode === value} disabled={value === 'length' && !dataset.physical} onClick={() => choose(value)}>{label}</button>)}
        <button type="button" onClick={() => zoom(1.24)}>放大＋</button>
        <button type="button" onClick={() => zoom(1/1.24)}>缩小−</button>
        <button type="button" onClick={reset}>恢复图像</button>
        <button type="button" onClick={() => { setMarks([]); setDraft(null); drag.current = null; }} disabled={!marks.length}>清空本栏标记</button>
      </div>
      <div className="ct-view-buttons" aria-label="窗宽窗位预设">
        {windows.map(([label,width,level]) => <button title={width+' / '+level+' HU'} disabled={!dataset.hu} type="button" key={label} onClick={() => applyWindow(width, level)}>{label}</button>)}
      </div>
      {!dataset.hu && <small>未确认像素单位为 HU，保留手动调窗，不套用 HU 预设。</small>}
      <small>鼠标滚轮或进度条翻层。选工具后在图像上拖动；箭头与圆圈只是观察标记，不代表诊断及定量。</small>
    </fieldset>
  </article>;
}

export default function LocalViewer() {
  const [series, setSeries] = useState<Series[]>([]);
  const [left, setLeft] = useState(0); const [right, setRight] = useState(0);
  const [compare, setCompare] = useState(false);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState('');
  const [error, setError] = useState('');
  const [report, setReport] = useState('');
  const [epoch, setEpoch] = useState(0);
  const active = useRef(0);
  const live = useRef<Series[]>([]);
  const controlId = useId();
  useEffect(() => () => { active.current++; release(live.current); live.current = []; }, []);
  function resetLocal() {
    active.current++; setLoading(''); setError(''); setReport(''); setSeries([]);
    const previous = live.current; live.current = [];
    window.setTimeout(() => release(previous), 0);
  }
  async function importLocal(files: File[], educationDemo = false) {
    if (!files.length) return;
    setError(''); setReport('');
    if (files.length > maxFiles || files.reduce((n, f) => n + f.size, 0) > maxBytes) {
      setError('一次最多选择 1,600 个文件、共 650 MiB。请只选一个或几个相关序列，或分批加载。'); return;
    }
    const now = ++active.current;
    setLoading('正在读取本地标签…');
    const grouped = new Map<string, Slice[]>(), seen = new Map<string, Set<string>>();
    const skipped = new Map<string, number>();
    let incoming: Series[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        if (now !== active.current) return;
        try {
          const { key, slice } = await readSlice(files[i]);
          if (now !== active.current) return;
          const known = seen.get(key) ?? new Set<string>();
          if (known.has(slice.uid)) throw new Skipped('重复图像');
          known.add(slice.uid); seen.set(key, known);
          if (!grouped.has(key)) grouped.set(key, []);
          grouped.get(key)!.push(slice);
        } catch (e) {
          const label = e instanceof Skipped ? e.message : '无法识别的文件';
          skipped.set(label, (skipped.get(label) ?? 0) + 1);
        }
        if (i % 25 === 0) setLoading('正在读取本地文件 ' + (i + 1) + ' / ' + files.length + '…');
      }
      if (now !== active.current) return;
      const summary = Array.from(skipped, ([why, count]) => why + ' ' + count + ' 个').join('；');
      if (!grouped.size) { setError('没有可加载的单帧 CT。' + (summary ? ' ' + summary + '。' : '')); return; }
      if (grouped.size > 50) { setError('检测到的序列太多。请分批选择，不超过 50 个序列。'); return; }
      await initialize();
      if (now !== active.current) return;
      incoming = Array.from(grouped, ([key, slices]) => characterize(key, slices));
      for (const scan of incoming) for (const s of scan.slices) s.imageId = loader.wadouri.fileManager.add(s.file);
      const previous = live.current;
      live.current = incoming;
      incoming = [];
      setSeries(live.current); setLeft(0); setRight(live.current.length > 1 ? 1 : 0);
      setDemo(educationDemo);
      setEpoch(e => e + 1);
      const count = live.current.reduce((n, scan) => n + scan.slices.length, 0);
      setReport('已读 ' + live.current.length + ' 个序列、' + count + ' 层。' + (summary ? ' 已跳过：' + summary + '。' : ''));
      window.setTimeout(() => release(previous), 0);
    } catch {
      release(incoming);
      if (now === active.current) setError('初始化本地解码失败。请重试或更换支持图像解码的浏览器。');
    } finally { if (now === active.current) setLoading(''); }
  }
  return <section className="ct-local-viewer" aria-label="真实 DICOM 本地阅片">
    <h2>真实 DICOM 本地阅片</h2>
    <p>只导入有权使用、经脱敏的 CT 文件。影像由浏览器本地处理，不上传、不做云端存储。文件名、患者姓名、检查号、序列说明和 UID 不在界面展示；影像像素本身若有烧录身份信息，仍需在导入前脱敏。</p>
    <div className="ct-local-actions">
      <label htmlFor={controlId}>选择本地 DICOM 文件</label>
      <input id={controlId} type="file" multiple onChange={e => { const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ''; void importLocal(files); }}/>
      <button type="button" onClick={() => void importLocal(geometryDemos(), true)}>载入合成几何演示（非患者影像）</button>
      {(series.length > 0 || loading) && <button type="button" onClick={resetLocal}>清除本地影像与标记</button>}
      {series.length > 0 && <label><input type="checkbox" checked={compare} onChange={e => setCompare(e.target.checked)}/> 打开双栏对比</label>}
    </div>
    <p className="ct-local-hint">支持传统单帧 DICOM CT 多序列；增强型多帧、压缩包和个别封装方式未支持或未验证。双栏各自翻层，不自动配准。原始层浏览之外，仅几何核验通过的 A 栏序列可开启定性三平面重排。</p>
    {loading && <p role="status" className="ct-local-hint">{loading}</p>}
    {report && <p className="ct-local-hint" role="status">{report}</p>}
    {error && <p className="ct-local-alert" role="alert">{error}</p>}
    {series.length > 0 && <>
      {demo && <p className="ct-local-hint"><strong>合成方格，不是 CT 解剖，也不是临床病例。</strong>用于练习翻层与调窗；序列 1 有已知间距且像素标度带 HU 标签，序列 2 刻意缺少毫米间距及 HU 单位。数值只为软件演示。</p>}
      <div className="ct-series-selectors">
        {[{ name: 'A 栏', value: left, set: setLeft }, ...(compare ? [{ name: 'B 栏', value: right, set: setRight }] : [])].map(({name,value,set}) => <label key={name}>{name}序列 <select value={value} onChange={e => set(Number(e.target.value))}>
          {series.map((s,i) => <option key={s.key} value={i}>序列 {i+1} · {s.direction} · {s.slices.length} 层</option>)}
        </select></label>)}
      </div>
      <div className={'ct-pane-grid'+(compare ? ' ct-pane-compare' : '')}>
        <Pane key={'a-'+epoch+'-'+left} dataset={series[left]} name="A 栏" demo={demo}/>
        {compare && <Pane key={'b-'+epoch+'-'+right} dataset={series[right]} name="B 栏" demo={demo}/>}
      </div>
      <VolumeMpr key={'mpr-'+epoch+'-'+left} dataset={series[left]}/>
    </>}
    <p className="ct-local-hint">仅用于教学与学习，不用于临床诊断、临床测量或制定治疗方案。</p>
  </section>;
}
