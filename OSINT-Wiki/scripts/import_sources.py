#!/usr/bin/env python3
"""Import a local OSINT export without changing the original files (stdlib + pdftotext)."""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from urllib.parse import quote
from collections import Counter
import argparse
import csv
import hashlib
import json
import re
import shutil
import subprocess

BASE = Path(__file__).resolve().parents[1]
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main'}
SOURCES = [
 ('S01', 'de-cuong', 'OSINT_DeCuong.pdf', 'Đề cương dự án tốt nghiệp'),
 ('S02', 'de-tai', 'DeTai_OSINT.md', 'Đề tài chi tiết sáu chương'),
 ('S03', 'nghien-cuu', 'NghienCuuOSINT.docx', 'Đề tài nghiên cứu bộ công cụ ban đầu'),
 ('S04', 'opsec', 'OPSEC.md', 'Tài liệu OPSEC'),
 ('S05', 'quy-trinh-doanh-nghiep', 'QuyTrinh_DoanhNghiep.md', 'Quy trình doanh nghiệp'),
 ('S06', 'dashboard', 'Huong_dan_xay_dung_OSINT_Dashboard.docx', 'Hướng dẫn Dashboard'),
 ('S07', 'cs1-en-cap-nhat', 'Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1) (1).pdf', 'CS1 tiếng Anh có bổ sung scan_lab.py'),
 ('S08', 'cs1-en-docx', 'Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1).docx', 'CS1 tiếng Anh bản Word'),
 ('S09', 'cs1-vi', 'Báo cáo Case Study 1 Điều tra rò rỉ dữ liệu mô phỏng (OSINT-LAB-CS1).pdf', 'CS1 tiếng Việt để đọc hiểu'),
 ('S10', 'cs1-en-trong-evidence', 'pic_evident_CS1/Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1).pdf', 'CS1 tiếng Anh trong thư mục bằng chứng'),
]

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def wtext(node):
    text = []
    for n in node.iter():
        name = n.tag.rsplit('}', 1)[-1]
        if name == 't': text.append(n.text or '')
        elif name in ('br', 'cr'): text.append('\n')
        elif name == 'tab': text.append('\t')
    return ''.join(text)

