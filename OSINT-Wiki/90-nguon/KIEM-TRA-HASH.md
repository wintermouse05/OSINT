# Kiểm tra manifest bằng chứng CS1

[Trang chủ](../README.md) · [CS1 evidence](../03-case-studies/CS1-EVIDENCE.md) · [Nguồn](README.md)

Manifest lịch sử có 49 dòng: **14 khớp**, **33 thiếu**, **2 không khớp** sau ánh xạ. Đây là kết quả cho export được cung cấp, không phải kết luận bằng chứng đã bị can thiệp.

Đường dẫn lịch sử `case-01/...` đã bị làm phẳng khi export. Script thử theo basename; riêng `post-pastebin` → `post-pastebin.png` và `osinlab353.txt` → `sherlock` được ghi là alias. Khớp hash xác nhận cùng byte dù đổi đường dẫn; alias khác hash chỉ là ứng viên, không được coi cùng artifact.

`sherlock` không khớp osinlab353.txt. Dòng hash của chính evidence.sha256 cũng không khớp bản manifest hiện có; giữ nguyên bản cũ, không sửa để làm khớp. Tạo manifest ngoài bộ dữ liệu cho lần bàn giao tiếp theo và giải trình ở [T018](../08-tasks/T018.md). [T017](../08-tasks/T017.md) giữ việc khôi phục raw/script/repo.

`import.sha256` là manifest mới cho 36 bản sao lúc nhập wiki; không được dùng thay giá trị lịch sử để tuyên bố toàn bộ CS1 đã kiểm chứng. `scan_lab.py` được S07 nhắc đến nhưng không có ngay cả trong manifest cũ, nên nằm ngoài con số 33 thiếu.

| Đường dẫn trong manifest cũ | Kết quả | Tệp đối chiếu trong export | Cách ánh xạ |
| --- | --- | --- | --- |
| `case-01/03_detection/gist_repo/config.env` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/objects/pack/pack-89f19630fe986662c5988ad92423de2fbd8fb6d1.rev` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/objects/pack/pack-89f19630fe986662c5988ad92423de2fbd8fb6d1.pack` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/objects/pack/pack-89f19630fe986662c5988ad92423de2fbd8fb6d1.idx` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/packed-refs` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/index` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/config` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/description` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/logs/refs/heads/main` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/logs/refs/remotes/origin/HEAD` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/logs/HEAD` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/info/exclude` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/refs/heads/main` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/refs/remotes/origin/HEAD` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/commit-msg.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-commit.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/update.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/sendemail-validate.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-applypatch.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-receive.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/prepare-commit-msg.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/post-update.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/fsmonitor-watchman.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-rebase.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-merge-commit.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/applypatch-msg.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/pre-push.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/hooks/push-to-checkout.sample` | Thiếu | Không có | basename |
| `case-01/03_detection/gist_repo/.git/HEAD` | Thiếu | Không có | basename |
| `case-01/03_detection/gitleaks_report.json` | Thiếu | Không có | basename |
| `case-01/03_detection/osinlab353.txt` | Không khớp | [pic_evident_CS1/sherlock](goc/pic_evident_CS1/sherlock) | alias |
| `case-01/03_detection/scan_log_2026-11-07_14-27-22.json` | Thiếu | Không có | basename |
| `case-01/03_detection/screenshots/scan_log.png` | Khớp | [pic_evident_CS1/scan_log.png](goc/pic_evident_CS1/scan_log.png) | basename |
| `case-01/03_detection/screenshots/gitleaksRp.png` | Khớp | [pic_evident_CS1/gitleaksRp.png](goc/pic_evident_CS1/gitleaksRp.png) | basename |
| `case-01/04_analysis/canary_alerts_map.png` | Khớp | [pic_evident_CS1/canary_alerts_map.png](goc/pic_evident_CS1/canary_alerts_map.png) | basename |
| `case-01/04_analysis/canary_alerts.csv` | Khớp | [pic_evident_CS1/canary_alerts.csv](goc/pic_evident_CS1/canary_alerts.csv) | basename |
| `case-01/04_analysis/sherlock.png` | Khớp | [pic_evident_CS1/sherlock.png](goc/pic_evident_CS1/sherlock.png) | basename |
| `case-01/02_seeding/lab.env-logs.json` | Thiếu | Không có | basename |
| `case-01/02_seeding/lab.env.sha256` | Thiếu | Không có | basename |
| `case-01/02_seeding/screenshort/post-pastebin` | Khớp | [pic_evident_CS1/post-pastebin.png](goc/pic_evident_CS1/post-pastebin.png) | alias |
| `case-01/evidence.sha256` | Không khớp | [pic_evident_CS1/evidence.sha256](goc/pic_evident_CS1/evidence.sha256) | basename |
| `case-01/01_setup/canary.md` | Khớp | [pic_evident_CS1/canary.md](goc/pic_evident_CS1/canary.md) | basename |
| `case-01/01_setup/lab.env` | Khớp | [pic_evident_CS1/lab.env](goc/pic_evident_CS1/lab.env) | basename |
| `case-01/01_setup/duckdns_dig.txt` | Khớp | [pic_evident_CS1/duckdns_dig.txt](goc/pic_evident_CS1/duckdns_dig.txt) | basename |
| `case-01/01_setup/screenshots/alert-Canary.png` | Khớp | [pic_evident_CS1/alert-Canary.png](goc/pic_evident_CS1/alert-Canary.png) | basename |
| `case-01/01_setup/screenshots/account-proton-email.png` | Khớp | [pic_evident_CS1/account-proton-email.png](goc/pic_evident_CS1/account-proton-email.png) | basename |
| `case-01/01_setup/screenshots/fake-data.png` | Khớp | [pic_evident_CS1/fake-data.png](goc/pic_evident_CS1/fake-data.png) | basename |
| `case-01/01_setup/screenshots/account-pastebin.png` | Khớp | [pic_evident_CS1/account-pastebin.png](goc/pic_evident_CS1/account-pastebin.png) | basename |
| `case-01/01_setup/identity.md` | Khớp | [pic_evident_CS1/identity.md](goc/pic_evident_CS1/identity.md) | basename |
