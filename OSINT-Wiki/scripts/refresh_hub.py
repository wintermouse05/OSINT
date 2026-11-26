#!/usr/bin/env python3
"""Rebuild read-only indexes from editable task Markdown and requirement JSON."""
from pathlib import Path
from urllib.parse import quote
from collections import Counter
import csv
import io
import json
import posixpath
import re

BASE = Path(__file__).resolve().parents[1]
LABELS = {'todo':'Cần làm','doing':'Đang làm','verify':'Cần xác minh','blocked':'Đang chờ','done':'Đã làm theo report / sản phẩm','deferred':'Đã hoãn'}
SOURCE_MAP = json.loads((BASE/'90-nguon/source-map.json').read_text())

def read_tasks():
    result=[]
    for p in sorted((BASE/'08-tasks').glob('T*.md')):
        text=p.read_text()
        if not text.startswith('---\n') or '\n---\n' not in text[4:]:
            raise ValueError(f'Missing frontmatter: {p}')
        fields=dict(line.split(':',1) for line in text.split('---',2)[1].strip().splitlines() if ':' in line)
        item={k:v.strip() for k,v in fields.items()}
        item['title']=re.search(r'^# T\d+ — (.+)$',text,re.M)[1]
        item['requirements']=[s.strip() for s in item.get('requirements','').split(',') if s.strip()]
        item['depends_on']=[s.strip() for s in item.get('depends_on','').split(',') if s.strip() and s.strip()!='none']
        item['file']=str(p.relative_to(BASE))
        item['unchecked']=len(re.findall(r'^- \[ \]',text,re.M))
        if item['status'] not in LABELS: raise ValueError(f'Invalid status: {p}')
        result.append(item)
    return result

def put(path, text):
    (BASE/path).write_text(text.strip()+'\n')

def title(name):
    return f'# {name}\n\n[Trang chủ](../README.md) · [Hướng dẫn](../00-dieu-hanh/HUONG-DAN.md) · [Nguồn](../90-nguon/README.md)\n\n> Bảng tự sinh bằng `python3 scripts/refresh_hub.py`; sửa task/requirements, sau đó chạy lại.\n\n'

def source_link(sid, section=''):
    return f'[{sid}](../90-nguon/{SOURCE_MAP[sid]})'+(' — '+section if section else '')

def task_link(t):
    return f"[{t['id']}](../{t['file']})"

def status_for(req, by_id):
    states=[by_id[x]['status'] for x in req['tasks']]
    if all(x=='done' for x in states): return 'Các task đã đóng'
    if any(x=='doing' for x in states): return 'Đang thực hiện'
    if any(x=='done' for x in states): return 'Một phần task đã đóng'
    if all(x=='deferred' for x in states): return 'Đã hoãn theo task'
    if any(x=='blocked' for x in states): return 'Có task đang chờ'
    if any(x=='verify' for x in states): return 'Cần xác minh/bổ sung'
    return 'Cần làm / chưa đủ bằng chứng'

