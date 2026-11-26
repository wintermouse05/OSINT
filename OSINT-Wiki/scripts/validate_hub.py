#!/usr/bin/env python3
"""Validate the hub offline: links, task graph, provenance and copied files."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
from collections import Counter
import argparse
import csv
import hashlib
import json
import re
import sys

from refresh_hub import BASE, read_tasks

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',type=Path,help='Also compare every original file against the imported inventory.')
    args=parser.parse_args()
    errors=[]
    inventory=json.loads((BASE/'90-nguon/inventory.json').read_text())
    tasks=read_tasks(); ids={t['id'] for t in tasks}; by_id={t['id']:t for t in tasks}
    reqs=json.loads((BASE/'01-yeu-cau/requirements.json').read_text()); req_ids={r['id'] for r in reqs}
    source_map=json.loads((BASE/'90-nguon/source-map.json').read_text())
    if len(ids)!=len(tasks): errors.append('Duplicate task IDs')
    if len(req_ids)!=len(reqs): errors.append('Duplicate requirement IDs')
    for r in reqs:
        if not r['tasks']: errors.append(f"Requirement has no task: {r['id']}")
        for tid in r['tasks']:
            if tid not in ids: errors.append(f"Missing {tid} for {r['id']}")
            elif r['id'] not in by_id[tid]['requirements']: errors.append(f"One-way mapping: {r['id']} -> {tid}")
        for s in r['sources']:
            if s['id'] not in source_map: errors.append(f"Unknown source in {r['id']}")
    for t in tasks:
        if not t['requirements']: errors.append(f"No requirement in {t['id']}")
        for rid in t['requirements']:
            if rid not in req_ids: errors.append(f"Unknown requirement {rid} in {t['id']}")
            elif t['id'] not in next(r for r in reqs if r['id']==rid)['tasks']: errors.append(f"One-way mapping: {t['id']} -> {rid}")
        for dep in t['depends_on']:
            if dep not in ids: errors.append(f"Missing dependency {dep} in {t['id']}")
        if t['status']=='done' and t['unchecked']: errors.append(f"Done task has unchecked acceptance: {t['id']}")
        if t['status']=='done' and any(by_id[x]['status']!='done' for x in t['depends_on'] if x in by_id): errors.append(f"Done task with unfinished dependency: {t['id']}")
    visiting=set(); visited=set()
    def visit(tid):
        if tid in visiting: errors.append(f'Dependency cycle at {tid}');return
        if tid in visited: return
        visiting.add(tid)
        for dep in by_id[tid]['depends_on']:
            if dep in by_id: visit(dep)
        visiting.remove(tid);visited.add(tid)
    for tid in ids: visit(tid)
    link_count=0
    for p in [BASE.parent/'README.md', *BASE.rglob('*.md')]:
        if '90-nguon/goc/' in str(p): continue
        content=p.read_text()
        content=re.sub(r'^```[^\n]*\n.*?^```\s*$', '',content,flags=re.M|re.S)
        content=re.sub(r'`[^`\n]+`','',content)
        for url in re.findall(r'\[[^\]\n]+\]\(([^\s)]+)\)',content):
            parts=urlsplit(url)
            if parts.scheme or parts.netloc or not parts.path: continue
            link_count+=1
            path=(p.parent/unquote(parts.path)).resolve()
            if not path.exists(): errors.append(f'Broken link in {p.relative_to(BASE.parent)}: {url}')
    for item in inventory:
        copied=BASE/'90-nguon/goc'/item['path']
        if not copied.is_file() or sha(copied)!=item['sha256']: errors.append(f"Imported source changed: {item['path']}")
        if args.source:
            original=args.source/item['path']
            if not original.is_file() or sha(original)!=item['sha256']: errors.append(f"Original differs: {item['path']}")
    if args.source:
        current={str(p.relative_to(args.source)) for p in args.source.rglob('*') if p.is_file()}
        if current!={x['path'] for x in inventory}: errors.append('Source file list differs from inventory')
    for sid,path in source_map.items():
        p=BASE/'90-nguon'/path
        if not p.exists() or len(p.read_text())<200: errors.append(f'Empty/missing extraction {sid}')
    rows=list(csv.DictReader((BASE/'90-nguon/goc/pic_evident_CS1/canary_alerts.csv').open()))
    metrics=json.loads((BASE/'90-nguon/cs1-metrics.json').read_text())
    if metrics['alerts']!=len(rows) or metrics['unique_ips']!=len({r['src_ip'].lstrip("'") for r in rows}): errors.append('CS1 metrics disagree with CSV')
    exported=json.loads((BASE/'05-ke-hoach/tasks.json').read_text())
    if exported!=tasks: errors.append('Task indexes are stale; run refresh_hub.py')
    # Check actual private token values without printing them into logs.
    identity=(BASE/'90-nguon/goc/pic_evident_CS1/identity.md').read_text()
    sensitive=[]
    for line in identity.splitlines():
        if re.search(r'token',line,re.I) and ':' in line:
            value=line.split(':',1)[1].strip().strip('*').strip()
            if len(value)>12: sensitive.append(value)
    curated=[p for p in BASE.rglob('*.md') if '/90-nguon/' not in str(p)]
    for p in curated:
        text=p.read_text()
        if any(token in text for token in sensitive): errors.append(f'Private token found in curated page {p.relative_to(BASE)}')
    result={'ok':not errors,'markdown_pages_checked':len(curated),'local_links_checked':link_count,'original_files_verified':len(inventory),'source_documents':len(source_map),'requirements':len(reqs),'tasks':len(tasks),'status':dict(Counter(t['status'] for t in tasks)),'errors':errors}
    print(json.dumps(result,ensure_ascii=False,indent=2))
    sys.exit(1 if errors else 0)

if __name__=='__main__': main()
