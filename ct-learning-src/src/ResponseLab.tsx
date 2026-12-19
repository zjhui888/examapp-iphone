import { useState } from 'react'

import { calculate, type Lesion, type NonTarget, type NewLesion } from './responseMath'
type Kind = Lesion['kind']
const original: Lesion[] = [
  { name: '右肺实性病灶', kind: 'mass', baseline: '32', current: '20' },
  { name: '肝实性病灶', kind: 'mass', baseline: '30', current: '10' },
  { name: '纵隔淋巴结', kind: 'node', baseline: '18', current: '8' },
]
const recist = 'https://dctd.cancer.gov/research/ctep-trials/for-sites/recist-guidelines-v11.pdf'
const irecist = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5648544/'
const rowKey = ['一', '二', '三', '四', '五']
const precise = (n: number) => n.toFixed(1).replace(/\.0$/, '')
const delta = (n: number) => (n > 0 ? '+' : '') + precise(n)

function Diagram({ followup }: { followup: boolean }) {
  return (
    <figure style={{ margin: 0 }}>
      <svg style={{ display: 'block', width: '100%', height: 'auto' }} viewBox="0 0 320 192" role="img" aria-label={followup ? '复查原创图示：肺病灶长径20毫米，纵隔结短径8毫米' : '基线原创图示：肺病灶长径32毫米，纵隔结短径18毫米'}>
        <rect width="320" height="192" rx="14" fill="#111c2e" />
        <ellipse cx="160" cy="85" rx="124" ry="70" fill="#929daa" stroke="#cdd3da" strokeWidth="4" />
        <path d="M143 34 Q85 24 60 70 T88 137 Q112 141 141 119 Q133 75 143 34Z" fill="#273440"/>
        <path d="M177 34 Q235 24 260 70 T232 137 Q208 141 179 119 Q187 75 177 34Z" fill="#273440"/>
        <path d="M154 45 Q195 68 173 116 Q166 127 147 123 Q142 93 154 45Z" fill="#a7b2bd"/>
        <circle cx="160" cy="133" r="12" fill="#dde0e5" />
        <ellipse cx="105" cy="83" rx={followup ? 12 : 21} ry={followup ? 8 : 13} fill="#fdc371" />
        <line x1={followup ? 93 : 84} x2={followup ? 117 : 126} y1="83" y2="83" stroke="#fff" strokeWidth="2"/>
        <text x="105" y="61" fill="#fff" textAnchor="middle" fontSize="12">{followup ? '20' : '32'} mm</text>
        <ellipse cx="163" cy="61" rx={followup ? 8 : 15} ry={followup ? 5 : 10} fill="#82d6ff"/>
        <line x1="163" x2="163" y1={followup ? 56 : 51} y2={followup ? 66 : 71} stroke="#fff" strokeWidth="2"/>
        <text x="211" y="55" fill="#e2f5ff" textAnchor="middle" fontSize="12">{followup ? '8' : '18'} mm</text>
        <text x="160" y="172" textAnchor="middle" fill="#f1f5f9" fontSize="14">原创示意 · 非真实 CT · 不可按像素量尺</text>
      </svg>
      <figcaption>{followup ? '复查：肺长径 20 mm，结短径 8 mm；另设肝病灶长径 10 mm（未画）。' : '基线：肺长径 32 mm，结短径 18 mm；另设肝病灶长径 30 mm（未画）。'}</figcaption>
    </figure>
  )
}

const questions = [
  { id: 'both', title: '涨幅够了，绝对增加够吗？', prompt: '基线总径 22 mm；历史最小 18 mm；此次 22 mm。无新病灶，非靶病灶未进展。靶灶分级是什么？', answer: '病情稳定（SD）。较最小值上升约 22.2%，但只增加 4 mm，绝对增量未达 5 mm；较基线也未缩小 30%。' },
  { id: 'nadir', title: '“还比基线小”为什么也可能进展？', prompt: '基线 80 mm，曾缩至 38 mm，本次 46 mm。无新病灶、无非靶病灶进展。靶灶分级是什么？', answer: '疾病进展（PD）。虽然比基线仍小 42.5%，但距最小值增加 8 mm、约 21.1%，满足两个进展门槛。PR 的参照基线不能替代 PD 的参照最小值。' },
  { id: 'new', title: '旧病灶变小，但出现一个新病灶', prompt: '基线总径 80 mm，今 38 mm，但明确出现一处新转移灶。首次评价在免疫检查点抑制剂治疗后，临床稳定。RECIST 1.1 和 iRECIST 分别如何记录？', answer: '旧靶灶符合部分缓解（PR），但 RECIST 1.1 整体为 PD。iRECIST 试验框架首次记录为免疫未确认进展（iUPD），不等于已确认进展（iCPD），也不等于假进展。按试验方案在适当人群 4–8 周复查；同类别进一步进展或其他类别新达进展标准可确认。' },
  { id: 'cr', title: '有 8 mm 的淋巴结，还能算完全缓解吗？', prompt: '全部非淋巴结靶灶消失，原最大 18 mm 的靶淋巴结缩至短径 8 mm；此前另有非靶病灶，现均消失，无新灶。整体怎样记录？', answer: '该时间点可记完全缓解（CR）。病理性淋巴结短径需降到 <10 mm，而非必须变为 0；仍要把能测的 8 mm 原样记录。是否需要再确认取决于试验设计。' },
]