def main():
    tasks=read_tasks(); by_id={t['id']:t for t in tasks}
    reqs=json.loads((BASE/'01-yeu-cau/requirements.json').read_text())
    counts=Counter(t['status'] for t in tasks)
    for r in reqs:
        for x in r['tasks']:
            if x not in by_id: raise ValueError(f"Unknown task {x} in {r['id']}")
    board=title('Bảng việc và TODO')
    board+='Trạng thái ban đầu theo export ngày 21/11/2026. `todo` nghĩa là cần bổ sung bằng chứng/sản phẩm trong hub, không khẳng định nhóm chưa làm ở nơi khác. Mỗi task có tiêu chí đóng, nguồn và phụ thuộc.\n\n'
    board+=' | '.join(f"**{LABELS[s]}: {counts[s]}**" for s in LABELS)+'\n\n'
    board+='Chỉnh trạng thái, owner, planned_month và checklist trong file task. `done` ghi nhận việc đã thực hiện theo kết quả trong report hoặc sản phẩm hiện có; việc bổ sung raw, kiểm chứng lại và sửa báo cáo được theo dõi riêng. Bảng không phải tỷ lệ hoàn thành đề tài.\n\n'
    board+='## Đã hoàn thành theo report CS1\n\nMục 10 của S07/S08/S09/S10 xác nhận sáu nhóm việc dưới đây. Chi tiết kết quả, số liệu và phần tiếp nối ở [Việc đã hoàn thành](../04-bao-cao/DA-HOAN-THANH.md).\n\n| Nhóm việc trong report | Trạng thái được ghi | Task đã làm |\n| --- | --- | --- |\n'
    report_milestones=[('Môi trường Kali/VPN, danh tính và dữ liệu mồi','Done',['T010']),
                       ('Đặt mồi Pastebin và Gist','Done',['T011']),
                       ('Gitleaks, dork, Sherlock và pivot danh tính','Done',['T012','T058']),
                       ('Thu dữ liệu Canarytoken','Done đến 11/11/2026',['T014']),
                       ('Sơ đồ phân tích liên kết','Done',['T059']),
                       ('Báo cáo CS1','Complete',['T015'])]
    for name,state,tids in report_milestones:
        board+=f"| {name} | {state} | {', '.join(task_link(by_id[tid]) for tid in tids)} |\n"
    board+='\nCác task T004–T006, T013, T016–T021 là phần kiểm tra/bổ sung/chỉnh sửa; không làm mất mốc hoạt động đã hoàn thành theo report. Script scan_lab.py đã chạy theo S07; chưa có report xác nhận platform MVP có DB/dashboard đã xong.\n\n'
    board+='## Việc nên xử lý trước\n\n'
    for tid in ['T001','T002','T003','T017','T018','T019','T016','T020','T028','T029','T040']:
        t=by_id[tid]
        if t['status'] not in ('done','deferred'):
            board+=f"- [ ] {task_link(t)} — {t['title']} ({LABELS[t['status']]}, {t['priority']}).\n"
    board+='\n## Phụ thuộc chính\n\n```mermaid\nflowchart LR\n    Scope[T001–T003: phạm vi và ROE] --> Design[T028/T038: thiết kế và an toàn]\n    Design --> MVP[T029–T034: MVP và dữ liệu]\n    Raw[T017–T021: raw, hash và timeline] --> CS1[T040: CS1 qua MVP]\n    MVP --> CS1\n    MVP --> Cases[T041/T042: CS2 và CS3]\n    CS1 --> KPI[T048: KPI]\n    Cases --> KPI\n    KPI --> Delivery[T049–T057: tài liệu, review và bàn giao]\n```\n\n'
    for status in LABELS:
        group=sorted((t for t in tasks if t['status']==status), key=lambda t:(t['priority'],t['id']))
        board+=f"## {LABELS[status]} ({len(group)})\n\n"
        if not group: board+='Chưa có task ở trạng thái này.\n\n';continue
        board+='| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |\n| --- | --- | --- | --- | --- | --- | --- |\n'
        for t in group:
            deps=', '.join(task_link(by_id[x]) for x in t['depends_on']) or '—'
            board+=f"| {task_link(t)} | {t['title']} | {t['priority']} | {t['owner']} | {t['planned_month']} | {', '.join(t['requirements'])} | {deps} |\n"
        board+='\n'
    put('05-ke-hoach/TASKS.md',board)
    output=io.StringIO(); w=csv.writer(output)
    w.writerow(['id','title','status','priority','owner','planned_month','requirements','depends_on','updated','file'])
    for t in tasks:w.writerow([t[k] if not isinstance(t[k],list) else ';'.join(t[k]) for k in ['id','title','status','priority','owner','planned_month','requirements','depends_on','updated','file']])
    put('05-ke-hoach/tasks.csv',output.getvalue())
    put('05-ke-hoach/tasks.json',json.dumps(tasks,ensure_ascii=False,indent=2))
    matrix=title('Ma trận yêu cầu → bằng chứng → task')
    matrix+=f"Có {len(reqs)} yêu cầu đã phân rã. Cột bằng chứng là nhận định lúc nhập 21/11/2026; cột theo dõi tự tính từ task hiện tại. Hai cột không tự thay thế nhau: khi có bằng chứng mới, cập nhật nhận định trong requirements.json. Đường cơ sở S01 còn chờ nhóm/GVHD xác nhận.\n\n"
    matrix+='| ID | Yêu cầu | Mức/phạm vi theo nguồn | Bằng chứng lúc nhập | Theo dõi hiện tại | Task | Căn cứ |\n| --- | --- | --- | --- | --- | --- | --- |\n'
    for r in reqs:
        matrix+=f"| {r['id']} | {r['title']} | {r['scope']} | {r['evidence_at_import']} | {status_for(r,by_id)} | {', '.join(task_link(by_id[x]) for x in r['tasks'])} | {'; '.join(source_link(s['id'],s['section']) for s in r['sources'])} |\n"
    put('01-yeu-cau/MA-TRAN.md',matrix)
    inv=json.loads((BASE/'90-nguon/inventory.json').read_text())
    audit=json.loads((BASE/'90-nguon/hash-audit.json').read_text())
    ac=Counter(a['status'] for a in audit)
    role={'S01':'Đường cơ sở tạm: yêu cầu, 9 sản phẩm, lịch và phân công 7 tháng; cần xác nhận phê duyệt.',
          'S02':'Đề tài chi tiết 6 chương; giữ để đối chiếu lý thuyết/toolkit/case, có phần phạm vi cũ.',
          'S03':'Đề tài bộ công cụ ban đầu; không ghi đè bản cập nhật.',
          'S04':'Hướng dẫn OPSEC lịch sử; cần rà khẳng định và kiểm chứng triển khai.',
          'S05':'Thiết kế plugin/pipeline, scheduler, diff, alert và analyst review; chưa phải sản phẩm đã chạy.',
          'S06':'Thiết kế Dashboard v1.0 tháng 07/2026: FR/NFR, kiến trúc, DB/API, code và số liệu minh họa.',
          'S07':'CS1 EN có phần script/lần chạy tham chiếu đầy hơn; chọn làm tham chiếu tạm.',
          'S08':'CS1 Word, giữ để chỉnh sửa/đối chiếu, có hình nhúng.',
          'S09':'CS1 tiếng Việt chỉ chữ để đọc hiểu, không tự là bản nộp.',
          'S10':'CS1 EN trong evidence; không đồng nhất byte/nội dung với S07.'}
    sources='# Danh mục nguồn và bản gốc\n\n[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Hash audit](KIEM-TRA-HASH.md)\n\n'
    sources+='Nguồn nhập: `/home/wintermouse/Downloads/OSINT-20261121T071251Z-1-001/OSINT`. Bản sao nội bộ giữ đủ 36 tệp, không sửa thư mục Downloads. ID Fxxx theo inventory nhận diện từng tệp; ID Sxx nhận diện 10 tài liệu chính/biến thể.\n\n'
    sources+='**Dữ liệu nội bộ:** bản gốc và bản chuyển có tài khoản/token, gồm ảnh chưa che. Không đưa mặc định vào bộ chia sẻ hoặc ngữ cảnh AI bên ngoài. Dùng phần wiki biên tập và WIKILM cho việc đó. `.gitignore` loại hai thư mục raw/trích xuất khỏi commit thông thường; đây không thay thế rà dữ liệu.\n\n'
    sources+='## Mười tài liệu đã chuyển Markdown\n\n| ID | Bản Markdown | Vai trò / giới hạn |\n| --- | --- | --- |\n'
    for sid,path in sorted(SOURCE_MAP.items()):sources+=f'| {sid} | [{Path(path).stem}]({path}) | {role[sid]} |\n'
    sources+='\nDOCX giữ văn bản/bảng và trích hình nhúng sang assets. PDF trích chữ theo từng trang; đọc PDF gốc cho hình/bố cục. Bản Markdown nguồn mang lỗi trích chữ nếu có, còn các trang kiến thức/case là bản tổng hợp đã biên tập. Các nguồn gần trùng vẫn được giữ riêng.\n\n'
    sources+='## Kiểm kê đủ 36 tệp\n\n| ID | Tệp gốc nội bộ | Loại | Byte |\n| --- | --- | --- | --- |\n'
    for x in inv:sources+=f"| {x['id']} | [{x['path']}](goc/{quote(x['path'])}) | {x['category']} | {x['bytes']} |\n"
    sources+='\n[Inventory CSV](inventory.csv) · [Inventory JSON](inventory.json) · [Manifest tại lúc nhập](import.sha256) · [Số liệu CS1 tính lại](cs1-metrics.json) · [Hash audit JSON](hash-audit.json).\n\nKiểm tra bản sao từ thư mục `90-nguon`: `sha256sum -c import.sha256`. Giá trị hash này bảo đảm đối chiếu với bản nhập, không chứng minh thời điểm thu gốc hoặc tính đúng của kết luận nghiên cứu.\n'
    put('90-nguon/README.md',sources)
    hashdoc='# Kiểm tra manifest bằng chứng CS1\n\n[Trang chủ](../README.md) · [CS1 evidence](../03-case-studies/CS1-EVIDENCE.md) · [Nguồn](README.md)\n\n'
    hashdoc+=f"Manifest lịch sử có {len(audit)} dòng: **{ac['match']} khớp**, **{ac['missing']} thiếu**, **{ac['mismatch']} không khớp** sau ánh xạ. Đây là kết quả cho export được cung cấp, không phải kết luận bằng chứng đã bị can thiệp.\n\n"
    hashdoc+='Đường dẫn lịch sử `case-01/...` đã bị làm phẳng khi export. Script thử theo basename; riêng `post-pastebin` → `post-pastebin.png` và `osinlab353.txt` → `sherlock` được ghi là alias. Khớp hash xác nhận cùng byte dù đổi đường dẫn; alias khác hash chỉ là ứng viên, không được coi cùng artifact.\n\n'
    hashdoc+='`sherlock` không khớp osinlab353.txt. Dòng hash của chính evidence.sha256 cũng không khớp bản manifest hiện có; giữ nguyên bản cũ, không sửa để làm khớp. Tạo manifest ngoài bộ dữ liệu cho lần bàn giao tiếp theo và giải trình ở [T018](../08-tasks/T018.md). [T017](../08-tasks/T017.md) giữ việc khôi phục raw/script/repo.\n\n'
    hashdoc+='`import.sha256` là manifest mới cho 36 bản sao lúc nhập wiki; không được dùng thay giá trị lịch sử để tuyên bố toàn bộ CS1 đã kiểm chứng. `scan_lab.py` được S07 nhắc đến nhưng không có ngay cả trong manifest cũ, nên nằm ngoài con số 33 thiếu.\n\n'
    hashdoc+='| Đường dẫn trong manifest cũ | Kết quả | Tệp đối chiếu trong export | Cách ánh xạ |\n| --- | --- | --- | --- |\n'
    for a in audit:
        links=', '.join(f'[{p}](goc/{quote(p)})' for p in a['candidates']) or 'Không có'
        label={'match':'Khớp','missing':'Thiếu','mismatch':'Không khớp'}[a['status']]
        hashdoc+=f"| `{a['original_path']}` | {label} | {links} | {a['mapping']} |\n"
    put('90-nguon/KIEM-TRA-HASH.md',hashdoc)
    evidence='# CS1 — Bản đồ bằng chứng và tệp thiếu\n\n[Trang chủ](../README.md) · [CS1](CS1.md) · [Hash audit](../90-nguon/KIEM-TRA-HASH.md)\n\n'
    evidence+='Đường dẫn trong báo cáo khác đường dẫn export. Bảng dưới ánh xạ theo tên và kiểm tra hash khi có; chỉ coi ứng viên là cùng bản gốc nếu hash khớp. Ảnh screenshot không thay thế raw JSON/script cho việc tái lập. Không tự dựng lại cây case-01 rồi đánh dấu gói gốc đã đủ.\n\n'
    evidence+='| Artifact được nhắc trong báo cáo | Tệp đang có | Mức kiểm chứng / việc cần làm |\n| --- | --- | --- |\n'
    mappings=[
     ('01_setup/lab.env','pic_evident_CS1/lab.env','Hash khớp; file mồi giả, chưa chứng minh môi trường triển khai.'),
     ('01_setup/identity.md','pic_evident_CS1/identity.md','Hash khớp; username cần đối chiếu, có token nội bộ.'),
     ('01_setup/canary.md','pic_evident_CS1/canary.md','Hash khớp; chỉ là ghi chú setup.'),
     ('01_setup/duckdns_dig.txt','pic_evident_CS1/duckdns_dig.txt','Hash khớp; chỉ một địa chỉ, không có timestamp trong tệp.'),
     ('account-pastebin.png / account-proton-email.png','pic_evident_CS1/account-pastebin.png','Cả hai ảnh hiện có, hash khớp từng mục trong manifest.'),
     ('alert-Canary.png','pic_evident_CS1/alert-Canary.png','Hash khớp; alert thử setup, ngoài bộ 50 alert.'),
     ('fake-data.png','pic_evident_CS1/fake-data.png','Hash khớp; minh họa file mồi Pastebin.'),
     ('post-pastebin','pic_evident_CS1/post-pastebin.png','Alias đổi đuôi, hash khớp; có căn cứ cùng byte.'),
     ('02_seeding/lab.env-logs.json và lab.env.sha256',None,'Thiếu; lấy lại từ lab nếu còn.'),
     ('03_detection/gist_repo/config.env và .git/*',None,'Thiếu; không dùng lab.env Pastebin thay Gist vì key khác.'),
     ('03_detection/gitleaks_report.json',None,'Thiếu; có screenshot gitleaksRp.png khớp hash.'),
     ('03_detection/scan_log_2026-11-07_14-27-22.json',None,'Thiếu; có scan_log.png khớp hash.'),
     ('03_detection/scan_lab.py',None,'S07 bổ sung tên script; export không có và manifest cũ không liệt kê.'),
     ('03_detection/osinlab353.txt','pic_evident_CS1/sherlock','Transcript ứng viên chứa 44 hit nhưng hash khác; không đồng nhất.'),
     ('04_analysis/sherlock.png','pic_evident_CS1/sherlock.png','Hash khớp; căn cứ ảnh cho lần chạy.'),
     ('04_analysis/canary_alerts.csv','pic_evident_CS1/canary_alerts.csv','Hash khớp; đã tính lại 50 dòng, 41 IP.'),
     ('04_analysis/canary_alerts_map.png','pic_evident_CS1/canary_alerts_map.png','Hash khớp; hình trực quan theo dữ liệu nguồn.'),
     ('evidence.sha256','pic_evident_CS1/evidence.sha256','Hiện có; tự chứa một dòng hash của chính nó không khớp.'),
     ('duck-dns.png / duck-dns-redacted.png','pic_evident_CS1/duck-dns-redacted.png','Cả hai hiện có; không nằm trong manifest cũ. Bản không che chứa token.'),
     ('create_token_canary.png','pic_evident_CS1/create_token_canary.png','Hiện có; không nằm trong manifest cũ.'),
     ('graph.png','pic_evident_CS1/graph.png','Hiện có; không nằm trong manifest cũ; cần sửa diễn giải.'),
     ('tree_structure.txt','pic_evident_CS1/tree_structure.txt','Hiện có; mô tả cây lab nhưng không chứng minh đủ tệp.'),
     ('pic-osint-tools_CS1/*.png',None,'Có 5 ảnh thử Amass/HackerTarget/Shodan/Shodan CT/VT; xem inventory, không phải raw CS2 hoàn chỉnh.'),
    ]
    for old,current,note in mappings:
        link=f'[{Path(current).name}](../90-nguon/goc/{quote(current)})' if current else 'Xem ghi chú'
        evidence+=f'| `{old}` | {link} | {note} |\n'
    evidence+='\nĐọc [inventory](../90-nguon/README.md) để mở đầy đủ tất cả ảnh/tệp. Dữ liệu này là nội bộ; không tự đưa hình chưa che vào gói nộp.\n'
    put('03-case-studies/CS1-EVIDENCE.md',evidence)
    home='# OSINT WikiHub\n\n**Nghiên cứu và Xây dựng Hệ thống Tự động hóa OSINT phục vụ Quản lý Bề mặt Tấn công và Điều tra Mối đe dọa.**\n\n'
    home+=f'Từ {len(inv)} tệp nguồn: {len(SOURCE_MAP)} tài liệu/biến thể chuyển Markdown, {len(reqs)} yêu cầu và {len(tasks)} đầu việc. Mốc kiểm kê ban đầu 21/11/2026; đường cơ sở tạm theo đề cương S01 (09/2026–03/2027), chờ nhóm/GVHD xác nhận.\n\n'
    home+=f"**Bảng việc hiện tại:** {counts['done']} đã làm theo report/sản phẩm · {counts['verify']} cần xác minh · {counts['todo']} cần làm · {counts['doing']} đang làm · {counts['blocked']} đang chờ · {counts['deferred']} đã hoãn. Đây là số task, không phải tỷ lệ hoàn thành khóa luận.\n\n"
    home+='[Mở bảng việc / TODO](05-ke-hoach/TASKS.md) · [Ma trận yêu cầu](01-yeu-cau/MA-TRAN.md) · [Roadmap](05-ke-hoach/ROADMAP.md) · [Cách cập nhật](00-dieu-hanh/HUONG-DAN.md) · [Gói WikiLM](WIKILM.md)\n\n'
    home+='## Đã hoàn thành theo report CS1\n\nMục 10 của các report ghi xong: **môi trường/danh tính/mồi → đặt mồi → phát hiện → thu Canary → graph → báo cáo**. Pivot danh tính cũng đã thực hiện theo §5.2. [Mở bảng chi tiết đã làm và nguồn dẫn](04-bao-cao/DA-HOAN-THANH.md). Các việc kiểm tra/bổ sung hồ sơ được theo dõi riêng.\n\n'
    home+='## Tình trạng project từ bộ tài liệu\n\n| Nhánh | Đã có | Còn cần |\n| --- | --- | --- |\n| Phạm vi và kế hoạch | Đề cương, lịch và phân công; đề tài 6 chương | Chốt baseline, ROE, ownership và phạm vi platform |\n| Lab/OPSEC | Đã dựng Kali VM, bật Proton VPN lúc setup và tạo danh tính/mồi theo report | Kiểm chứng cấu hình cô lập, OPSEC đầy đủ, snapshot và tái lập |\n| Bộ công cụ | Đã chạy Gitleaks/dork/Sherlock cho CS1, có ảnh thử và phân loại công cụ | Catalog >40, đánh giá khoảng 15, tích hợp 5–15 cuối kỳ |\n| CS1 | Đã thực nghiệm, pivot, thu 50 alert/41 IP, tạo graph và báo cáo EN/VI | Bổ sung raw/script/repo vào export, rà hash/graph/identity/timezone và đối chiếu MVP |\n| CS2/CS3 | Kịch bản và kế hoạch | Chưa có report kết quả thực hiện |\n| Platform | Đã chạy script scan_lab.py riêng cho CS1 theo S07; có tài liệu thiết kế platform | Chưa có report xác nhận MVP 2–3 tools/DB, UI/report, confidence và scheduler đã xong |\n| Bàn giao | Báo cáo CS1 và danh mục 9 sản phẩm | Báo cáo cuối, ba playbook, KPI, slide và review |\n\n'
    home+='## Ưu tiên bắt đầu\n\n'
    for tid in ['T001','T002','T003','T017','T018','T019','T016','T020','T028','T029']:
        t=by_id[tid]
        if t['status'] not in ('done','deferred'): home+=f"- [ ] [{tid}]({t['file']}) — {t['title']}.\n"
    home+='\n## Bản đồ wiki\n\n| Khu vực | Trang chính |\n| --- | --- |\n| Điều hành | [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md), [Phạm vi/quyết định](00-dieu-hanh/PHAM-VI-VA-QUYET-DINH.md), [Chất lượng dữ liệu](00-dieu-hanh/CHAT-LUONG-DU-LIEU.md) |\n| Yêu cầu | [48 yêu cầu và liên kết task](01-yeu-cau/MA-TRAN.md) |\n| Kiến thức | [OSINT/phương pháp](02-kien-thuc/OSINT-VA-PHUONG-PHAP.md), [Lab/OPSEC](02-kien-thuc/LAB-OPSEC-VA-BANG-CHUNG.md), [Toolkit](02-kien-thuc/BO-CONG-CU.md), [Pivot](02-kien-thuc/PIVOT-VA-DO-TIN-CAY.md), [Kiến trúc](02-kien-thuc/KIEN-TRUC-PLATFORM.md), [KPI](02-kien-thuc/KPI-VA-THUC-NGHIEM.md), [Vận hành](02-kien-thuc/VAN-HANH-DOANH-NGHIEP.md) |\n| Case study | [CS1](03-case-studies/CS1.md), [CS1 evidence](03-case-studies/CS1-EVIDENCE.md), [CS2](03-case-studies/CS2.md), [CS3](03-case-studies/CS3.md) |\n| Báo cáo | [Phiên bản](04-bao-cao/PHIEN-BAN.md), [9 sản phẩm bàn giao](04-bao-cao/SAN-PHAM-BAN-GIAO.md) |\n| Kế hoạch | [Task board](05-ke-hoach/TASKS.md), [Roadmap](05-ke-hoach/ROADMAP.md), [CSV](05-ke-hoach/tasks.csv), [JSON](05-ke-hoach/tasks.json) |\n| Mẫu | [Task](06-templates/TASK.md), [ROE](06-templates/ROE.md), [Case](06-templates/CASE-STUDY.md), [Đánh giá tool](06-templates/DANH-GIA-CONG-CU.md), [Báo cáo](06-templates/BAO-CAO.md), [Nhật ký](06-templates/NHAT-KY.md) |\n| Nhật ký | [Đợt hệ thống hóa 21/11](07-nhat-ky/2026-11-21-KHOI-TAO.md) |\n| Nguồn | [36 tệp + 10 bản Markdown](90-nguon/README.md), [Hash audit](90-nguon/KIEM-TRA-HASH.md) |\n\n'
    home+='## Cập nhật hằng ngày\n\nMở task trong `08-tasks/`, nhận owner, chuyển `status`, đánh dấu tiêu chí và ghi artifact. Sau đó chạy:\n\n```bash\npython3 scripts/refresh_hub.py\npython3 scripts/validate_hub.py\n```\n\nCác nguồn gốc chứa token/tài khoản; dùng wiki biên tập và WIKILM cho đọc/chia sẻ ngữ cảnh, rà lại trước khi công bố. [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md) giải thích trạng thái và cách xác minh.\n'
    put('README.md',home)
    selected=['00-dieu-hanh/PHAM-VI-VA-QUYET-DINH.md','00-dieu-hanh/CHAT-LUONG-DU-LIEU.md','01-yeu-cau/MA-TRAN.md',
              '02-kien-thuc/OSINT-VA-PHUONG-PHAP.md','02-kien-thuc/LAB-OPSEC-VA-BANG-CHUNG.md','02-kien-thuc/BO-CONG-CU.md',
              '02-kien-thuc/PIVOT-VA-DO-TIN-CAY.md','02-kien-thuc/KIEN-TRUC-PLATFORM.md','02-kien-thuc/KPI-VA-THUC-NGHIEM.md',
              '02-kien-thuc/VAN-HANH-DOANH-NGHIEP.md','03-case-studies/CS1.md','03-case-studies/CS1-EVIDENCE.md','03-case-studies/CS2.md','03-case-studies/CS3.md',
              '04-bao-cao/DA-HOAN-THANH.md','04-bao-cao/PHIEN-BAN.md','04-bao-cao/SAN-PHAM-BAN-GIAO.md','05-ke-hoach/ROADMAP.md','05-ke-hoach/TASKS.md']
    context='# OSINT WikiLM — Gói ngữ cảnh project\n\n[WikiHub](README.md) · [Task board](05-ke-hoach/TASKS.md)\n\n'
    context+='Tổng hợp từ các trang biên tập nội bộ, không chứa raw/ảnh/token gốc. Mốc kiểm kê 21/11/2026; trạng thái lấy từ file task lúc chạy refresh. Nội dung gồm yêu cầu, giới hạn bằng chứng, kiến thức, các case, deliverable và backlog.\n\n'
    context+='Khi hỏi đáp: phân biệt yêu cầu/thiết kế/kết quả; dẫn Sxx và mục hoặc task ID; ghi nhận kết quả Done/Complete trong report là đã làm theo report, tách việc bổ sung raw/kiểm tra/sửa báo cáo thành follow-up riêng; không suy đã xong từ kế hoạch; “chưa thấy” chỉ giới hạn export; không quy IP resolver thành actor; 2/44 là hit được xác nhận của lab, chưa là precision tổng quát. S01 là baseline tạm, chưa xác nhận phê duyệt. Không tự điền owner, deadline hoặc dữ liệu thiếu. Với chi tiết task đọc file tương ứng; với nguyên văn nguồn, người dùng chủ động chọn tài liệu đã rà phù hợp.\n\n'
    context+='Gói này phải được rà lại nếu nhóm thêm dữ liệu mới; không mặc định nạp thư mục nguồn private vào AI bên ngoài. Các liên kết trỏ raw chỉ là tham chiếu, raw không được ghép trong file này.\n\n'
    for name in selected:
        content=(BASE/name).read_text()
        def rebase(match):
            label,url=match.groups()
            if re.match(r'^[a-zA-Z][\w+.-]*:',url) or url.startswith('#'): return match[0]
            return f'[{label}]({posixpath.normpath(posixpath.join(posixpath.dirname(name),url))})'
        content=re.sub(r'\[([^\]]+)\]\(([^\s)]+)\)',rebase,content)
        context+=f'\n---\n\nTài liệu: `{name}`\n\n{content}'
    put('WIKILM.md',context)
    print(json.dumps({'tasks':len(tasks),'requirements':len(reqs),'status':dict(counts),'sources':len(inv),'context_characters':len(context)},ensure_ascii=False,indent=2))

if __name__=='__main__': main()
