# Danh mục nguồn và bản gốc

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Hash audit](KIEM-TRA-HASH.md)

Nguồn nhập: `/home/wintermouse/Downloads/OSINT-20261121T071251Z-1-001/OSINT`. Bản sao nội bộ giữ đủ 36 tệp, không sửa thư mục Downloads. ID Fxxx theo inventory nhận diện từng tệp; ID Sxx nhận diện 10 tài liệu chính/biến thể.

**Dữ liệu nội bộ:** bản gốc và bản chuyển có tài khoản/token, gồm ảnh chưa che. Không đưa mặc định vào bộ chia sẻ hoặc ngữ cảnh AI bên ngoài. Dùng phần wiki biên tập và WIKILM cho việc đó. `.gitignore` loại hai thư mục raw/trích xuất khỏi commit thông thường; đây không thay thế rà dữ liệu.

## Mười tài liệu đã chuyển Markdown

| ID | Bản Markdown | Vai trò / giới hạn |
| --- | --- | --- |
| S01 | [S01-de-cuong](trich-xuat/S01-de-cuong.md) | Đường cơ sở tạm: yêu cầu, 9 sản phẩm, lịch và phân công 7 tháng; cần xác nhận phê duyệt. |
| S02 | [S02-de-tai](trich-xuat/S02-de-tai.md) | Đề tài chi tiết 6 chương; giữ để đối chiếu lý thuyết/toolkit/case, có phần phạm vi cũ. |
| S03 | [S03-nghien-cuu](trich-xuat/S03-nghien-cuu.md) | Đề tài bộ công cụ ban đầu; không ghi đè bản cập nhật. |
| S04 | [S04-opsec](trich-xuat/S04-opsec.md) | Hướng dẫn OPSEC lịch sử; cần rà khẳng định và kiểm chứng triển khai. |
| S05 | [S05-quy-trinh-doanh-nghiep](trich-xuat/S05-quy-trinh-doanh-nghiep.md) | Thiết kế plugin/pipeline, scheduler, diff, alert và analyst review; chưa phải sản phẩm đã chạy. |
| S06 | [S06-dashboard](trich-xuat/S06-dashboard.md) | Thiết kế Dashboard v1.0 tháng 07/2026: FR/NFR, kiến trúc, DB/API, code và số liệu minh họa. |
| S07 | [S07-cs1-en-cap-nhat](trich-xuat/S07-cs1-en-cap-nhat.md) | CS1 EN có phần script/lần chạy tham chiếu đầy hơn; chọn làm tham chiếu tạm. |
| S08 | [S08-cs1-en-docx](trich-xuat/S08-cs1-en-docx.md) | CS1 Word, giữ để chỉnh sửa/đối chiếu, có hình nhúng. |
| S09 | [S09-cs1-vi](trich-xuat/S09-cs1-vi.md) | CS1 tiếng Việt chỉ chữ để đọc hiểu, không tự là bản nộp. |
| S10 | [S10-cs1-en-trong-evidence](trich-xuat/S10-cs1-en-trong-evidence.md) | CS1 EN trong evidence; không đồng nhất byte/nội dung với S07. |

DOCX giữ văn bản/bảng và trích hình nhúng sang assets. PDF trích chữ theo từng trang; đọc PDF gốc cho hình/bố cục. Bản Markdown nguồn mang lỗi trích chữ nếu có, còn các trang kiến thức/case là bản tổng hợp đã biên tập. Các nguồn gần trùng vẫn được giữ riêng.

## Kiểm kê đủ 36 tệp