const friendly: Record<string,string> = { CR:'完全缓解（CR）', PR:'部分缓解（PR）', SD:'病情稳定（SD）',PD:'疾病进展（PD）' }
export default function ResponseLab() {
  const [lesions, setLesions] = useState<Lesion[]>(original)
  const [nadir, setNadir] = useState('80')
  const [non, setNon] = useState<NonTarget>('absent')
  const [newness, setNewness] = useState<NewLesion>('no')
  const [show, setShow] = useState(false)
  const result = calculate(lesions, nadir, non, newness)
  const change = (index: number, field: keyof Lesion, value: string) => {
    setLesions((old) => old.map((row, i) => i === index ? { ...row, [field]: value } : row))
    setShow(false)
  }
  return (
    <section className="lesson" aria-labelledby="response-lab-title">
      <h2 id="response-lab-title">肿瘤疗效评价：RECIST 1.1 与 iRECIST</h2>
      <p>这是<strong>练习用计算器</strong>：只汇总你输入的教学毫米数，不识别病灶，不从像素推断尺寸，不输出临床诊断或治疗建议。</p>
      <h3>先看同一部位，再比较同一测量口径</h3>
      <div className="module-grid"><Diagram followup={false}/><Diagram followup/></div>
      <ul>
        <li><strong>基线选靶：</strong>总数至多 5 个、每器官至多 2 个，兼顾代表性与可重复测量。常规薄层 CT（层厚 ≤5 mm）非淋巴结病灶以长径 ≥10 mm 为常用入选门槛；淋巴结以短径 ≥15 mm 才可选靶，10 至不足 15 mm 的病理性淋巴结列非靶。</li>
        <li><strong>随访同口径：</strong>固定原选靶编号，不挑本次较大或较小的病灶来替换。随访病灶缩小可低于基线门槛；原靶淋巴结按实测短径计入总径。病灶分裂/融合或太小无法可靠测量等情况请查原版规范，模拟器不自动赋值。</li>
        <li><strong>记住两把尺：</strong>部分缓解（PR）和基线总径比，下降至少 30%；进展（PD）和既往最小总径比，<strong>至少增加 20% 且至少增加 5 mm</strong>。另查新发病灶、非靶病灶有无明确进展。</li>
      </ul>
      <div className="notice"><strong>容易误判：</strong>不是每个结节都可作为靶灶；疑似新病灶可能有炎症/技术差异，也不能拿肿瘤标志物或报告一句“考虑进展”替代规范判读。</div>
      <h3>模拟查房：先自己算，再核对</h3>
      <p>示例三个病灶分属不同器官。若练习添加靶灶，请自行保证每器官不超过两个；本工具不读原始影像，也不能核验器官归属、扫描和选择是否合规。</p>
      <div style={{ overflowX: 'auto' }}>
        <table><thead><tr><th scope="col">靶灶</th><th scope="col">测量径</th><th scope="col">基线 mm</th><th scope="col">复查 mm</th></tr></thead>
          <tbody>{lesions.map((row, i) => <tr key={i}>
            <td><input aria-label={'病灶名称'+rowKey[i]} style={{ minWidth: '8em', width: '100%' }} value={row.name} onChange={(e) => change(i, 'name', e.target.value)}/></td>
            <td><select aria-label={'测量径'+rowKey[i]} value={row.kind} onChange={(e) => change(i, 'kind', e.target.value)}>
              <option value="mass">长径（非淋巴结）</option><option value="node">短径（淋巴结）</option>
            </select></td>
            <td><input aria-label={'基线毫米'+rowKey[i]} style={{ width: '5em' }} inputMode="decimal" value={row.baseline} onChange={(e) => change(i, 'baseline', e.target.value)}/></td>
            <td><input aria-label={'复查毫米'+rowKey[i]} style={{ width: '5em' }} inputMode="decimal" value={row.current} onChange={(e) => change(i, 'current', e.target.value)}/></td>
          </tr>)}</tbody>
        </table>
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'.5rem', marginBlock:'.75rem' }}>
        <button className="btn" type="button" disabled={lesions.length >= 5} onClick={() => { setLesions([...lesions, {name:'新增靶灶（基线已选）',kind:'mass',baseline:'',current:''}]); setShow(false) }}>加一行基线靶灶</button>
        <button className="btn" type="button" disabled={lesions.length <= 1} onClick={() => { setLesions(lesions.slice(0,-1));setShow(false) }}>移除最后一行</button>
      </div>
      <div style={{ display:'grid', gap:'.75rem', marginBlock:'1rem' }}>
        <label>既往最小靶灶总径（包含基线，不含本次；mm） <input inputMode="decimal" style={{ width:'6em' }} value={nadir} onChange={(e) => {setNadir(e.target.value);setShow(false)}}/></label>
        <label>非靶病灶 <select value={non} onChange={(e) => {setNon(e.target.value as NonTarget);setShow(false)}}>
          <option value="absent">基线无非靶病灶</option><option value="resolved">全部消失</option><option value="persist">仍有但无明确进展</option><option value="progress">明确进展</option><option value="unknown">本次未完整评估</option>
        </select></label>
        <label>复查新病灶 <select value={newness} onChange={(e) => {setNewness(e.target.value as NewLesion);setShow(false)}}>
          <option value="no">未见</option><option value="yes">明确有</option><option value="unclear">可疑、待确认</option>
        </select></label>
      </div>
      <button className="btn" type="button" onClick={() => setShow(!show)} aria-expanded={show} aria-controls="response-lab-result">{show ? '收起教学答案' : '显示教学答案'}</button>
      <div id="response-lab-result" aria-live="polite" hidden={!show}>{show && (result.error ?
        <p className="notice" role="alert">{result.error}</p> :
        <div className="notice">
          <p>基线 {precise(result.baseline / 10)} mm｜此次 {precise(result.current / 10)} mm｜历史最小 {precise(result.nadir / 10)} mm。</p>
          <p>较基线 {delta(result.fromBaseline)}%；较历史最小 {result.fromNadir === null ? '分母为零，不计算百分比' : delta(result.fromNadir)+'%'}（绝对变化 {delta(result.abs / 10)} mm）。</p>
          <p><strong>靶灶：{friendly[result.target] || result.target}。整体：{friendly[result.overall] || result.overall}。</strong>{result.explanation}</p>
        </div>
      )}</div>
      <h3>iRECIST：只有首次未确认进展，才有“再确认”这一步</h3>
      <table><thead><tr><th>观察</th><th>试验记录的思路</th></tr></thead><tbody>
        <tr><td>首次达到 RECIST 进展条件</td><td>记免疫未确认进展（iUPD）。新病灶另记，不加到基线原靶病灶总径里。</td></tr>
        <tr><td>临床稳定，试验方案允许</td><td>通常在 4–8 周再评估；靶灶若相对 iUPD 时点总径再增 ≥5 mm，或非靶灶再增、出现额外新灶、新靶灶总径再增 ≥5 mm、或新非靶灶有进一步增大等，可按适用类别规则确认 iCPD。其他类别首次达到进展标准，也可确认。不能用单一总径公式覆盖所有类别。</td></tr>
        <tr><td>复查未确认</td><td>可继续为 iUPD；若回到符合 iCR／iPR／iSD 的状态，可按指南重新评估。iUPD 不是假进展的诊断。临床恶化不能为了等确认而延误处理。</td></tr>
      </tbody></table>
      <h3>四道练习题</h3>
      {questions.map((q) => <details key={q.id}><summary><strong>{q.title}</strong> · 点击看答案</summary><p><strong>题目：</strong>{q.prompt}</p><p><strong>答案：</strong>{q.answer}</p></details>)}
      <p><small>依据：<a href={recist} target="_blank" rel="noreferrer">Eisenhauer 等，RECIST 1.1 原文</a>；<a href={irecist} target="_blank" rel="noreferrer">Seymour 等，iRECIST 原文</a>。这里只演示单个时间点，不包含临床试验的确认反应和最佳总体疗效（BOR）等规则。</small></p>
    </section>
  )
}
