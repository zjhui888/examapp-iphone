type Kind = 'mass' | 'node'
export type Lesion = { name: string; kind: Kind; baseline: string; current: string }
export type NonTarget = 'absent' | 'resolved' | 'persist' | 'progress' | 'unknown'
export type NewLesion = 'no' | 'yes' | 'unclear'

const precise = (n: number) => n.toFixed(1).replace(/\.0$/, '')

export function calculate(rows: Lesion[], low: string, non: NonTarget, updated: NewLesion) {
  const valid = (v: string) => /^\s*\d+(?:\.\d)?\s*$/.test(v)
  if (rows.some((row) => !valid(row.baseline) || !valid(row.current)) || !valid(low))
    return { error: '请填写所有数值：毫米，非负，最多一位小数。' } as const
  const values = rows.map((r) => ({ ...r, b: Math.round(Number(r.baseline) * 10), f: Math.round(Number(r.current) * 10) }))
  if (values.some((v) => v.b < (v.kind === 'node' ? 150 : 100) || v.b > 5000 || v.f > 5000))
    return { error: '示例限定：基线拟选靶病灶至少为非淋巴结病灶 10 mm（长径）或淋巴结 15 mm（短径）；每项最大 500 mm。' } as const
  const baseline = values.reduce((n, r) => n + r.b, 0)
  const current = values.reduce((n, r) => n + r.f, 0)
  const nadir = Math.round(Number(low) * 10)
  if (nadir > baseline) return { error: '历史最小总径须含基线，不能高于基线总径。尚未出现更低值时填基线总径。' } as const
  const fromBaseline = (current - baseline) / baseline * 100
  const fromNadir = nadir ? (current - nadir) / nadir * 100 : null
  const abs = current - nadir
  const isCR = values.every((v) => v.kind === 'node' ? v.f < 100 : v.f === 0)
  const target = isCR ? 'CR' : (nadir === 0 ? '须复核' : abs >= 50 && 5 * abs >= nadir ? 'PD' : 10 * current <= 7 * baseline ? 'PR' : 'SD')
  const overall = updated === 'yes' || non === 'progress' || target === 'PD' ? 'PD'
    : updated === 'unclear' || target === '须复核' ? '暂不能判定'
    : target === 'CR' && (non === 'resolved' || non === 'absent') ? 'CR'
    : target === 'CR' || target === 'PR' ? 'PR'
    : 'SD'
  const explanation =
    overall === 'PD' ? [
      updated === 'yes' ? '确认有新病灶' : '',
      non === 'progress' ? '非靶病灶明确进展' : '',
      target === 'PD' ? '靶病灶相对历史最小总径增幅 ≥20%，且绝对增加 ≥5 mm' : '',
    ].filter(Boolean).join('；')
    : overall === '暂不能判定' ? '无其他明确进展时，疑似新灶需先澄清；历史最小总径为 0 而病灶再出现时，本练习不计算百分比，须回看既往 CR 及复现灶。'
    : target === 'CR' && overall === 'PR' ? '靶灶已达到 CR；非靶灶残留或未完整评估，不能判整体 CR。'
    : overall === 'CR' ? '非淋巴结靶病灶全部消失、病理性淋巴结短径降至 <10 mm；本题非靶灶无残留且无新灶。'
    : overall === 'PR' ? '靶灶总径较基线下降达 30%，且没有使整体成为 PD 的证据。'
    : '未达到 CR 或 PR，也没有靶灶、非靶灶或新灶的进展证据。'
  return { baseline, current, nadir, fromBaseline, fromNadir, abs, target, overall, explanation } as const
}

