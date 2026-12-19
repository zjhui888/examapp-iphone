"""Generate public image attribution from the exact records displayed by the app."""
import json
from pathlib import Path

base=Path(__file__).resolve().parents[1]
lines=['# 真实 CT 图像来源与许可','','该表仅列本站实际载入的真实临床教学图像。其他页面如出现原创示意或教学模拟，均不会作为临床病例列入。','']
for name,label in [('normal','正常结构参照'),('cancers','分癌种'),('abnormal','异常与并发症')]:
  lines += ['## '+label,'']
  items=json.loads((base/'src/data'/f'{name}.json').read_text())
  for case in items:
    if case['kind']!='real':continue
    lines += ['### '+case['title'],'']
    src=case.get('source')
    if src:
      lines += [f"- 图源：[{src['title']}]({src['url']})"]
      if src.get('author'):lines += ['- 来源作者：'+src['author']]
      lines += ['- 许可：'+(f"[{src['license']}]({src['licenseUrl']})" if src.get('licenseUrl') else src['license'])]
      if src.get('annotation'):lines += ['- 处理或标注说明：'+src['annotation']]
    for f in case['slides']:
      if f.get('src'):lines += [f"- 媒体：`{f['src']}`（{f['label']}）"]
      if f.get('source'):
        s=f['source'];lines += [f"  - 该帧来源：[{s['title']}]({s['url']})；{s['license']}"]
    lines += ['']
(base/'IMAGE-SOURCES.md').write_text('\n'.join(lines))