def convert_docx(path, asset_dir):
    lines = []
    with ZipFile(path) as z:
        root = ET.fromstring(z.read('word/document.xml'))
        for node in root.find('w:body', NS):
            if node.tag.endswith('}p'):
                text = wtext(node).strip()
                if not text: continue
                style = node.find('w:pPr/w:pStyle', NS)
                st = style.get('{'+NS['w']+'}val', '') if style is not None else ''
                heading = re.search(r'(?:Heading|heading)([1-6])', st)
                if heading: text = '#' * min(int(heading[1]) + 1, 6) + ' ' + text
                elif re.match(r'^(PHẦN |CHƯƠNG |PHỤ LỤC |\d+\. [A-ZÀ-Ỹ])', text) and len(text) < 160:
                    text = '## ' + text
                elif re.match(r'^\d+\.\d+[. ]', text) and len(text) < 160:
                    text = '### ' + text
                elif node.find('w:pPr/w:numPr', NS) is not None: text = '- ' + text
                lines.extend([text, ''])
            elif node.tag.endswith('}tbl'):
                rows = []
                for tr in node.findall('w:tr', NS):
                    rows.append(['<br>'.join(wtext(p).strip() for p in tc.findall('w:p', NS)).replace('|', '\\|') for tc in tr.findall('w:tc', NS)])
                if rows:
                    width = max(map(len, rows))
                    rows = [r + [''] * (width-len(r)) for r in rows]
                    lines += ['| ' + ' | '.join(rows[0]) + ' |', '| ' + ' | '.join(['---']*width) + ' |']
                    lines += ['| ' + ' | '.join(row) + ' |' for row in rows[1:]]
                    lines.append('')
        media = [n for n in z.namelist() if n.startswith('word/media/') and not n.endswith('/')]
        if media:
            asset_dir.mkdir(parents=True, exist_ok=True)
            lines += ['## Tệp hình nhúng được giữ lại', '', 'Các hình được liên kết riêng; thứ tự tên tệp không cam kết thứ tự xuất hiện trong Word. Đối chiếu bản gốc khi cần vị trí chính xác.', '']
            for name in media:
                p = asset_dir / Path(name).name
                p.write_bytes(z.read(name))
                lines.append(f'- [{p.name}](assets/{asset_dir.name}/{quote(p.name)})')
    return '\n'.join(lines)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('source', type=Path)
    args = parser.parse_args()
    source = args.source.resolve()
    raw = BASE/'90-nguon/goc'
    extracted = BASE/'90-nguon/trich-xuat'
    extracted.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in source.rglob('*') if p.is_file())
    inventory = []
    for i,p in enumerate(files, 1):
        rel = p.relative_to(source)
        target = raw/rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists() and digest(target) != digest(p):
            raise SystemExit(f'Refusing to overwrite a changed source copy: {rel}')
        shutil.copy2(p, target)
        inventory.append(dict(id=f'F{i:03}', path=str(rel), bytes=p.stat().st_size, sha256=digest(p), category='document' if any(str(rel)==s[2] for s in SOURCES) else 'image' if p.suffix=='.png' else 'evidence'))
    (BASE/'90-nguon/inventory.json').write_text(json.dumps(inventory, ensure_ascii=False, indent=2)+'\n')
    with (BASE/'90-nguon/inventory.csv').open('w', newline='') as f:
        w=csv.DictWriter(f, fieldnames=inventory[0].keys());w.writeheader();w.writerows(inventory)
    (BASE/'90-nguon/import.sha256').write_text(''.join(f"{x['sha256']}  goc/{x['path']}\n" for x in inventory))
    for sid,slug,name,title in SOURCES:
        p=raw/name
        header=f'# {sid} — {title}\n\n[Danh mục nguồn](../README.md) · [Bản gốc](../goc/{quote(name)})\n\n> Bản chuyển định dạng từ tài liệu nội bộ; không đồng nghĩa nội dung đã được kiểm chứng hoặc yêu cầu đã hoàn thành. Dữ liệu và hình gốc có thể chứa token/tài khoản.\n\n'
        if p.suffix=='.md': body=p.read_text()
        elif p.suffix=='.docx':
            body=convert_docx(p, extracted/'assets'/sid)
            header+='Chuyển từ XML của DOCX: giữ đoạn, bảng và hình nhúng; một số danh sách, công thức và định dạng mã có thể cần đối chiếu Word.\n\n'
        else:
            text=subprocess.check_output(['pdftotext','-layout',str(p),'-']).decode()
            pages=text.split('\f')
            if pages and not pages[-1].strip(): pages.pop()
            body='\n\n'.join(f'## Trang {i}\n\n```text\n{page.strip()}\n```' for i,page in enumerate(pages,1))
            header+='Trích chữ PDF theo trang để giữ vị trí dẫn chứng; hình và bố cục đầy đủ nằm trong PDF gốc. Các lỗi tách dấu/khoảng trắng của PDF được giữ nguyên.\n\n'
        (extracted/f'{sid}-{slug}.md').write_text(header+body+'\n')
    audit=[]
    aliases={'post-pastebin':'post-pastebin.png','osinlab353.txt':'sherlock'}
    for line in (raw/'pic_evident_CS1/evidence.sha256').read_text().splitlines():
        expected,old=line.split(maxsplit=1)
        name=Path(old).name
        candidates=[x for x in inventory if Path(x['path']).name==name]
        kind='basename'
        if not candidates and name in aliases:
            candidates=[x for x in inventory if Path(x['path']).name==aliases[name]];kind='alias'
        matches=[x['path'] for x in candidates if x['sha256']==expected]
        audit.append(dict(original_path=old,expected_sha256=expected,status='match' if matches else 'mismatch' if candidates else 'missing',mapping=kind,candidates=[x['path'] for x in candidates],matches=matches))
    (BASE/'90-nguon/hash-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
    rows=list(csv.DictReader((raw/'pic_evident_CS1/canary_alerts.csv').open()))
    clean=[{k:v.lstrip("'") for k,v in r.items()} for r in rows]
    metrics=dict(alerts=len(rows),unique_ips=len({r['src_ip'] for r in clean}),start=min(r['Timestamp'] for r in clean),end=max(r['Timestamp'] for r in clean),timezone='unknown',channels=dict(Counter(r['input_channel'] for r in clean)),asn=dict(Counter(re.search(r"asn='([^']+)'",r['geo_info'])[1] for r in clean)),countries=dict(Counter(re.search(r"country='([^']+)'",r['geo_info'])[1] for r in clean)),sherlock_hits=len(re.findall(r'^\[\+\]',(raw/'pic_evident_CS1/sherlock').read_text(),re.M)))
    (BASE/'90-nguon/cs1-metrics.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'files':len(files),'documents':len(SOURCES),'hash_audit':dict(Counter(x['status'] for x in audit)),'metrics':metrics},ensure_ascii=False,indent=2))

if __name__=='__main__': main()
