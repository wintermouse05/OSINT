# Những việc đã hoàn thành theo các report

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [CS1 (Wiki)](../03-case-studies/CS1.md) · [CS1 Báo cáo Điều tra (Deliverables)](../../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md)

Đọc lại ngày 21/11/2026. Căn cứ là **kết quả thực hiện và mục 10 “Progress Status and Next Steps”**, thay vì chỉ xét tệp raw có đủ trong export hay chưa. Báo cáo chốt dữ liệu CS1 đến 11/11/2026; đây không phải ngày nghiệm thu khóa luận.

## Sáu nhóm việc được report xác nhận đã xong

| Nhóm công việc trong mục 10 | Trạng thái report | Task ghi nhận |
| --- | --- | --- |
| Môi trường, danh tính lab, dữ liệu mồi | Done | [T010](../08-tasks/T010.md) |
| Đặt mồi Pastebin và Gist | Done | [T011](../08-tasks/T011.md) |
| Phát hiện bằng Gitleaks, dork, Sherlock | Done | [T012](../08-tasks/T012.md), [T058 — pivot](../08-tasks/T058.md) |
| Thu thập dữ liệu Canarytoken | Done to 11 Nov 2026 | [T014](../08-tasks/T014.md) |
| Sơ đồ phân tích liên kết | Done | [T059](../08-tasks/T059.md) |
| Báo cáo | Complete | [T015](../08-tasks/T015.md) |

Căn cứ đối chiếu: [S07 §10, trang 14](../90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md#trang-14), [S08 §10](../90-nguon/trich-xuat/S08-cs1-en-docx.md), [S09 §10, trang 8–9](../90-nguon/trich-xuat/S09-cs1-vi.md#trang-8), [S10 §10, trang 14](../90-nguon/trich-xuat/S10-cs1-en-trong-evidence.md#trang-14). Đây là bốn biến thể của cùng CS1, không phải bốn thí nghiệm độc lập.

## Chi tiết phần đã làm

| Công việc | Kết quả ghi trong report | Căn cứ |
| --- | --- | --- |
| Dựng môi trường | Kali Linux VM và Proton VPN trên host lúc setup | S07 §3, trang 2; §10 |
| Tạo danh tính lab | Email ProtonMail và tài khoản Pastebin/GitHub phục vụ case | S07 §3, trang 2–3 |
| Tạo domain mồi | DuckDNS, kiểm tra phân giải bằng dig | S07 §3, trang 3 |
| Thiết lập tripwire | DNS Canarytoken, mailbox nhận alert, có alert thử | S07 §3, trang 3–5 |
| Tạo dữ liệu giả | File .env với DB/SMTP/key giả và hostname canary; hai bản mồi khác nhau | S07 §3–4, trang 2–6 |
| Đăng mồi | Pastebin ngày 01/11; Gist ngày 07/11/2026 | S07 §4, trang 6–7 |
| Chạy tự động hóa CS1 | scan_lab.py chạy dork và Gitleaks, có lần chạy tham chiếu 07/11; HIBP bị skip | S07 §4, trang 6; §5.4, trang 11 |
| Quét Gist bằng Gitleaks | 1 finding ở config.env dòng 8; metadata commit được dùng để pivot | S07 §5.1, trang 7–8 |
| Chạy Sherlock và đối chiếu | 44 hit; report ghi xác nhận thủ công 2 tài khoản lab | S07 §5.2, trang 8–9 |
| Thu thập và phân tích Canary | 50 alert DNS, 41 IP resolver; phân tích ASN/geo và nhịp lặp | S07 §5.3, trang 9–11; CSV hiện có |
| Tạo graph | graph.png, Figure 1 và phần phân tích liên kết | S07 §6, trang 11–12; §10 |
| Viết báo cáo | Có bản EN, Word, VI; kết luận, khuyến nghị, hạn chế và evidence index | S07 §7–10; S08/S09/S10 |

Báo cáo cũng mô tả đã tạo manifest SHA-256 cho evidence (S07 §3 và Phụ lục A); file này có trong export. Việc đã tạo manifest được ghi nhận, còn kiểm tra độ đầy đủ và giải trình mục lệch hash ở T017/T018.

## Đã làm và phần cần hoàn thiện được theo dõi riêng

| Đã làm | Phần tiếp nối còn mở |
| --- | --- |
| Đã thiết lập Kali/VPN cho CS1 | T004–T006 kiểm tra cấu hình cô lập, OPSEC đầy đủ và snapshot/tái lập |
| Đã chạy pivot và xác nhận tài khoản theo report | T013 bổ sung căn cứ và rà cách gọi 42 hit còn lại |
| Đã tạo graph và báo cáo | T016/T020 chỉnh graph, thống nhất hồ sơ và phiên bản nộp |
| Đã chạy script tự động scan_lab.py cho CS1 | T017 bổ sung script/raw trong gói xuất; T029/T040 xây MVP platform và đối chiếu |
| Đã thu dữ liệu Canary đến 11/11 | T023/T024 là thiết kế đo có đối chứng và kéo dài quan sát |
| Đã tạo manifest/hash | T017/T018/T007 hoàn thiện gói evidence và custody |

Thiếu raw trong export không chuyển một hoạt động được report ghi hoàn thành thành “chưa làm”. Ngược lại, tên một script CS1 không đủ để đánh dấu xong nền tảng Orchestrator có database, plugin và dashboard.

## Những việc chính report ghi còn phải làm

Năm next steps ở §10: [quét raw Pastebin](../08-tasks/T022.md), [token riêng từng kênh + đối chứng](../08-tasks/T023.md), [log thao tác và chuẩn hóa timezone](../08-tasks/T021.md), [kéo dài quan sát](../08-tasks/T024.md), [so sánh Gitleaks/TruffleHog](../08-tasks/T025.md). HIBP được ghi là chưa dùng vì không có API key.

Trong các report được cung cấp chưa có kết quả CS2/CS3, platform MVP/DB/dashboard, đánh giá khoảng 15 công cụ, bộ KPI platform, báo cáo tổng kết và slide. Các mục đó vẫn giữ cần làm/chưa được report xác nhận.
