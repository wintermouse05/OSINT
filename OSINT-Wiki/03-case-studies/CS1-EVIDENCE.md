# CS1 — Bản đồ bằng chứng và tệp thiếu

[Trang chủ](../README.md) · [CS1](CS1.md) · [Hash audit](../90-nguon/KIEM-TRA-HASH.md)

Đường dẫn trong báo cáo khác đường dẫn export. Bảng dưới ánh xạ theo tên và kiểm tra hash khi có; chỉ coi ứng viên là cùng bản gốc nếu hash khớp. Ảnh screenshot không thay thế raw JSON/script cho việc tái lập. Không tự dựng lại cây case-01 rồi đánh dấu gói gốc đã đủ.

| Artifact được nhắc trong báo cáo | Tệp đang có | Mức kiểm chứng / việc cần làm |
| --- | --- | --- |
| `01_setup/lab.env` | [lab.env](../90-nguon/goc/pic_evident_CS1/lab.env) | Hash khớp; file mồi giả, chưa chứng minh môi trường triển khai. |
| `01_setup/identity.md` | [identity.md](../90-nguon/goc/pic_evident_CS1/identity.md) | Hash khớp; username cần đối chiếu, có token nội bộ. |
| `01_setup/canary.md` | [canary.md](../90-nguon/goc/pic_evident_CS1/canary.md) | Hash khớp; chỉ là ghi chú setup. |
| `01_setup/duckdns_dig.txt` | [duckdns_dig.txt](../90-nguon/goc/pic_evident_CS1/duckdns_dig.txt) | Hash khớp; chỉ một địa chỉ, không có timestamp trong tệp. |
| `account-pastebin.png / account-proton-email.png` | [account-pastebin.png](../90-nguon/goc/pic_evident_CS1/account-pastebin.png) | Cả hai ảnh hiện có, hash khớp từng mục trong manifest. |
| `alert-Canary.png` | [alert-Canary.png](../90-nguon/goc/pic_evident_CS1/alert-Canary.png) | Hash khớp; alert thử setup, ngoài bộ 50 alert. |
| `fake-data.png` | [fake-data.png](../90-nguon/goc/pic_evident_CS1/fake-data.png) | Hash khớp; minh họa file mồi Pastebin. |
| `post-pastebin` | [post-pastebin.png](../90-nguon/goc/pic_evident_CS1/post-pastebin.png) | Alias đổi đuôi, hash khớp; có căn cứ cùng byte. |
| `02_seeding/lab.env-logs.json và lab.env.sha256` | Xem ghi chú | Thiếu; lấy lại từ lab nếu còn. |
| `03_detection/gist_repo/config.env và .git/*` | Xem ghi chú | Thiếu; không dùng lab.env Pastebin thay Gist vì key khác. |
| `03_detection/gitleaks_report.json` | Xem ghi chú | Thiếu; có screenshot gitleaksRp.png khớp hash. |
| `03_detection/scan_log_2026-11-07_14-27-22.json` | Xem ghi chú | Thiếu; có scan_log.png khớp hash. |
| `03_detection/scan_lab.py` | Xem ghi chú | S07 bổ sung tên script; export không có và manifest cũ không liệt kê. |
| `03_detection/osinlab353.txt` | [sherlock](../90-nguon/goc/pic_evident_CS1/sherlock) | Transcript ứng viên chứa 44 hit nhưng hash khác; không đồng nhất. |
| `04_analysis/sherlock.png` | [sherlock.png](../90-nguon/goc/pic_evident_CS1/sherlock.png) | Hash khớp; căn cứ ảnh cho lần chạy. |
| `04_analysis/canary_alerts.csv` | [canary_alerts.csv](../90-nguon/goc/pic_evident_CS1/canary_alerts.csv) | Hash khớp; đã tính lại 50 dòng, 41 IP. |
| `04_analysis/canary_alerts_map.png` | [canary_alerts_map.png](../90-nguon/goc/pic_evident_CS1/canary_alerts_map.png) | Hash khớp; hình trực quan theo dữ liệu nguồn. |
| `evidence.sha256` | [evidence.sha256](../90-nguon/goc/pic_evident_CS1/evidence.sha256) | Hiện có; tự chứa một dòng hash của chính nó không khớp. |
| `duck-dns.png / duck-dns-redacted.png` | [duck-dns-redacted.png](../90-nguon/goc/pic_evident_CS1/duck-dns-redacted.png) | Cả hai hiện có; không nằm trong manifest cũ. Bản không che chứa token. |
| `create_token_canary.png` | [create_token_canary.png](../90-nguon/goc/pic_evident_CS1/create_token_canary.png) | Hiện có; không nằm trong manifest cũ. |
| `graph.png` | [graph.png](../90-nguon/goc/pic_evident_CS1/graph.png) | Hiện có; không nằm trong manifest cũ; cần sửa diễn giải. |
| `tree_structure.txt` | [tree_structure.txt](../90-nguon/goc/pic_evident_CS1/tree_structure.txt) | Hiện có; mô tả cây lab nhưng không chứng minh đủ tệp. |
| `pic-osint-tools_CS1/*.png` | Xem ghi chú | Có 5 ảnh thử Amass/HackerTarget/Shodan/Shodan CT/VT; xem inventory, không phải raw CS2 hoàn chỉnh. |

Đọc [inventory](../90-nguon/README.md) để mở đầy đủ tất cả ảnh/tệp. Dữ liệu này là nội bộ; không tự đưa hình chưa che vào gói nộp.