| ID | Tệp gốc nội bộ | Loại | Byte |
| --- | --- | --- | --- |
| F001 | [Báo cáo Case Study 1 Điều tra rò rỉ dữ liệu mô phỏng (OSINT-LAB-CS1).pdf](goc/B%C3%A1o%20c%C3%A1o%20Case%20Study%201%20%C4%90i%E1%BB%81u%20tra%20r%C3%B2%20r%E1%BB%89%20d%E1%BB%AF%20li%E1%BB%87u%20m%C3%B4%20ph%E1%BB%8Fng%20%28OSINT-LAB-CS1%29.pdf) | document | 407991 |
| F002 | [Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1) (1).pdf](goc/Case%20Study%201%20Report%20Simulated%20Data%20Leak%20Investigation%20%28OSINT-LAB-CS1%29%20%281%29.pdf) | document | 2873344 |
| F003 | [Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1).docx](goc/Case%20Study%201%20Report%20Simulated%20Data%20Leak%20Investigation%20%28OSINT-LAB-CS1%29.docx) | document | 2656209 |
| F004 | [DeTai_OSINT.md](goc/DeTai_OSINT.md) | document | 17493 |
| F005 | [Huong_dan_xay_dung_OSINT_Dashboard.docx](goc/Huong_dan_xay_dung_OSINT_Dashboard.docx) | document | 429319 |
| F006 | [NghienCuuOSINT.docx](goc/NghienCuuOSINT.docx) | document | 30234 |
| F007 | [OPSEC.md](goc/OPSEC.md) | document | 9530 |
| F008 | [OSINT_DeCuong.pdf](goc/OSINT_DeCuong.pdf) | document | 136409 |
| F009 | [QuyTrinh_DoanhNghiep.md](goc/QuyTrinh_DoanhNghiep.md) | document | 5999 |
| F010 | [pic-osint-tools_CS1/amass_test.png](goc/pic-osint-tools_CS1/amass_test.png) | image | 101951 |
| F011 | [pic-osint-tools_CS1/hackertarget.png](goc/pic-osint-tools_CS1/hackertarget.png) | image | 256790 |
| F012 | [pic-osint-tools_CS1/shodan.png](goc/pic-osint-tools_CS1/shodan.png) | image | 124782 |
| F013 | [pic-osint-tools_CS1/shodanct.png](goc/pic-osint-tools_CS1/shodanct.png) | image | 246050 |
| F014 | [pic-osint-tools_CS1/virustotal.png](goc/pic-osint-tools_CS1/virustotal.png) | image | 169206 |
| F015 | [pic_evident_CS1/Case Study 1 Report Simulated Data Leak Investigation (OSINT-LAB-CS1).pdf](goc/pic_evident_CS1/Case%20Study%201%20Report%20Simulated%20Data%20Leak%20Investigation%20%28OSINT-LAB-CS1%29.pdf) | document | 2869902 |
| F016 | [pic_evident_CS1/account-pastebin.png](goc/pic_evident_CS1/account-pastebin.png) | image | 91210 |
| F017 | [pic_evident_CS1/account-proton-email.png](goc/pic_evident_CS1/account-proton-email.png) | image | 70450 |
| F018 | [pic_evident_CS1/alert-Canary.png](goc/pic_evident_CS1/alert-Canary.png) | image | 80132 |
| F019 | [pic_evident_CS1/canary.md](goc/pic_evident_CS1/canary.md) | evidence | 186 |
| F020 | [pic_evident_CS1/canary_alerts.csv](goc/pic_evident_CS1/canary_alerts.csv) | evidence | 21068 |
| F021 | [pic_evident_CS1/canary_alerts_map.png](goc/pic_evident_CS1/canary_alerts_map.png) | image | 460692 |
| F022 | [pic_evident_CS1/create_token_canary.png](goc/pic_evident_CS1/create_token_canary.png) | image | 236870 |
| F023 | [pic_evident_CS1/duck-dns-redacted.png](goc/pic_evident_CS1/duck-dns-redacted.png) | image | 95540 |
| F024 | [pic_evident_CS1/duck-dns.png](goc/pic_evident_CS1/duck-dns.png) | image | 111204 |
| F025 | [pic_evident_CS1/duckdns_dig.txt](goc/pic_evident_CS1/duckdns_dig.txt) | evidence | 14 |
| F026 | [pic_evident_CS1/evidence.sha256](goc/pic_evident_CS1/evidence.sha256) | evidence | 5794 |
| F027 | [pic_evident_CS1/fake-data.png](goc/pic_evident_CS1/fake-data.png) | image | 66096 |
| F028 | [pic_evident_CS1/gitleaksRp.png](goc/pic_evident_CS1/gitleaksRp.png) | image | 118396 |
| F029 | [pic_evident_CS1/graph.png](goc/pic_evident_CS1/graph.png) | image | 795072 |
| F030 | [pic_evident_CS1/identity.md](goc/pic_evident_CS1/identity.md) | evidence | 344 |
| F031 | [pic_evident_CS1/lab.env](goc/pic_evident_CS1/lab.env) | evidence | 323 |
| F032 | [pic_evident_CS1/post-pastebin.png](goc/pic_evident_CS1/post-pastebin.png) | image | 106878 |
| F033 | [pic_evident_CS1/scan_log.png](goc/pic_evident_CS1/scan_log.png) | image | 180538 |
| F034 | [pic_evident_CS1/sherlock](goc/pic_evident_CS1/sherlock) | evidence | 2993 |
| F035 | [pic_evident_CS1/sherlock.png](goc/pic_evident_CS1/sherlock.png) | image | 346050 |
| F036 | [pic_evident_CS1/tree_structure.txt](goc/pic_evident_CS1/tree_structure.txt) | evidence | 1041 |

[Inventory CSV](inventory.csv) · [Inventory JSON](inventory.json) · [Manifest tại lúc nhập](import.sha256) · [Số liệu CS1 tính lại](cs1-metrics.json) · [Hash audit JSON](hash-audit.json).

Kiểm tra bản sao từ thư mục `90-nguon`: `sha256sum -c import.sha256`. Giá trị hash này bảo đảm đối chiếu với bản nhập, không chứng minh thời điểm thu gốc hoặc tính đúng của kết luận nghiên cứu.
