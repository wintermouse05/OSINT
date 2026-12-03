# OSINT WikiLM — Gói ngữ cảnh project

[WikiHub](README.md) · [Task board](05-ke-hoach/TASKS.md)

Tổng hợp từ các trang biên tập nội bộ, không chứa raw/ảnh/token gốc. Mốc kiểm kê 21/11/2026; trạng thái lấy từ file task lúc chạy refresh. Nội dung gồm yêu cầu, giới hạn bằng chứng, kiến thức, các case, deliverable và backlog.

Khi hỏi đáp: phân biệt yêu cầu/thiết kế/kết quả; dẫn Sxx và mục hoặc task ID; ghi nhận kết quả Done/Complete trong report là đã làm theo report, tách việc bổ sung raw/kiểm tra/sửa báo cáo thành follow-up riêng; không suy đã xong từ kế hoạch; “chưa thấy” chỉ giới hạn export; không quy IP resolver thành actor; 2/44 là hit được xác nhận của lab, chưa là precision tổng quát. S01 là baseline tạm, chưa xác nhận phê duyệt. Không tự điền owner, deadline hoặc dữ liệu thiếu. Với chi tiết task đọc file tương ứng; với nguyên văn nguồn, người dùng chủ động chọn tài liệu đã rà phù hợp.

Gói này phải được rà lại nếu nhóm thêm dữ liệu mới; không mặc định nạp thư mục nguồn private vào AI bên ngoài. Các liên kết trỏ raw chỉ là tham chiếu, raw không được ghép trong file này.


---

Tài liệu: `00-dieu-hanh/PHAM-VI-VA-QUYET-DINH.md`

# Phạm vi và sổ quyết định

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Đề tài làm việc

**Nghiên cứu Bộ công cụ OSINT: Các kỹ thuật Thu thập và Phân tích Thông tin Nguồn mở phục vụ Điều tra và Phòng thủ An ninh mạng.** Tên đề tài chính thức áp dụng theo [Đề bài gốc](00-dieu-hanh/DE-BAI-GOC.md).

Đề tài kết hợp ba phần: phương pháp OSINT và OPSEC; nền tảng điều phối thu thập/lưu trữ/phân tích; thực nghiệm ba case có đánh giá. Wiki hiện tổ chức yêu cầu và tài liệu, chưa triển khai nền tảng điều tra được mô tả trong các nguồn.

## Các khác biệt cần quyết định

| ID | Khác biệt trong nguồn | Đề xuất làm việc | Việc chốt |
| --- | --- | --- | --- |
| DEC-01 | S03 mang tên nghiên cứu bộ công cụ; S02 đổi tiêu đề nhưng §6.2 vẫn ghi dashboard tùy chọn; S01 yêu cầu nền tảng là sản phẩm chính | Lấy S01 làm mốc bàn giao; giữ S02/S03 làm tài liệu nền | T001 |
| DEC-02 | S02 đề xuất 15–16 tuần; S06 có lịch 12 tuần; S01 có lịch 7 tháng | Roadmap theo S01, dùng S06 như thứ tự kỹ thuật, không tạo deadline mới | T001 |
| DEC-03 | S01 nói làm chủ hơn 40 công cụ; §2.5 phân biệt danh mục hơn 40, đánh giá khoảng 15, tích hợp 5–15 | Phân ba mức catalog/evaluate/integrate; MVP tháng 11 chỉ 2–3 | T001, T026–T029, T043 |
| DEC-04 | S06 ưu tiên domain/passive và ghi diff là mở rộng; S05 nhận domain/IP/organization, đa nhóm, diff/alert là lõi vận hành | MVP domain và 2–3 adapter; phạm vi cuối kỳ chờ quyết định | T001, T028, T046–T047 |
| DEC-05 | S02/S04 mô tả nhiều lớp Tor/VPN/Whonix; S07 chỉ nêu Kali VM và Proton VPN lúc setup | Chỉ ghi cấu hình có bằng chứng; bổ sung kiểm chứng nếu giữ yêu cầu nhiều lớp | T004–T006 |
| DEC-06 | S01 yêu cầu honeypot sở hữu kèm hóa đơn; CS1 thể hiện domain DuckDNS mồi | Xác minh website/VPS thật hoặc xin điều chỉnh deliverable | T003 |
| DEC-07 | S02 sáu chương thiên về toolkit; S06 bố cục thiết kế hệ thống khác | Giữ sáu chương nhưng chốt vị trí thiết kế/cài đặt/thực nghiệm với GVHD | T054 |
| DEC-08 | S09 nhắc Report_CS01.pdf; export có bốn biến thể khác tên, S07 bổ sung scan_lab.py | Giữ tất cả, chọn bản EN nội dung đầy hơn làm tham chiếu tạm; chưa đổi tên bản nộp | T020 |

Tất cả đề xuất trên có trạng thái **chờ xác nhận**, không phải quyết định đã được thông qua.

## Giới hạn điều tra theo tài liệu

S01/S02 đặt giới hạn dữ liệu lab, mục tiêu nhóm sở hữu hoặc được phép, ROE trước tác nghiệp, tối thiểu hóa dữ liệu và không gây hại. Từng case phải ghi scope cụ thể, bao gồm DNS/HTTP probing nếu thực hiện. Tài liệu wiki giữ các nội dung pháp lý trong nguồn dưới dạng trích lịch sử; việc rà hiệu lực và cách diễn đạt trước khi nộp nằm ở [T009](08-tasks/T009.md).

## Ghi quyết định mới

Dùng mẫu: `Ngày | DEC-ID | nội dung chốt | người chốt | căn cứ/phê duyệt | yêu cầu và task bị ảnh hưởng`. Sau khi chốt, cập nhật task và ma trận thay vì xóa lịch sử khác biệt của nguồn.

---

Tài liệu: `00-dieu-hanh/CHAT-LUONG-DU-LIEU.md`

# Khoảng trống và chất lượng dữ liệu

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Kết luận từ bộ tài liệu

Export gồm 10 tài liệu chính (kể cả biến thể), 18 ảnh và 8 tệp bằng chứng khác. Có cơ sở ghi nhận CS1 đã làm một vòng thực nghiệm và đã viết báo cáo. Chưa có source platform, database/migration, báo cáo CS2/CS3, bản tổng kết hoặc slide trong gói này. “Chưa thấy” chỉ giới hạn ở 36 tệp đã kiểm kê.

## Vấn đề cần xử lý

| Mã | Phát hiện | Ảnh hưởng | Task |
| --- | --- | --- | --- |
| DQ-01 | Báo cáo dẫn raw JSON, gist_repo và scan_lab.py nhưng export không có | Chưa tái lập được pipeline CS1, khó kiểm tra finding từ raw | [T017](08-tasks/T017.md) |
| DQ-02 | Manifest cũ: 14 khớp, 33 thiếu, 2 không khớp sau ánh xạ tên | Không đủ căn cứ tuyên bố toàn bộ evidence được xác minh | [T018](08-tasks/T018.md) |
| DQ-03 | `sherlock` là transcript; hash khác `osinlab353.txt` trong manifest | Chưa coi hai file là cùng artifact gốc | [T018](08-tasks/T018.md) |
| DQ-04 | Manifest có dòng hash của chính nó, không khớp bản hiện có | Cần giữ lịch sử và tạo manifest ngoài gói; không kết luận bị sửa trái phép | [T018](08-tasks/T018.md) |
| DQ-05 | `identity.md` ghi username Pastebin khác username trong báo cáo | Cần sửa hồ sơ hoặc giải thích lịch sử thay đổi | [T020](08-tasks/T020.md) |
| DQ-06 | `graph.png` liên kết email lab với domain; gộp key hai kênh; nhãn 44 false positives | Sơ đồ có thể khiến kết luận mạnh hơn bằng chứng | [T016](08-tasks/T016.md) |
| DQ-07 | Có `duck-dns.png` chưa che và `duck-dns-redacted.png`; hồ sơ identity chứa token | Phải rà bản nộp và hình nhúng, không chỉ ảnh đứng riêng | [T019](08-tasks/T019.md) |
| DQ-08 | Canary timestamp không có offset, VM timestamp chưa chuẩn hóa | Chênh lệch giữa commit và alert chỉ xấp xỉ | [T021](08-tasks/T021.md) |
| DQ-09 | 42 hồ sơ Sherlock chưa quy về lab nhưng được gọi false positive trong phần báo cáo | Precision tổng quát chưa có ground truth đủ; nên báo tỷ lệ xác nhận 2/44 | [T013](08-tasks/T013.md) |
| DQ-10 | Một token chung cho hai kênh; không có token đối chứng | Không xác định được kênh gây alert, khó loại self-test | [T023](08-tasks/T023.md) |
| DQ-11 | Ảnh thử Amass trên hcmus.edu.vn có “Killed”, chưa có log tài nguyên | Chỉ ghi nhận tiến trình bị dừng; chưa kết luận nguyên nhân OOM | [T027](08-tasks/T027.md) |
| DQ-12 | S06 dùng 83 asset/65 DNS/35 HTTP và bảng công cụ giả lập | Không được đưa những số này thành kết quả project | [T035](08-tasks/T035.md), [T048](08-tasks/T048.md) |
| DQ-13 | Nhiều khẳng định trong OPSEC và phần pháp lý chưa được kiểm chứng ở đợt này | Cần biên tập và dẫn nguồn trước khi nộp | [T009](08-tasks/T009.md) |

Chi tiết đối chiếu tệp ở [bản đồ evidence](03-case-studies/CS1-EVIDENCE.md) và [kết quả hash](90-nguon/KIEM-TRA-HASH.md).

## Cách đọc mức bằng chứng

- **Đã kiểm tra từ raw đang có:** số dòng CSV, số IP duy nhất, phân bố ASN/quốc gia, số hit transcript và hash file nhập.
- **Có ảnh/báo cáo:** một finding Gitleaks, lần chạy dork, hai tài khoản lab được xác nhận, thiết lập một số thành phần.
- **Chỉ có thiết kế/kế hoạch:** platform, scheduler, diff, alert tích hợp và KPI toàn hệ thống.
- **Cần kiểm chứng bên ngoài export:** phê duyệt, sở hữu hạ tầng, cấu hình VM, dữ liệu raw thiếu, tình trạng token và kết quả thực hiện ở nơi khác.

---

Tài liệu: `01-yeu-cau/MA-TRAN.md`

# Ma trận yêu cầu → bằng chứng → task

[Trang chủ](README.md) · [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md) · [Nguồn](90-nguon/README.md)

> Bảng tự sinh bằng `python3 scripts/refresh_hub.py`; sửa task/requirements, sau đó chạy lại.

Có 48 yêu cầu đã phân rã. Cột bằng chứng là nhận định lúc nhập 21/11/2026; cột theo dõi tự tính từ task hiện tại. Hai cột không tự thay thế nhau: khi có bằng chứng mới, cập nhật nhận định trong requirements.json. Đường cơ sở S01 còn chờ nhóm/GVHD xác nhận.

| ID | Yêu cầu | Mức/phạm vi theo nguồn | Bằng chứng lúc nhập | Theo dõi hiện tại | Task | Căn cứ |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | Lý thuyết OSINT, phân loại nguồn, Intelligence Cycle, OPSEC | Đề cương | Có đề cương; chưa thấy chương hoàn chỉnh | Cần làm / chưa đủ bằng chứng | [T008](08-tasks\T008.md), [T009](08-tasks\T009.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.2; [S02](90-nguon/trich-xuat/S02-de-tai.md) — Chương 1 |
| R02 | ROE, cam kết và phê duyệt GVHD; rà cơ sở pháp lý | Bắt buộc S01 | Có nguyên tắc; chưa thấy ROE đã duyệt | Một phần task đã đóng | [T002](08-tasks\T002.md), [T009](08-tasks\T009.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.3, sản phẩm 2 |
| R03 | Hạ tầng honeypot sở hữu; hóa đơn domain/VPS | Bắt buộc S01 | Có DuckDNS mồi; chưa thấy hóa đơn/VPS/website honeypot | Cần xác minh/bổ sung | [T003](08-tasks\T003.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.3 |
| R04 | Lab ảo hóa, cô lập và tái lập bằng snapshot | Bắt buộc S01 | Report §3/§10 xác nhận đã dựng Kali VM; kiểm chứng cô lập/snapshot/tái lập theo dõi riêng | Một phần task đã đóng | [T004](08-tasks\T004.md), [T006](08-tasks\T006.md), [T010](08-tasks\T010.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.2; [S02](90-nguon/trich-xuat/S02-de-tai.md) — Chương 2 |
| R05 | Kiểm chứng OPSEC mạng, browser, identity, dữ liệu | Theo hướng dẫn | Đã bật Proton VPN lúc setup theo report; chưa đủ kiểm chứng toàn bộ OPSEC trong hướng dẫn | Một phần task đã đóng | [T005](08-tasks\T005.md), [T019](08-tasks\T019.md), [T010](08-tasks\T010.md) | [S04](90-nguon/trich-xuat/S04-opsec.md) — §1–4; [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §3 |
| R06 | SHA-256, kho raw và nhật ký/chain of custody | Bắt buộc S01 | Có manifest nhưng gói thiếu và có mục lệch hash | Cần làm / chưa đủ bằng chứng | [T007](08-tasks\T007.md), [T017](08-tasks\T017.md), [T018](08-tasks\T018.md), [T021](08-tasks\T021.md), [T032](08-tasks\T032.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Sản phẩm 5–6; [S06](90-nguon/trich-xuat/S06-dashboard.md) — §8 |
| R07 | Danh mục hơn 40 công cụ phân thành 9 nhóm | Bắt buộc S01 | Có danh sách định hướng; chưa đủ danh mục chuẩn | Cần làm / chưa đủ bằng chứng | [T026](08-tasks\T026.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.2–2.5; [S02](90-nguon/trich-xuat/S02-de-tai.md) — §3.1 |
| R08 | Đánh giá khoảng 15 công cụ; đối chiếu thực hành dork, SpiderFoot/Maltego và API | Bắt buộc S01 | Có thực nghiệm một số công cụ CS1; chưa có bảng 15 | Cần làm / chưa đủ bằng chứng | [T027](08-tasks\T027.md), [T025](08-tasks\T025.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.5; [S02](90-nguon/trich-xuat/S02-de-tai.md) — §3.2–3.4 |
| R09 | Pivot email/username/phone/IP-domain/image/wallet và đánh giá độ tin cậy | Bắt buộc S01 | Đã pivot metadata → username, đối chiếu 2 tài khoản lab và tạo graph theo §5.2/§6/§10; còn rà diễn giải/graph | Một phần task đã đóng | [T013](08-tasks\T013.md), [T016](08-tasks\T016.md), [T020](08-tasks\T020.md), [T044](08-tasks\T044.md), [T058](08-tasks\T058.md), [T059](08-tasks\T059.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.2; [S02](90-nguon/trich-xuat/S02-de-tai.md) — Chương 4; [S02](90-nguon/trich-xuat/S02-de-tai.md) — §4.1–4.3 |
| R10 | CS1 tạo danh tính lab, dữ liệu mồi và tripwire | Case S01/S02 | Có artifact và ảnh setup | Các task đã đóng | [T010](08-tasks\T010.md) | [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §3 |
| R11 | CS1 đặt mồi Pastebin và GitHub Gist | Case S02 | Có ảnh và báo cáo; repo raw chưa có | Một phần task đã đóng | [T011](08-tasks\T011.md), [T017](08-tasks\T017.md) | [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §4 |
| R12 | CS1 quét, dork, identity pivot và đối chiếu MVP | Case + S01 tháng 11 | Đã chạy Gitleaks/dork/Sherlock và script scan_lab.py theo report; HIBP skip, Pastebin chưa quét, chưa có đối chiếu MVP | Một phần task đã đóng | [T012](08-tasks\T012.md), [T013](08-tasks\T013.md), [T017](08-tasks\T017.md), [T022](08-tasks\T022.md), [T025](08-tasks\T025.md), [T040](08-tasks\T040.md), [T058](08-tasks\T058.md) | [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §5, 10; [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 2 tháng 11 |
| R13 | CS1 thu thập và phân tích Canarytoken | Case S02 | Đã đối chiếu 50 alert/41 IP; thiết kế đối chứng chưa có | Một phần task đã đóng | [T014](08-tasks\T014.md), [T021](08-tasks\T021.md), [T023](08-tasks\T023.md), [T024](08-tasks\T024.md) | [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §5.3, 9–10 |
| R14 | Báo cáo CS1, timeline, link graph và hạn chế | Case S01 | Báo cáo và graph được §10 ghi hoàn thành; bản EN/VI hiện có, phần chỉnh sửa/bản nộp theo dõi riêng | Một phần task đã đóng | [T015](08-tasks\T015.md), [T016](08-tasks\T016.md), [T019](08-tasks\T019.md), [T020](08-tasks\T020.md), [T059](08-tasks\T059.md) | [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §6–10; [S09](90-nguon/trich-xuat/S09-cs1-vi.md) — Trang 1 |
| R15 | CS2 External Attack Surface: subdomain, service, tech, metadata, report | Bắt buộc S01 | Chưa thấy báo cáo CS2; ảnh thử hcmus không đủ thay thế | Cần làm / chưa đủ bằng chứng | [T041](08-tasks\T041.md) | [S02](90-nguon/trich-xuat/S02-de-tai.md) — §5.2; [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 2 tháng 12 |
| R16 | CS3 phishing: domain/CT, pivot hạ tầng, cảnh báo sớm | Bắt buộc S01 | Chưa thấy dữ liệu/báo cáo CS3 | Cần làm / chưa đủ bằng chứng | [T042](08-tasks\T042.md) | [S02](90-nguon/trich-xuat/S02-de-tai.md) — §5.3; [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 2 tháng 12 |
| R17 | Orchestrator mô-đun và plugin/wrapper thay thế độc lập | Lõi S01/S05 | Có thiết kế/hướng dẫn; chưa có source chạy được trong gói | Cần làm / chưa đủ bằng chứng | [T028](08-tasks\T028.md), [T029](08-tasks\T029.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.4; [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §1 |
| R18 | Seed domain/IP/organization, routing leak/recon/phishing | S05; cần chốt seed MVP | Có mô tả quy trình; chưa có implementation | Cần làm / chưa đủ bằng chứng | [T028](08-tasks\T028.md), [T029](08-tasks\T029.md) | [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §2 A–B |
| R19 | FR-01: tạo project/case, domain và scope | Bắt buộc S06 | Có đặc tả | Cần làm / chưa đủ bằng chứng | [T030](08-tasks\T030.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-01 |
| R20 | FR-02: tạo scan và chọn công cụ | Bắt buộc S06 | Có đặc tả | Cần làm / chưa đủ bằng chứng | [T031](08-tasks\T031.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-02 |
| R21 | FR-03: lưu trạng thái, thời gian và lỗi tool run | Bắt buộc S06 | Có đặc tả | Cần làm / chưa đủ bằng chứng | [T031](08-tasks\T031.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-03 |
| R22 | Lưu raw trước xử lý; không ghi đè lịch sử | Theo S06 | Có thiết kế | Cần làm / chưa đủ bằng chứng | [T032](08-tasks\T032.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §4.2–4.4, 6.5 |
| R23 | FR-04: chuẩn hóa, lọc scope và dedup giữ provenance | Bắt buộc S06 | Có code mẫu; chưa thấy module thực thi | Cần làm / chưa đủ bằng chứng | [T033](08-tasks\T033.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-04, 4.5–4.6 |
| R24 | FR-05: asset, IP, HTTP và nguồn; Overview/History/filter | Bắt buộc S06 | Có mẫu màn hình/bảng | Cần làm / chưa đủ bằng chứng | [T035](08-tasks\T035.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-05, §5 |
| R25 | FR-06: so sánh số lượng, unique contribution và thời gian | Bắt buộc S06 | Có ví dụ giả lập, chưa có phép đo platform | Cần làm / chưa đủ bằng chứng | [T036](08-tasks\T036.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-06, §5.5 |
| R26 | FR-07: xuất HTML/PDF report | Nên có S06; output S05 | Có đặc tả | Cần làm / chưa đủ bằng chứng | [T037](08-tasks\T037.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-07; [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §2 D |
| R27 | FR-08: diff hai scan và asset mới/thay đổi | Mở rộng S06; trọng tâm S05 | Chưa thấy implementation; cần chốt phạm vi | Cần làm / chưa đủ bằng chứng | [T046](08-tasks\T046.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.3 FR-08; [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §3.2 |
| R28 | DB projects/scans/tool_runs/assets/asset_sources/raw_results | Thiết kế đề xuất S06 | Có schema mẫu, chưa có migration/app DB | Cần làm / chưa đủ bằng chứng | [T028](08-tasks\T028.md), [T034](08-tasks\T034.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §6 |
| R29 | MVP 2–3 công cụ; cuối kỳ tích hợp 5–15 công cụ CLI/API | Mốc S01 | Có hướng dẫn; chưa thấy mã nguồn MVP | Cần làm / chưa đủ bằng chứng | [T029](08-tasks\T029.md), [T043](08-tasks\T043.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.5 và Bảng 2 tháng 11 |
| R30 | Input an toàn, argv riêng, timeout, giới hạn tài nguyên, bảo vệ key | NFR S06 | Có ví dụ kỹ thuật, chưa thấy kiểm chứng hệ thống | Cần làm / chưa đủ bằng chứng | [T038](08-tasks\T038.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.4, 7.2, 9.2 |
| R31 | Tái lập: phiên bản, tham số, timestamp, lặp thí nghiệm | NFR S06 | Có một số log/ảnh; thiếu raw/script và timezone | Cần xác minh/bổ sung | [T006](08-tasks\T006.md), [T017](08-tasks\T017.md), [T021](08-tasks\T021.md), [T039](08-tasks\T039.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.4, 10; [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) — §9 |
| R32 | Triển khai Docker Compose/laptop 8 GB và đo tài nguyên | NFR đề xuất S06 | Có compose mẫu; chưa có bản chạy/đo | Cần làm / chưa đủ bằng chứng | [T039](08-tasks\T039.md) | [S06](90-nguon/trich-xuat/S06-dashboard.md) — §2.4, 13.5 |
| R33 | Scheduler giám sát định kỳ | Mốc 01/2027 S01 | Có mô tả; chưa có log chạy lịch | Cần làm / chưa đủ bằng chứng | [T045](08-tasks\T045.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 2 tháng 01/2027; [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §3.1 |
| R34 | Cảnh báo email/Telegram/Slack và analyst triage | S05; cần chốt mức bàn giao | Có quy trình dự kiến | Cần làm / chưa đủ bằng chứng | [T047](08-tasks\T047.md) | [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — §3.3–4 |
| R35 | Admiralty Code, chấm nguồn và thông tin, human review | Bắt buộc S01 | Có mô tả; chưa có module/bảng điểm theo evidence | Cần làm / chưa đủ bằng chứng | [T044](08-tasks\T044.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.4 và Bảng 2 tháng 01/2027 |
| R36 | Bộ KPI runtime, coverage, overlap, error, quality, reproducibility | Bắt buộc S01 | Có định nghĩa/ví dụ; CSV CS1 có thống kê riêng | Cần làm / chưa đủ bằng chứng | [T048](08-tasks\T048.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.5; [S06](90-nguon/trich-xuat/S06-dashboard.md) — §11 |
| R37 | Ba case; thủ công vs pipeline, lặp và điều kiện đo | Bắt buộc S01; cách đo S06 | Chỉ có CS1 công cụ rời; thiếu baseline platform | Cần làm / chưa đủ bằng chứng | [T023](08-tasks\T023.md), [T024](08-tasks\T024.md), [T025](08-tasks\T025.md), [T040](08-tasks\T040.md), [T041](08-tasks\T041.md), [T042](08-tasks\T042.md), [T048](08-tasks\T048.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.5–2.6; [S06](90-nguon/trich-xuat/S06-dashboard.md) — §10 |
| R38 | Báo cáo sáu chương và phụ lục khoảng 80–100 trang | Sản phẩm 1 S01 | Chưa thấy quyển tổng kết hoàn chỉnh | Cần làm / chưa đủ bằng chứng | [T054](08-tasks\T054.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 1; [S02](90-nguon/trich-xuat/S02-de-tai.md) — Phần II |
| R39 | Hướng dẫn xây dựng Lab OSINT | Sản phẩm 3 S01 | Có outline và OPSEC; chưa có hướng dẫn dựa trên cấu hình đã xác minh | Cần xác minh/bổ sung | [T049](08-tasks\T049.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 3; [S02](90-nguon/trich-xuat/S02-de-tai.md) — §6.1 |
| R40 | Cheatsheet công cụ theo nhóm, cú pháp và ví dụ | Sản phẩm 4 S01 | Có tên công cụ; chưa có bộ tra cứu hoàn chỉnh | Cần làm / chưa đủ bằng chứng | [T050](08-tasks\T050.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 4 |
| R41 | Ba playbook có kịch bản, quy trình, kết quả, SHA-256 | Sản phẩm 5 S01 | CS1 có báo cáo; bộ ba chưa đủ | Cần làm / chưa đủ bằng chứng | [T051](08-tasks\T051.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 5 |
| R42 | Biểu mẫu báo cáo, nhật ký và sơ đồ pivot | Sản phẩm 6 S01 | Wiki đã tạo mẫu nháp; cần thử và chốt format | Cần xác minh/bổ sung | [T052](08-tasks\T052.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 6 |
| R43 | Source platform và tài liệu cài đặt/demo/bàn giao | Sản phẩm 7 S01; S06 §15 | Có mã minh họa trong tài liệu; chưa thấy repo platform | Cần làm / chưa đủ bằng chứng | [T039](08-tasks\T039.md), [T057](08-tasks\T057.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 7; [S06](90-nguon/trich-xuat/S06-dashboard.md) — §15 |
| R44 | SOP giám sát định kỳ và KPI doanh nghiệp | Sản phẩm 8 S01 | Có bản mô tả quy trình; thiếu quy trình đã thực chứng | Cần xác minh/bổ sung | [T053](08-tasks\T053.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 8; [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) — Toàn văn |
| R45 | Slide bảo vệ 25–30 trang | Sản phẩm 9 S01 | Chưa thấy slide | Cần làm / chưa đủ bằng chứng | [T055](08-tasks\T055.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 1 sản phẩm 9 |
| R46 | Góp ý GVHD, diễn tập, bản cuối và bàn giao | Mốc 03/2027 S01 | Chưa thấy biên bản/góp ý | Cần làm / chưa đủ bằng chứng | [T056](08-tasks\T056.md), [T057](08-tasks\T057.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — Bảng 2 tháng 03/2027 |
| R47 | Bibliography, related work và dẫn nguồn có thể đối chiếu | Theo S01/S02 | Có danh mục dự kiến, chưa được rà trong đợt tổ chức này | Cần làm / chưa đủ bằng chứng | [T009](08-tasks\T009.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §2.4 và Tài liệu tham khảo; [S02](90-nguon/trich-xuat/S02-de-tai.md) — Tài liệu tham khảo |
| R48 | Thống nhất tên đề tài, mức tự động hóa và lịch 7 tháng | Quyết định cần chốt | S01/S02/S03/S05/S06 khác nhau về độ rộng và lịch | Cần xác minh/bổ sung | [T001](08-tasks\T001.md) | [S01](90-nguon/trich-xuat/S01-de-cuong.md) — §1, 2.5–2.6; [S02](90-nguon/trich-xuat/S02-de-tai.md) — §6.2, III.3.2; [S03](90-nguon/trich-xuat/S03-nghien-cuu.md) — Tên đề tài; [S06](90-nguon/trich-xuat/S06-dashboard.md) — §14 |

---

Tài liệu: `02-kien-thuc/OSINT-VA-PHUONG-PHAP.md`

# OSINT và phương pháp nghiên cứu

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Vai trò trong đề tài

[S02, Chương 1 và 4](90-nguon/trich-xuat/S02-de-tai.md) đặt nền cho thu thập thông tin công khai, phân tích và phổ biến kết quả; [S01 §2.4](90-nguon/trich-xuat/S01-de-cuong.md) phát triển thành quy trình bán tự động có analyst xác minh. Nội dung dưới đây là cách tổ chức kiến thức từ tài liệu, chưa thay thế chương cơ sở lý thuyết có trích dẫn đầy đủ.

| Bước của chu trình | Đầu ra cần quản lý trong project |
| --- | --- |
| Lập kế hoạch/định hướng | Câu hỏi nghiên cứu, scope, ROE, mục tiêu sở hữu/được phép |
| Thu thập | Tool run, tham số, phiên bản, raw output và thời điểm |
| Xử lý | Parse, lọc scope, normalize, dedup, provenance |
| Phân tích | Pivot, đối chiếu, confidence, phát hiện và giả thuyết thay thế |
| Phổ biến | Báo cáo, timeline, graph và khuyến nghị gắn evidence |
| Phản hồi/đánh giá | KPI, góp ý, giới hạn và thí nghiệm tiếp theo |

Phần lý thuyết cần phân biệt OSINT với HUMINT/SIGINT/GEOINT/IMINT; phân loại web công khai, dữ liệu kỹ thuật, tài liệu chính phủ, mạng xã hội và các loại nguồn khác trong scope. Việc mở rộng sang nguồn nhạy cảm không tự được đưa vào thực nghiệm chỉ vì xuất hiện trong danh mục nguồn.

## Nghiên cứu và kiểm chứng

Bốn phương pháp trong S02: nghiên cứu tài liệu, thực nghiệm, phân tích–tổng hợp và case study. Mỗi kết luận trong báo cáo nên trả lời: dữ liệu nào hỗ trợ, đã kiểm chứng bằng cách nào, giả thuyết thay thế là gì, giới hạn suy luận ở đâu.

Với CS1, DNS alert cho thấy resolver phân giải hostname mồi; chính dữ liệu đó không xác định người vận hành hoặc ý định tấn công. Đây là ví dụ nên dùng trong chương phương pháp để phân biệt quan sát và diễn giải.

## Việc nối tiếp

[T008 — viết chương lý thuyết](08-tasks/T008.md), [T009 — rà nguồn](08-tasks/T009.md), [T044 — mô hình confidence](08-tasks/T044.md). Dùng [mẫu báo cáo](06-templates/BAO-CAO.md) để giữ lập luận gắn với evidence.

---

Tài liệu: `02-kien-thuc/LAB-OPSEC-VA-BANG-CHUNG.md`

# Lab, OPSEC và quản lý bằng chứng

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [cai-dat-lab.md](../deliverables/huong-dan-lab/cai-dat-lab.md) · [roe-va-pham-vi.md](../deliverables/pham-vi-roe/roe-va-pham-vi.md)

## Tiến độ đã thực hiện

Report S07 §3/§10 ghi đã thiết lập Kali VM, bật Proton VPN trên host lúc setup, tạo danh tính/domain/mồi và cấu hình canary có alert thử. Phần này được ghi done tại [T010](08-tasks/T010.md). Bảng dưới chỉ ra phần cấu hình/kiểm tra còn cần bổ sung, không có nghĩa môi trường chưa được dựng.

## Thiết kế trong nguồn và thực tế đã ghi nhận

| Thành phần | Nguồn mô tả | Bằng chứng hiện có | Còn cần |
| --- | --- | --- | --- |
| Host/hypervisor/VM | S02 Chương 2 | S07 nêu Kali Linux VM | Cấu hình, sơ đồ cô lập, phiên bản |
| VPN/Tor/Whonix/proxy | S02 và S04 | S07 nêu Proton VPN ở host lúc setup | Xác nhận chuỗi thực dùng; log kiểm tra |
| Browser/profile/identity | S04 | Ảnh mailbox/Pastebin và hồ sơ identity | Tách phiên, rà mâu thuẫn username |
| Snapshot/reset | S02 §2.3 | Chưa thấy snapshot trong export | Quy trình và thử tái lập |
| Evidence store | S02 §2.4; S06 §8 | CSV, ảnh, transcript, manifest cũ | Raw JSON/script thiếu, custody log |

Nguồn: [S02](90-nguon/trich-xuat/S02-de-tai.md), [S04](90-nguon/trich-xuat/S04-opsec.md), [S06](90-nguon/trich-xuat/S06-dashboard.md), [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md).

## Checklist phiên tác nghiệp đề xuất

- [ ] Scope và ROE đúng mục tiêu, người thực hiện và thời gian.
- [ ] Ghi môi trường, phiên bản, cấu hình mạng thực dùng và kết quả kiểm tra liên quan.
- [ ] Dùng bản lab; không trộn phiên tài khoản cá nhân với phiên nghiên cứu.
- [ ] Lưu raw, tham số, stdout/stderr và exit code trước khi phân tích.
- [ ] Hash artifact; ghi log người thu/nguồn/thời điểm có timezone.
- [ ] Giữ bản gốc, biên tập trên bản sao và rà dữ liệu trước khi đưa vào báo cáo.
- [ ] Đóng phiên, lưu nhật ký và khôi phục trạng thái theo runbook đã kiểm chứng.

Đây là checklist biên tập mới cho project; chưa phải bằng chứng các bước đã được nhóm thực hiện.

## Tệp nhạy cảm cụ thể

`identity.md`, `duck-dns.png` và hình nhúng trong tài liệu có thể chứa tài khoản/token. Bản `duck-dns-redacted.png` đã có trong export. Không hiển thị lại token trên trang tổng hợp. [T019](08-tasks/T019.md) theo dõi kiểm tra bản nộp và xử lý token với chủ tài khoản.

OPSEC gốc có các khẳng định tuyệt đối và chỉ dẫn cần rà. Wiki không coi văn bản hướng dẫn là bảo đảm an toàn hay bằng chứng phê duyệt. [T009](08-tasks/T009.md) giữ việc kiểm chứng đó; [T004–T007](05-ke-hoach/TASKS.md) giữ kiểm chứng lab/custody.

---

Tài liệu: `02-kien-thuc/BO-CONG-CU.md`

# Bộ công cụ: danh mục, đánh giá và tích hợp

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Ba mức khác nhau

[S01 §2.5](90-nguon/trich-xuat/S01-de-cuong.md) đưa ra: danh mục hơn 40 công cụ, đánh giá khoảng 15, tích hợp 5–15 công cụ CLI/API. MVP tháng 11/2026 chỉ cần 2–3 công cụ và một database. Chưa có bằng chứng đạt đủ các mức này trong export.

| Nhóm theo S02 §3.1 | Các tên được nêu trong tài liệu | Tình trạng trong gói |
| --- | --- | --- |
| Domain/hạ tầng | Amass, Subfinder, Sublist3r, theHarvester, DNSdumpster, SecurityTrails | Có ảnh Amass/HackerTarget và một số nguồn khác; thiếu benchmark |
| Dịch vụ phơi lộ qua nguồn thứ ba | Shodan, Censys, ZoomEye, FOFA | Có ảnh Shodan, chưa có báo cáo đánh giá chuẩn |
| Email/username | Holehe, Sherlock, Maigret, Hunter.io, EmailRep | Sherlock có transcript 44 hit và ảnh |
| SOCMINT | Twint, Instaloader, OSINT Industries, Social Searcher | Chỉ tên trong kế hoạch |
| Hình ảnh/địa lý | Google Lens, TinEye, Yandex Images, ExifTool, GeoSpy AI | Chỉ tên trong kế hoạch |
| Mã nguồn/rò rỉ | GitHub Dorking, TruffleHog, Gitleaks, HIBP, Dehashed | Gitleaks có ảnh; HIBP bị skip; công cụ khác chưa có thực nghiệm trong gói |
| Metadata | ExifTool, FOCA, Metagoofil | Chỉ tên trong kế hoạch |
| Liên kết/tự động hóa | Maltego CE, SpiderFoot, OSINT Framework | Có graph; chưa có workflow/transform/module chạy được |
| Tìm kiếm/monitoring | Google Dorks, Onion Search Engine, Ahmia | CS1 thực tế dùng DuckDuckGo; dork không phát hiện rò rỉ trong lần tham chiếu |

Danh sách này phản ánh nguồn lịch sử [S02](90-nguon/trich-xuat/S02-de-tai.md), không xác nhận tình trạng hoạt động/giá/API hiện tại của từng công cụ. Một số tên là dịch vụ, phương pháp hoặc nguồn dữ liệu; cần thống nhất đơn vị đếm và tránh đếm trùng ExifTool.

## Thực nghiệm có trong export

- Gitleaks: một finding trong Gist, thấy qua ảnh; raw JSON và repo chưa có.
- Sherlock: transcript 44 hit, hai hồ sơ lab theo báo cáo; 42 hồ sơ còn lại chưa có ground truth đủ.
- Canarytoken: CSV 50 alert từ 41 IP; số liệu đã tính lại.
- Dork: ảnh log cho kết quả Pastebin rỗng và Gist không liên quan; không coi đây là thành công phát hiện.
- Amass: ảnh terminal có `Killed`; nguyên nhân cần log để xác định.
- HackerTarget/Shodan/Shodan CT/VirusTotal: ảnh danh sách subdomain hcmus.edu.vn; chưa chứng minh scope được duyệt hoặc pipeline CS2 hoàn chỉnh.

## Nội dung thực hành cần đối chiếu

S02 §3.2–3.4 còn yêu cầu thực hành theo cấu trúc giới thiệu/cài đặt/cú pháp/ví dụ/phân tích/giới hạn; Google Dorking nâng cao; cấu hình module SpiderFoot; xây Maltego transform và kết nối API Shodan/VirusTotal/HIBP. Chưa có bộ bài thực hành hoặc cấu hình/transform/API đầy đủ trong export. T027/T050 giữ việc thực hiện hoặc ghi quyết định điều chỉnh phạm vi cho các mục này.

## Chuẩn một mục đánh giá

Dùng [mẫu công cụ](06-templates/DANH-GIA-CONG-CU.md): ID/nhóm; nguồn chính thức; version; target/scope; tham số; API/dependency; raw output/hash; thời lượng/lỗi; số kết quả/unique/overlap; xác minh mẫu; giới hạn; quyết định tích hợp.

Các nhánh việc: [T026 catalog](08-tasks/T026.md), [T027 đánh giá](08-tasks/T027.md), [T029 MVP](08-tasks/T029.md), [T043 bộ tích hợp cuối kỳ](08-tasks/T043.md), [T050 cheatsheet](08-tasks/T050.md).

---

Tài liệu: `02-kien-thuc/PIVOT-VA-DO-TIN-CAY.md`

# Pivot và độ tin cậy

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Biểu mẫu chuẩn:** [mau-so-do-pivot.md](../deliverables/bieu-mau/mau-so-do-pivot.md)

## Chuỗi CS1 được báo cáo

Commit Gist → metadata email/author lab → username → tìm bằng Sherlock → kiểm tra hai tài khoản lab. Đây là chuỗi có ý nghĩa vì liên kết đầu xuất phát từ metadata rò rỉ theo S07 §5.1–5.2. Export hiện có screenshot của finding, chưa có raw JSON/repo để kiểm tra lại toàn bộ chuỗi.

Các loại pivot được liệt kê trong [S02 Chương 4](90-nguon/trich-xuat/S02-de-tai.md): email, username, phone, IP/domain, image và wallet. Chúng là nội dung nghiên cứu, không phải tất cả đã được thực hành.

## Sơ đồ đã biên tập để tránh nhập nhằng

```mermaid
flowchart LR
    Commit[Metadata commit Gist] --> Email[Email lab]
    Commit --> User[Username lab]
    User --> Search[Sherlock: 44 hit]
    Search --> Known[2 hồ sơ lab được báo cáo xác nhận]
    Search --> Unknown[42 hồ sơ chưa quy về lab]
    User --> Paste[Pastebin: key placeholder]
    User --> Gist[Gist: key giả đúng định dạng]
    Gist --> Leak[Gitleaks: 1 finding theo ảnh]
    Paste --> Token[Token DNS chung]
    Gist --> Token
    Token --> Alerts[50 alert / 41 IP resolver]
    Team[Tài khoản nhóm đã che] --> Domain[DuckDNS mồi]
```

Sơ đồ trên tái biểu diễn nội dung báo cáo; không tạo bằng chứng mới. Cạnh user→kênh và xác nhận hai tài khoản còn cần kiểm tra từ artifact gốc. Không nối email lab với tài khoản DuckDNS đã che khi không có căn cứ.

## Admiralty Code trong thiết kế

[S02 §4.3](90-nguon/trich-xuat/S02-de-tai.md) yêu cầu đánh giá độ tin cậy của nguồn A–F và thông tin 1–6; [S01](90-nguon/trich-xuat/S01-de-cuong.md) đưa tích hợp vào mốc 01/2027. Chưa có bảng chấm điểm theo evidence trong export.

Mỗi claim nên có `claim_id`, `evidence_id`, đánh giá nguồn, đánh giá thông tin, lý do, người đánh giá, thời điểm và trạng thái chưa xác minh/xác nhận/bác bỏ. Chốt ý nghĩa từng mức với tài liệu tham khảo ở T009 trước khi triển khai. Không tự đổi số nguồn trùng nhau thành mức tin cậy.

[T013](08-tasks/T013.md) xử lý 2/44; [T016](08-tasks/T016.md) xử lý graph; [T044](08-tasks/T044.md) theo dõi mô hình confidence.

---

Tài liệu: `02-kien-thuc/KIEN-TRUC-PLATFORM.md`

# Kiến trúc nền tảng OSINT

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Trạng thái

Đây là thiết kế tổng hợp từ [S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) và [S06](90-nguon/trich-xuat/S06-dashboard.md). Export chưa có repository platform hoặc môi trường chạy. FastAPI, React, PostgreSQL và Docker Compose là công nghệ được S06 đề xuất, chưa phải quyết định triển khai đã xác nhận.

```mermaid
flowchart LR
    UI[Dashboard / CLI] --> API[API và scope validation]
    API --> ORCH[Orchestrator]
    ORCH --> W[Worker và adapters]
    W --> RAW[Raw store và SHA-256]
    W --> PROC[Normalize / dedup / provenance]
    PROC --> DB[Database]
    RAW --> DB
    DB --> UI
    DB --> REPORT[Comparison / report]
    DB --> DIFF[Diff hai lần chạy]
    DIFF --> REVIEW[Alert và analyst review]
    SCHED[Scheduler] --> ORCH
```

Bốn chặng của S05: **input → routing/execution → aggregation/deduplication → report/dashboard**. Chọn nhóm leak, recon hoặc phishing theo cấu hình; chế độ toàn diện là mục dự kiến cần đo tài nguyên và kiểm chứng scope.

## Mức triển khai

| Mốc | Đầu ra kiểm chứng được |
| --- | --- |
| MVP tháng 11 theo S01 | 2–3 adapter, một DB, case/scan/tool run, raw, dữ liệu chuẩn hóa, demo CS1 đối chiếu thủ công |
| Thực nghiệm tháng 12 | CS2–CS3 làm test case; UI/bảng so sánh/report để lấy số liệu |
| Hoàn thiện tháng 01 | Bộ 5–15 adapter theo scope chốt, confidence, scheduler; diff/alert cần quyết định |
| Đánh giá/đóng gói | KPI, tài liệu chạy, ba playbook, source và dữ liệu bàn giao |

## Hợp đồng adapter đề xuất

Input: case_id, scan_id, target, scope, options. Output metadata: tool/version, status, started_at/finished_at có offset, duration, exit_code, raw_path, sha256, normalized records và error. Mỗi record giữ nguồn và liên kết artifact. Những field này tổng hợp S06 §4, §6, §7.3; schema cuối cùng cần chốt ở [T028](08-tasks/T028.md).

Backend không ghép chuỗi shell từ dữ liệu người dùng; worker đặt timeout và giới hạn. Raw store lưu trước parse. Kết quả trong scan khác nhau không ghi đè lịch sử.

## Database theo S06

`projects` chứa scope; `scans` chứa lần thực nghiệm; `tool_runs` chứa kết quả thực thi; `assets` chứa tài sản đã chuẩn hóa; `asset_sources` giữ quan hệ nhiều nguồn; `raw_results` giữ đường dẫn/hash/metadata. Ràng buộc asset duy nhất theo scan và hostname; danh sách IP cần mô hình tương ứng. SQL phụ lục là minh họa, chưa đủ để xem là migration hoàn chỉnh.

## API đề xuất trong S06 §13

| Method | Endpoint | Mục đích |
| --- | --- | --- |
| POST | `/api/projects` | Tạo project |
| POST | `/api/projects/{id}/scans` | Tạo scan và chọn công cụ |
| GET | `/api/scans/{id}` | Xem trạng thái |
| GET | `/api/scans/{id}/assets` | Xem asset |
| GET | `/api/scans/{id}/comparison` | So sánh |
| GET | `/api/scans/{id}/report` | Xuất báo cáo |

[Ma trận](01-yeu-cau/MA-TRAN.md) giữ đủ FR-01…FR-08 và NFR. Việc thực hiện nằm ở T028–T039; phần scheduler/diff/alert ở T045–T047.

---

Tài liệu: `02-kien-thuc/KPI-VA-THUC-NGHIEM.md`

# KPI và thiết kế thực nghiệm

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [quy-trinh-va-kpi-doanh-nghiep.md](../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md)

Nguồn thiết kế: [S01 §2.5–2.6](90-nguon/trich-xuat/S01-de-cuong.md), [S06 §10–12](90-nguon/trich-xuat/S06-dashboard.md). Chưa có bộ đo chính thức cho platform; bảng giả lập S06 không phải kết quả thực nghiệm.

## Đơn vị đo và công thức

Với A/B là tập kết quả đã chuẩn hóa trong cùng scope và điều kiện:

| Chỉ số | Định nghĩa làm việc |
| --- | --- |
| Total results | Dòng/record công cụ trả về sau khi loại rỗng; ghi rõ trước hay sau normalize |
| Union assets | Số asset riêng biệt trong hợp tất cả nguồn |
| Unique contribution của A | Số phần tử trong A nhưng không thuộc hợp các nguồn khác |
| Overlap hai nguồn | `|A ∩ B| / |A ∪ B| × 100%`; nếu hợp rỗng ghi N/A |
| Live DNS / HTTP | Đếm riêng tài sản phân giải được và tài sản có HTTP phản hồi, theo cách kiểm tra đã chốt |
| Runtime | Finished − started của tool run/pipeline; ghi riêng thời gian chờ và thao tác thủ công nếu so sánh automation |
| Error rate | Số tool run lỗi / tổng tool run; skip do thiếu key không gộp thành lỗi hay zero finding tùy tiện |
| Reproducibility | So sánh tập kết quả giữa các lần chạy cùng điều kiện; công bố cách tính |
| Precision | `TP/(TP+FP)` khi có nhãn đủ; với dữ liệu chỉ xác nhận một phần, công bố confirmed-hit rate và giới hạn |
| Recall/coverage | Chỉ tính recall khi có tập ground truth đủ; số asset nhiều hơn không tự là recall cao hơn |

## Bộ đo đề xuất

1. Chốt target/scope, ground truth lab, version, API quota, CPU/RAM và mạng.
2. Chạy các công cụ riêng lẻ và pipeline trên cùng mục tiêu, gần nhau về thời điểm.
3. Chốt số lần lặp trước khi đo; S06 gợi ý ba lần, chưa phải số lần đã thực hiện.
4. Lưu toàn bộ raw, normalized, tool run và lỗi; kiểm chứng một mẫu cùng tiêu chí.
5. Xuất CSV và biểu đồ có thể tính lại; báo trung tâm/độ phân tán phù hợp số lần đo.
6. Phân tích khác biệt, chất lượng, chi phí, giới hạn và giả thuyết thay thế.

## Baseline CS1 có thể dùng

CSV thực có 50 alert, 41 IP resolver, 35 alert AWS (70%), 48 US và 2 SG. Transcript có 44 hit; hai được báo cáo xác nhận là của lab. Các số này mô tả case cụ thể, không phải KPI độ chính xác của platform hay 41 kẻ tấn công. Xem [CS1](03-case-studies/CS1.md).

[T040](08-tasks/T040.md) so sánh CS1 qua MVP, [T041](08-tasks/T041.md) và [T042](08-tasks/T042.md) thực hiện hai case còn lại, [T048](08-tasks/T048.md) tập hợp bộ KPI.

---

Tài liệu: `02-kien-thuc/VAN-HANH-DOANH-NGHIEP.md`

# Quy trình giám sát OSINT doanh nghiệp

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [quy-trinh-va-kpi-doanh-nghiep.md](../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md)

[S05](90-nguon/trich-xuat/S05-quy-trinh-doanh-nghiep.md) mô tả hướng vận hành liên tục: scheduler → orchestrator → diff dữ liệu → cảnh báo → analyst phân tích → cập nhật dashboard. Đây là thiết kế dự kiến; export chưa có bằng chứng lịch chạy, kênh cảnh báo hoặc triển khai doanh nghiệp.

| Bước | Máy xử lý | Con người kiểm tra | Minh chứng cần lưu |
| --- | --- | --- | --- |
| Chuẩn bị | Nạp scope, adapter, key và lịch | Owner xác nhận mục tiêu/ROE | Cấu hình có version và phê duyệt |
| Thu thập | Chạy module, lưu raw và chuẩn hóa | Rà lỗi/quota/mất nguồn | Scan, tool_runs, hashes |
| So sánh | Added/removed/changed giữa các scan tương đương | Kiểm tra scan lỗi có gây diff giả | Diff và liên kết hai snapshot |
| Cảnh báo | Gửi thông tin đủ triage theo rule đã chốt | Xác minh, phân ưu tiên và nhận trách nhiệm | Alert ID, analyst, quyết định |
| Phân tích | Hỗ trợ pivot và confidence | Đánh giá claim, tác động và giả thuyết | Evidence graph, lý do chấm điểm |
| Đánh giá | Tính KPI và xuất dashboard/report | Chỉnh rule, scope và lịch theo số liệu | Báo cáo định kỳ, feedback log |

Giờ 00:00 và lệnh với techcorp.com trong S05 là ví dụ, không phải lịch hoặc target được cấp quyền cho project. Wiki chưa tạo cron hay gửi thông báo. Chốt kênh và lịch cụ thể khi thực hiện [T045](08-tasks/T045.md), [T046](08-tasks/T046.md), [T047](08-tasks/T047.md).

SOP cuối phải nói rõ cách xử lý nguồn lỗi, key hết quota, cảnh báo trùng, dữ liệu nhạy cảm, ownership và quy trình đóng alert. Liên kết [KPI](02-kien-thuc/KPI-VA-THUC-NGHIEM.md) với từng mục tiêu vận hành, không hứa “tự động 100%” cho cả khâu phân tích/ra quyết định.

[T053](08-tasks/T053.md) là việc hoàn thiện SOP sau khi các thành phần có bằng chứng chạy trong lab.

---

Tài liệu: `03-case-studies/CS1.md`

# CS1 — Điều tra rò rỉ dữ liệu mô phỏng

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md) · [CS1 Kế hoạch & Thiết lập](../deliverables/kich-ban-thuc-nghiem/cs1/01-ke-hoach-va-thiet-lap.md) · [CS1 Báo cáo Điều tra](../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md) · [CS1 Hồ sơ Áp dụng](../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs1/bao-cao-osint.md)

Mốc kiểm kê: 21/11/2026.

## Trạng thái và nguồn

**Đã có vòng thực nghiệm và báo cáo; cần hoàn thiện gói bằng chứng, sửa một số diễn giải và đối chiếu qua MVP.** Nguồn chính: [S07 — bản EN có bổ sung script](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md). Đối chiếu [S08 — DOCX](90-nguon/trich-xuat/S08-cs1-en-docx.md), [S09 — bản VI](90-nguon/trich-xuat/S09-cs1-vi.md), [S10 — PDF trong evidence](90-nguon/trich-xuat/S10-cs1-en-trong-evidence.md). Dữ liệu gốc chốt theo báo cáo đến 11/11/2026; kiểm kê lại ngày 21/11/2026.

## Phần đã hoàn thành theo report

Mục 10 xác nhận **sáu nhóm việc đã xong**: môi trường/danh tính/mồi, đặt mồi, phát hiện, thu Canary đến 11/11, graph và báo cáo. Việc pivot/đối chiếu tài khoản cũng đã thực hiện theo §5.2. Xem [bảng chi tiết việc đã làm](04-bao-cao/DA-HOAN-THANH.md), [T058 — pivot](08-tasks/T058.md) và [T059 — graph](08-tasks/T059.md).

Các task bổ sung raw, rà cấu hình và sửa diễn giải là việc tiếp nối. Chúng không phủ nhận kết quả đã thực hiện được report ghi nhận. Script scan_lab.py đã được chạy theo S07; chưa có report xác nhận đây là platform MVP có database/dashboard.

## Bài toán và câu hỏi nghiên cứu

Mô phỏng một file cấu hình chứa thông tin giả bị công khai trên Pastebin và GitHub Gist, kèm DNS Canarytoken. Ba câu hỏi: công cụ quét có nhận ra secret mồi không; metadata có tạo được pivot danh tính đáng tin không; tripwire có ghi nhận tương tác tự động và giới hạn suy luận là gì.

Các danh tính/mồi trong báo cáo được mô tả là của lab. Chưa tìm thấy ROE đã duyệt, chứng từ hạ tầng hay cấu hình VM đầy đủ trong export; theo dõi ở T002–T006. Không suy mục tiêu đã được phê duyệt chỉ từ mô tả trong báo cáo.

## Môi trường và dữ liệu mồi

S07 ghi Kali Linux VM, Proton VPN trên host lúc setup, danh tính email/username lab, DuckDNS mồi và DNS Canarytoken. File gốc `lab.env` có banner dữ liệu giả và các trường DB/SMTP/API/canary. Bản Pastebin dùng key placeholder; bản Gist dùng key giả khớp định dạng AWS ở dòng 8. Hai bản không giống hệt nhau.

Export có identity, canary note, lab.env, dig output và ảnh setup. Không có bằng chứng VM+Whonix+Tor đầy đủ như thiết kế OPSEC; không coi IP của domain mồi là bằng chứng đang chạy một VPS honeypot.

## Dòng thời gian theo báo cáo

| Ngày/giờ theo nguồn | Hoạt động | Tình trạng đối chiếu |
| --- | --- | --- |
| 01/11/2026 | Tạo danh tính, domain mồi, canary và lab.env | Có tệp và ảnh setup |
| 01/11/2026 | Đăng paste công khai | Có ảnh post-pastebin; raw log đăng chưa có |
| 07/11/2026 14:26:31Z | Commit config.env lên Gist | Có metadata trong ảnh/báo cáo; thiếu repo gốc |
| 07/11/2026 14:27:22, chưa xác minh timezone | Lần chạy tham chiếu dork/Gitleaks, HIBP skip | Có ảnh scan log; thiếu JSON và script |
| 07/11/2026 | Chạy Sherlock | Có transcript và screenshot |
| 08–11/11/2026 | Xuất Canary CSV, phân tích ASN/geo và graph | CSV/ảnh có; graph cần sửa |

S07 nói script được chạy nhiều lần trong phát triển, chọn lần 07/11 làm tham chiếu. Không dùng thời gian khác timezone để tính time-to-detect chính xác khi chưa làm T021.

## Kết quả và mức kiểm chứng

| Kết quả | Số liệu | Mức bằng chứng hiện có |
| --- | --- | --- |
| Gitleaks | 1 finding rule aws-access-token; config.env dòng 8, commit bắt đầu b94dae7 | Ảnh finding và báo cáo; chưa có JSON/repo để chạy lại |
| Sherlock | 44 hit; 2 được báo cáo xác nhận là tài khoản lab | Transcript đếm lại được 44; căn cứ xác nhận 2 cần bổ sung |
| Canary | 50 alert, 41 IP duy nhất, toàn DNS | Đã tính lại trực tiếp từ CSV |
| AWS | 35 alert, 70% | Đã tính lại từ ASN trong CSV |
| Google / Cloudflare / DigitalOcean | 5 / 5 / 2 alert | Đã tính lại từ CSV |
| Ba ASN còn lại | i3D, Packet Clearing House, WoodyNet: mỗi ASN 1 | Đã tính lại từ CSV |
| Quốc gia resolver | US 48, SG 2 | Đã tính lại từ trường geo đã được làm giàu sẵn; chưa tra lại nhà cung cấp geo |
| Dork | Pastebin không có kết quả; Gist trả kết quả không liên quan | Ảnh log và báo cáo; raw JSON thiếu |
| HIBP | Skip vì không có API key | Không phải kết quả kiểm tra “không rò rỉ” |

Khoảng alert trong CSV: `2026-11-08 14:29:39.415403` đến `2026-11-11 05:28:06.845523`, khoảng 63 giờ; chưa xác minh timezone. File CSV có dấu nháy đầu một số field, script thống kê bỏ dấu này trong bộ nhớ và giữ nguyên raw.

Theo S07, cụm đầu có 8 alert trong khoảng hai giây từ nhiều resolver, có thể do thao tác nhóm; cụm sau 42 alert có nhịp AWS khoảng 5 giờ. Alert setup nằm ngoài bộ 50 dòng. Cách chia cụm/chu kỳ hiện là phân tích trong báo cáo, chưa phải nhật ký ground truth của nhóm.

## Diễn giải đúng giới hạn

DNS alert cho biết resolver đã phân giải hostname mồi. Nhịp lặp phù hợp giả thuyết automation, nhưng không định danh người vận hành, ý định tấn công hoặc kênh Pastebin/Gist đã bị thu thập. Cùng một token được dùng cho cả hai kênh. Số 41 là số IP resolver, không phải số người hoặc nhóm tấn công.

Với Sherlock, dùng cách diễn đạt **2/44 hit được xác nhận thuộc lab (khoảng 4,5%)** khi chưa có ground truth đầy đủ cho 42 hit còn lại. Không coi toàn bộ 42 là false positive đã chứng minh. Số liệu này cũng không đo precision tổng quát của Sherlock.

Kết quả Gitleaks chứng minh một mẫu giả đúng định dạng được rule nhận ra; không chứng minh key hoạt động, cũng không chứng minh bao phủ hết DB/SMTP password. Không có số liệu để kết luận platform đã tăng tốc vì chưa có lượt chạy MVP đối chiếu.

## Nội dung báo cáo có thể giữ

Executive summary, scope, setup, methodology/timeline, findings, link analysis, conclusion, recommendations, limitations và evidence index đều đã có ở các bản EN/VI. Khi hoàn thiện, giữ khuyến nghị phòng ngừa, phát hiện và ứng phó gắn với kết quả lab; tránh biến diễn giải trường hợp này thành tỷ lệ phát hiện ngoài đời.

## Việc tiếp nối để hoàn thiện hồ sơ và mở rộng CS1

- [ ] [T017](08-tasks/T017.md), [T018](08-tasks/T018.md): bổ sung raw/script/repo và giải trình hash.
- [ ] [T013](08-tasks/T013.md), [T016](08-tasks/T016.md), [T020](08-tasks/T020.md): xác nhận identity, sửa graph và chốt phiên bản.
- [ ] [T019](08-tasks/T019.md): rà token và hình trước khi chia sẻ.
- [ ] [T021](08-tasks/T021.md): chuẩn hóa timestamp và log thao tác nhóm.
- [ ] [T022](08-tasks/T022.md): quét raw Pastebin, ghi trung thực kết quả âm/dương.
- [ ] [T040](08-tasks/T040.md): chạy lại qua MVP và đối chiếu với thủ công.
- [ ] [T023–T025 trong bảng việc](05-ke-hoach/TASKS.md): thí nghiệm token riêng/đối chứng, kéo dài quan sát và so sánh scanner nếu giữ trong scope.

Xem [evidence index](03-case-studies/CS1-EVIDENCE.md), [hash audit](90-nguon/KIEM-TRA-HASH.md) và [bản đồ phiên bản](04-bao-cao/PHIEN-BAN.md).

---

Tài liệu: `03-case-studies/CS1-EVIDENCE.md`

# CS1 — Bản đồ bằng chứng và tệp thiếu

[Trang chủ](README.md) · [CS1](03-case-studies/CS1.md) · [Hash audit](90-nguon/KIEM-TRA-HASH.md)

Đường dẫn trong báo cáo khác đường dẫn export. Bảng dưới ánh xạ theo tên và kiểm tra hash khi có; chỉ coi ứng viên là cùng bản gốc nếu hash khớp. Ảnh screenshot không thay thế raw JSON/script cho việc tái lập. Không tự dựng lại cây case-01 rồi đánh dấu gói gốc đã đủ.

| Artifact được nhắc trong báo cáo | Tệp đang có | Mức kiểm chứng / việc cần làm |
| --- | --- | --- |
| `01_setup/lab.env` | [lab.env](90-nguon/goc/pic_evident_CS1/lab.env) | Hash khớp; file mồi giả, chưa chứng minh môi trường triển khai. |
| `01_setup/identity.md` | [identity.md](90-nguon/goc/pic_evident_CS1/identity.md) | Hash khớp; username cần đối chiếu, có token nội bộ. |
| `01_setup/canary.md` | [canary.md](90-nguon/goc/pic_evident_CS1/canary.md) | Hash khớp; chỉ là ghi chú setup. |
| `01_setup/duckdns_dig.txt` | [duckdns_dig.txt](90-nguon/goc/pic_evident_CS1/duckdns_dig.txt) | Hash khớp; chỉ một địa chỉ, không có timestamp trong tệp. |
| `account-pastebin.png / account-proton-email.png` | [account-pastebin.png](90-nguon/goc/pic_evident_CS1/account-pastebin.png) | Cả hai ảnh hiện có, hash khớp từng mục trong manifest. |
| `alert-Canary.png` | [alert-Canary.png](90-nguon/goc/pic_evident_CS1/alert-Canary.png) | Hash khớp; alert thử setup, ngoài bộ 50 alert. |
| `fake-data.png` | [fake-data.png](90-nguon/goc/pic_evident_CS1/fake-data.png) | Hash khớp; minh họa file mồi Pastebin. |
| `post-pastebin` | [post-pastebin.png](90-nguon/goc/pic_evident_CS1/post-pastebin.png) | Alias đổi đuôi, hash khớp; có căn cứ cùng byte. |
| `02_seeding/lab.env-logs.json và lab.env.sha256` | Xem ghi chú | Thiếu; lấy lại từ lab nếu còn. |
| `03_detection/gist_repo/config.env và .git/*` | Xem ghi chú | Thiếu; không dùng lab.env Pastebin thay Gist vì key khác. |
| `03_detection/gitleaks_report.json` | Xem ghi chú | Thiếu; có screenshot gitleaksRp.png khớp hash. |
| `03_detection/scan_log_2026-11-07_14-27-22.json` | Xem ghi chú | Thiếu; có scan_log.png khớp hash. |
| `03_detection/scan_lab.py` | Xem ghi chú | S07 bổ sung tên script; export không có và manifest cũ không liệt kê. |
| `03_detection/osinlab353.txt` | [sherlock](90-nguon/goc/pic_evident_CS1/sherlock) | Transcript ứng viên chứa 44 hit nhưng hash khác; không đồng nhất. |
| `04_analysis/sherlock.png` | [sherlock.png](90-nguon/goc/pic_evident_CS1/sherlock.png) | Hash khớp; căn cứ ảnh cho lần chạy. |
| `04_analysis/canary_alerts.csv` | [canary_alerts.csv](90-nguon/goc/pic_evident_CS1/canary_alerts.csv) | Hash khớp; đã tính lại 50 dòng, 41 IP. |
| `04_analysis/canary_alerts_map.png` | [canary_alerts_map.png](90-nguon/goc/pic_evident_CS1/canary_alerts_map.png) | Hash khớp; hình trực quan theo dữ liệu nguồn. |
| `evidence.sha256` | [evidence.sha256](90-nguon/goc/pic_evident_CS1/evidence.sha256) | Hiện có; tự chứa một dòng hash của chính nó không khớp. |
| `duck-dns.png / duck-dns-redacted.png` | [duck-dns-redacted.png](90-nguon/goc/pic_evident_CS1/duck-dns-redacted.png) | Cả hai hiện có; không nằm trong manifest cũ. Bản không che chứa token. |
| `create_token_canary.png` | [create_token_canary.png](90-nguon/goc/pic_evident_CS1/create_token_canary.png) | Hiện có; không nằm trong manifest cũ. |
| `graph.png` | [graph.png](90-nguon/goc/pic_evident_CS1/graph.png) | Hiện có; không nằm trong manifest cũ; cần sửa diễn giải. |
| `tree_structure.txt` | [tree_structure.txt](90-nguon/goc/pic_evident_CS1/tree_structure.txt) | Hiện có; mô tả cây lab nhưng không chứng minh đủ tệp. |
| `pic-osint-tools_CS1/*.png` | Xem ghi chú | Có 5 ảnh thử Amass/HackerTarget/Shodan/Shodan CT/VT; xem inventory, không phải raw CS2 hoàn chỉnh. |

Đọc [inventory](90-nguon/README.md) để mở đầy đủ tất cả ảnh/tệp. Dữ liệu này là nội bộ; không tự đưa hình chưa che vào gói nộp.

---

Tài liệu: `03-case-studies/CS2.md`

# CS2 — Đánh giá External Attack Surface

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

**Trạng thái: Đã hoàn thiện bản thiết kế và hồ sơ áp dụng tại [CS2 Kế hoạch](../deliverables/kich-ban-thuc-nghiem/cs2/01-ke-hoach-va-thiet-lap.md), [CS2 Báo cáo](../deliverables/kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md) và [CS2 Hồ sơ Áp dụng](../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs2/bao-cao-osint.md); đang chờ chạy lab thật lấy số liệu và ảnh bổ sung.** Nguồn [S02 §5.2](90-nguon/trich-xuat/S02-de-tai.md), [S01 kế hoạch tháng 12/2026](90-nguon/trich-xuat/S01-de-cuong.md), [S06 quy trình thực nghiệm](90-nguon/trich-xuat/S06-dashboard.md).

## Đầu ra và câu hỏi nghiên cứu

Attack Surface Report cho domain nhóm sở hữu/được phép, kèm subdomain, DNS/IP, dịch vụ phơi lộ, công nghệ và metadata tài liệu trong scope. Đánh giá từng nguồn và pipeline: độ phủ bổ sung, trùng lặp, kết quả còn hoạt động, thời lượng, lỗi và khả năng tái lập.

## Playbook nháp để triển khai

1. Điền [mẫu case](06-templates/CASE-STUDY.md), chọn domain, ROE, căn cứ sở hữu và ground truth lab.
2. Chốt 2–3 nguồn đầu tiên và phiên bản; S06 gợi ý Subfinder, Amass passive, CT, DNS và HTTP với scope phù hợp.
3. Chạy từng nguồn và pipeline, lưu scan riêng, raw/hash/tool_runs; số lần lặp cần chốt trước.
4. Normalize/dedup, giữ nguồn phát hiện, phân biệt DNS/HTTP live và dữ liệu cũ.
5. Kiểm chứng mẫu, tính total/union/contribution/overlap/runtime/error; ghi nguồn không truy cập được hoặc hết quota.
6. Phân tích bề mặt tấn công và metadata theo dữ liệu thực; xuất báo cáo, bảng asset và hạn chế.

## Tiêu chí đóng

- [ ] Scope/ROE và ownership có bằng chứng.
- [ ] Có raw, normalized data, log, hash, phiên bản và thông số môi trường.
- [ ] Có phép so sánh độc lập/pipeline, dữ liệu nền cho biểu đồ và kiểm chứng mẫu.
- [ ] Báo cáo và evidence index đủ; rà dữ liệu trước khi đưa vào bộ nộp.

Các ảnh `pic-osint-tools_CS1` hiện thể hiện thử công cụ trên hcmus.edu.vn. Chưa có log, scope và bộ phép đo đủ để chuyển chúng thành kết quả CS2 hoàn chỉnh; không đổi tên ảnh để tạo cảm giác đã có case này.

Task chủ: [T041](08-tasks/T041.md). Phụ thuộc: T002, T003, T029, T032, T033. Phụ trách chính theo tháng 12 trong S01: Đỗ Duy Đông và Nguyễn Phan Hùng Linh; nhóm cần xác nhận task cụ thể.

---

Tài liệu: `03-case-studies/CS3.md`

# CS3 — Phát hiện và phân tích phishing

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

**Trạng thái: Đã hoàn thiện bản thiết kế (hướng thụ động `paypal.com`, dùng `OpenPhish`, `crt.sh`, `urlscan.io`, `dnstwist`, `VirusTotal`, `ipinfo.io`, `shodan`) tại [CS3 Kế hoạch](../deliverables/kich-ban-thuc-nghiem/cs3/01-ke-hoach-va-thiet-lap.md), [CS3 Báo cáo](../deliverables/kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) và [CS3 Hồ sơ Áp dụng](../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs3/bao-cao-osint.md); đang chờ chạy lab thật lấy số liệu và ảnh bổ sung.** Nguồn [S02 §5.3](90-nguon/trich-xuat/S02-de-tai.md), [S01 tháng 12/2026](90-nguon/trich-xuat/S01-de-cuong.md).

## Mục tiêu

Dùng dữ liệu domain/CT và nguồn công khai hoặc dữ liệu mô phỏng đã chốt để phát hiện ứng viên phishing, phân tích liên kết hạ tầng và thử quy trình cảnh báo sớm. Nguồn liệt kê trong tài liệu gồm urlscan.io, PhishTank, VirusTotal, CT và DNSTwist; chọn bộ thực dùng dựa trên scope và khả năng tích hợp.

## Playbook nháp

1. Chốt thương hiệu/domain mô phỏng, phạm vi, câu hỏi nghiên cứu và nhãn ground truth.
2. Chọn nguồn dữ liệu, lưu metadata về thời điểm/cách thu và điều kiện sử dụng.
3. Tạo module phishing theo hợp đồng adapter, lưu raw và normalized records với provenance.
4. Pivot domain → certificate/hosting/IP hoặc liên kết khác có evidence; tách quan sát với giả thuyết.
5. Analyst xác minh nhãn, ghi lý do confidence, false positive và trường hợp chưa xác định.
6. Thử cảnh báo trên kênh lab đã chọn; đo độ trễ chỉ khi đồng hồ và thời điểm ground truth đủ.
7. Xuất báo cáo, timeline/graph, số liệu đánh giá và giới hạn.

## Tiêu chí đóng

- [ ] Kịch bản/ROE, ownership và bộ nhãn xác định trước.
- [ ] Raw/hash/log/normalized data và phiên bản adapter.
- [ ] Graph có nguồn cho từng cạnh, confidence có lý do.
- [ ] Báo cáo và số liệu false positive/độ trễ với mẫu số rõ ràng.
- [ ] Cảnh báo thử có bằng chứng, không đồng nhất “domain giống tên” với “đã chứng minh phishing”.

Task chủ: [T042](08-tasks/T042.md). Phụ thuộc: T002, T003, T029, T032. Mức tích hợp cảnh báo cuối kỳ cần chốt ở T001/T047. Phụ trách chính tháng 12 theo S01: Đỗ Duy Đông và Nguyễn Phan Hùng Linh, chưa tự gán nhiệm vụ cụ thể.

---

Tài liệu: `04-bao-cao/DA-HOAN-THANH.md`

# Những việc đã hoàn thành theo các report

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [CS1 (Wiki)](03-case-studies/CS1.md) · [CS1 Báo cáo Điều tra (Deliverables)](../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md)

Đọc lại ngày 21/11/2026. Căn cứ là **kết quả thực hiện và mục 10 “Progress Status and Next Steps”**, thay vì chỉ xét tệp raw có đủ trong export hay chưa. Báo cáo chốt dữ liệu CS1 đến 11/11/2026; đây không phải ngày nghiệm thu khóa luận.

## Sáu nhóm việc được report xác nhận đã xong

| Nhóm công việc trong mục 10 | Trạng thái report | Task ghi nhận |
| --- | --- | --- |
| Môi trường, danh tính lab, dữ liệu mồi | Done | [T010](08-tasks/T010.md) |
| Đặt mồi Pastebin và Gist | Done | [T011](08-tasks/T011.md) |
| Phát hiện bằng Gitleaks, dork, Sherlock | Done | [T012](08-tasks/T012.md), [T058 — pivot](08-tasks/T058.md) |
| Thu thập dữ liệu Canarytoken | Done to 11 Nov 2026 | [T014](08-tasks/T014.md) |
| Sơ đồ phân tích liên kết | Done | [T059](08-tasks/T059.md) |
| Báo cáo | Complete | [T015](08-tasks/T015.md) |

Căn cứ đối chiếu: [S07 §10, trang 14](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md#trang-14), [S08 §10](90-nguon/trich-xuat/S08-cs1-en-docx.md), [S09 §10, trang 8–9](90-nguon/trich-xuat/S09-cs1-vi.md#trang-8), [S10 §10, trang 14](90-nguon/trich-xuat/S10-cs1-en-trong-evidence.md#trang-14). Đây là bốn biến thể của cùng CS1, không phải bốn thí nghiệm độc lập.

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

Năm next steps ở §10: [quét raw Pastebin](08-tasks/T022.md), [token riêng từng kênh + đối chứng](08-tasks/T023.md), [log thao tác và chuẩn hóa timezone](08-tasks/T021.md), [kéo dài quan sát](08-tasks/T024.md), [so sánh Gitleaks/TruffleHog](08-tasks/T025.md). HIBP được ghi là chưa dùng vì không có API key.

Trong các report được cung cấp chưa có kết quả CS2/CS3, platform MVP/DB/dashboard, đánh giá khoảng 15 công cụ, bộ KPI platform, báo cáo tổng kết và slide. Các mục đó vẫn giữ cần làm/chưa được report xác nhận.

---

Tài liệu: `04-bao-cao/PHIEN-BAN.md`

# Bản đồ báo cáo và phiên bản

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Không gộp mất các bản gần trùng. Cả bốn biến thể CS1 đều được giữ cùng hash riêng; chưa thấy quyết định chọn bản nộp cuối.

| Nguồn | Vai trò trong wiki | Khác biệt đáng lưu ý |
| --- | --- | --- |
| [S07](90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md) | Tham chiếu EN tạm, 15 trang | Bổ sung scan_lab.py, top 3 kết quả/query, quét full Git history, lần chạy tham chiếu và script trong appendix |
| [S08](90-nguon/trich-xuat/S08-cs1-en-docx.md) | Bản chỉnh sửa Word | Có cùng kết quả chính và hình nhúng; đoạn tương ứng chưa có bổ sung script như S07 |
| [S09](90-nguon/trich-xuat/S09-cs1-vi.md) | Bản tiếng Việt để đọc, 10 trang | Tự ghi bản nộp là EN Report_CS01.pdf; chỉ chữ, thêm giải thích thuật ngữ |
| [S10](90-nguon/trich-xuat/S10-cs1-en-trong-evidence.md) | PDF EN lưu trong evidence, 15 trang | Gần nội dung S08; khác byte và khác phần script so với S07 |

S07 được chọn vì nội dung phương pháp đầy hơn, không dựa riêng vào hậu tố `(1)` hoặc mtime. Việc chọn này chỉ phục vụ đọc/tổ chức, chờ [T020](08-tasks/T020.md) xác nhận bản chính thức. Chưa có file đúng tên Report_CS01.pdf trong export.

## Tiến độ chung được các bản ghi nhận

Cả bốn biến thể đều ghi sáu nhóm việc CS1 đã xong ở mục 10. [Bảng đã hoàn thành](04-bao-cao/DA-HOAN-THANH.md) tổng hợp kết quả chi tiết và tách việc rà soát sau đó. Bốn bản là các biến thể của cùng một case, không cộng thành bốn case đã hoàn thành.

## Các chỉnh sửa cần áp dụng đồng bộ

Graph/username, cách gọi 42 kết quả Sherlock, trạng thái raw/hash, timezone, nguồn alert và dữ liệu đã che phải được sửa nhất quán ở DOCX, EN PDF, VI PDF, slide và playbook. Rà cả hình nhúng thay vì chỉ ảnh đứng riêng.

## Các báo cáo chưa thấy

Attack Surface Report CS2; báo cáo phishing CS3; báo cáo benchmark 15 công cụ; báo cáo sáu chương 80–100 trang; slide 25–30 trang; hồ sơ review/diễn tập. Các tài liệu hướng dẫn và đề cương không thay thế cho sản phẩm thực nghiệm/báo cáo cuối.

---

Tài liệu: `04-bao-cao/SAN-PHAM-BAN-GIAO.md`

# Chín sản phẩm bàn giao

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Danh mục theo [S01 §2.5, Bảng 1](90-nguon/trich-xuat/S01-de-cuong.md). Tình trạng dưới đây giới hạn ở export ngày kiểm kê.

| SP | Sản phẩm dự kiến | Hiện có | Cần hoàn thiện | Task |
| --- | --- | --- | --- | --- |
| D01 | Báo cáo tổng kết 6 chương, khoảng 80–100 trang | Đề cương và báo cáo CS1 | Viết các chương, tích hợp thiết kế, kết quả 3 case, KPI, phụ lục và nguồn | [T054](08-tasks/T054.md) |
| D02 | ROE và cam kết phạm vi | [roe-va-pham-vi.md](../deliverables/pham-vi-roe/roe-va-pham-vi.md) (đã hoàn thiện & xác nhận) | Cập nhật ngày ký thật khi triển khai | [T002](08-tasks/T002.md) |
| D03 | Hướng dẫn Lab OSINT | [cai-dat-lab.md](../deliverables/huong-dan-lab/cai-dat-lab.md) | Bổ sung ảnh kiểm tra lab thực tế | [T049](08-tasks/T049.md) |
| D04 | Cheatsheet >40 công cụ / 9 nhóm | Danh sách tên và vài thử nghiệm trong Wiki | Catalog chuẩn, cú pháp/ví dụ/giới hạn, đánh giá khoảng 15 | [T026](08-tasks/T026.md), [T027](08-tasks/T027.md), [T050](08-tasks/T050.md) |
| D05 | Ba playbook có kết quả và SHA-256 | Đã hoàn thiện bản thiết kế cho cả [CS1](../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md), [CS2](../deliverables/kich-ban-thuc-nghiem/cs2/02-bao-cao-dieu-tra.md), [CS3](../deliverables/kich-ban-thuc-nghiem/cs3/02-bao-cao-dieu-tra.md) | Chạy lab thật CS2, CS3 và đóng gói SHA-256 | [T051](08-tasks/T051.md) |
| D06 | Mẫu report, investigation log, pivot chart | Đã hoàn thiện `3` mẫu tại `deliverables/bieu-mau/` và `9` hồ sơ áp dụng tại `mau-ap-dung/` | Thay số liệu mô phỏng CS2, CS3 sau chạy thật | [T052](08-tasks/T052.md) |
| D07 | Source Orchestrator/EASM core | Tài liệu kịch bản kiểm chứng tại `platform/docs/` | Repo Python chạy được, adapters, schema, raw store, UI/report | [T029](08-tasks/T029.md), [T039](08-tasks/T039.md), [T043](08-tasks/T043.md) |
| D08 | Quy trình và KPI giám sát OSINT | [quy-trinh-va-kpi-doanh-nghiep.md](../deliverables/van-hanh/quy-trinh-va-kpi-doanh-nghiep.md) | Chạy kiểm chứng `T1 -> T2` trên `platform/` (`D07`) | [T048](08-tasks/T048.md), [T053](08-tasks/T053.md) |
| D09 | Slide 25–30 trang | Chưa thấy | Slide, demo trực tiếp/dự phòng, diễn tập | [T055](08-tasks/T055.md), [T056](08-tasks/T056.md) |

## Phân biệt sản phẩm CS1 và bộ bàn giao toàn đề tài

Report CS1 và graph đã hoàn thành theo mục 10; xem [kết quả đã làm](04-bao-cao/DA-HOAN-THANH.md). Trạng thái chưa đủ của D01/D05/D07/D08 bên trên chỉ nói đến bộ sản phẩm toàn đề tài, không đổi CS1 đã làm thành chưa làm.

## Bố cục sáu chương làm việc

Giữ các trục nội dung S02: (1) lý thuyết, pháp lý và OPSEC; (2) lab và quản lý bằng chứng; (3) toolkit và đánh giá, gắn thiết kế nền tảng; (4) phân tích/pivot/confidence, gắn quy trình hệ thống; (5) ba case và số liệu; (6) giải pháp, KPI, đóng góp, giới hạn và hướng phát triển. Đây là đề xuất sắp xếp để dung hòa S02/S06, cần GVHD chốt ở T054.

Wiki đã tổ chức nguồn và lập checklist, không đánh dấu các sản phẩm trên đã nghiệm thu chỉ vì có trang mang tên tương ứng.

---

Tài liệu: `05-ke-hoach/ROADMAP.md`

# Roadmap 09/2026–03/2027

[Trang chủ](README.md) · [Bảng việc](05-ke-hoach/TASKS.md) · [Nguồn](90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

Kế hoạch gốc ở [S01 §2.6](90-nguon/trich-xuat/S01-de-cuong.md). Tại ngày 21/11/2026, tháng 9–10 là các mốc cần rà lại bằng chứng; không tự đánh dấu quá hạn hoặc đã xong. Tháng 11 còn mục MVP và so sánh CS1 chưa có bằng chứng trong export. Chưa có deadline theo ngày cho từng task.

| Tháng theo S01 | Công việc / đầu ra gốc | Phụ trách chính theo đề cương | Nhận định từ export |
| --- | --- | --- | --- |
| 09/2026 | Lý thuyết/pháp lý, ROE, lab Tor/VPN, Chương 1 | Lương Văn Dũng; Đỗ Duy Đông | Có đề cương/OPSEC; chưa thấy ROE duyệt, cấu hình lab đầy đủ hoặc Chương 1 hoàn chỉnh |
| 10/2026 | Domain/VPS/website honeypot, catalog >40, chọn 15, Chương 2 | Nguyễn Phan Hùng Linh; Trần Hữu Nghĩa | Có DuckDNS và dữ liệu mồi; thiếu chứng từ/VPS/catalog/bản Chương 2 |
| 11/2026 | Đánh giá 15, MVP 2–3 tools + DB, CS1 thủ công vs MVP, Chương 3 | Lương Văn Dũng; Trần Hữu Nghĩa | CS1 công cụ rời và báo cáo đã có; chưa thấy MVP/benchmark/đối chiếu |
| 12/2026 | CS2/CS3, hoàn thiện platform, dữ liệu ban đầu, Chương 4–5 | Đỗ Duy Đông; Nguyễn Phan Hùng Linh | Chưa thấy kết quả; phụ thuộc scope và MVP |
| 01/2027 | Admiralty Code, scheduler, chạy lại case lấy số liệu chính thức | Lương Văn Dũng; Nguyễn Phan Hùng Linh | Kế hoạch, chưa có implementation |
| 02/2027 | Bộ KPI, hoàn thiện 6 chương, slide | Đỗ Duy Đông; Trần Hữu Nghĩa | Kế hoạch |
| 03/2027 | Sửa theo góp ý, diễn tập, bản cuối và bảo vệ | Nguyễn Phan Hùng Linh; Trần Hữu Nghĩa | Kế hoạch |

Tên trên là phân công theo tháng trong đề cương, không tự gán `owner` cho từng task. Từng người nhận việc cần cập nhật trực tiếp file task.

## Thứ tự xử lý đề xuất từ mốc kiểm kê

1. **Chốt và bảo toàn:** T001–T003, T017–T020; sửa graph ở T016. Chốt baseline và raw trước khi mở rộng kết luận.
2. **Đường chạy nhỏ nhất:** T028, T030–T034, T038 → T029 → T039. Có 2–3 adapter, một database, raw/provenance và demo tái lập.
3. **Đo CS1:** T021, T022 và T040. Hoàn thiện hồ sơ hiện có rồi so sánh thủ công/MVP.
4. **Hai case còn lại:** T041/T042, T035–T037 và T048 để có dữ liệu báo cáo.
5. **Hoàn thiện theo scope:** T043–T047, SOP T053 và các sản phẩm D01–D09.
6. **Review và bàn giao:** T054–T057 sau khi có số liệu và artifact đủ.

## Các mốc kiểm chứng

- **G0 phạm vi:** có baseline/ROE/ownership hoặc quyết định điều chỉnh rõ.
- **G1 MVP:** có source chạy end-to-end, DB/raw/log, demo từ máy sạch và đối chiếu CS1.
- **G2 thực nghiệm:** đủ ba case, kiểm chứng mẫu, số liệu có thể tính lại.
- **G3 sản phẩm:** đủ chín deliverable theo baseline, mọi số liệu/hình có nguồn, dữ liệu đã rà.
- **G4 bàn giao:** đã xử lý góp ý, diễn tập, phiên bản cuối và xác nhận người nhận.

Các mốc là đề xuất quản lý mới, không thay thế thời hạn được trường/GVHD giao.

---

Tài liệu: `05-ke-hoach/TASKS.md`

# Bảng việc và TODO

[Trang chủ](README.md) · [Hướng dẫn](00-dieu-hanh/HUONG-DAN.md) · [Nguồn](90-nguon/README.md)

> Bảng tự sinh bằng `python3 scripts/refresh_hub.py`; sửa task/requirements, sau đó chạy lại.

Trạng thái ban đầu theo export ngày 21/11/2026. `todo` nghĩa là cần bổ sung bằng chứng/sản phẩm trong hub, không khẳng định nhóm chưa làm ở nơi khác. Mỗi task có tiêu chí đóng, nguồn và phụ thuộc.

**Cần làm: 41** | **Đang làm: 0** | **Cần xác minh: 10** | **Đang chờ: 0** | **Đã làm theo report / sản phẩm: 8** | **Đã hoãn: 0**

Chỉnh trạng thái, owner, planned_month và checklist trong file task. `done` ghi nhận việc đã thực hiện theo kết quả trong report hoặc sản phẩm hiện có; việc bổ sung raw, kiểm chứng lại và sửa báo cáo được theo dõi riêng. Bảng không phải tỷ lệ hoàn thành đề tài.

## Đã hoàn thành theo report CS1

Mục 10 của S07/S08/S09/S10 xác nhận sáu nhóm việc dưới đây. Chi tiết kết quả, số liệu và phần tiếp nối ở [Việc đã hoàn thành](04-bao-cao/DA-HOAN-THANH.md).

| Nhóm việc trong report | Trạng thái được ghi | Task đã làm |
| --- | --- | --- |
| Môi trường Kali/VPN, danh tính và dữ liệu mồi | Done | [T010](08-tasks\T010.md) |
| Đặt mồi Pastebin và Gist | Done | [T011](08-tasks\T011.md) |
| Gitleaks, dork, Sherlock và pivot danh tính | Done | [T012](08-tasks\T012.md), [T058](08-tasks\T058.md) |
| Thu dữ liệu Canarytoken | Done đến 11/11/2026 | [T014](08-tasks\T014.md) |
| Sơ đồ phân tích liên kết | Done | [T059](08-tasks\T059.md) |
| Báo cáo CS1 | Complete | [T015](08-tasks\T015.md) |

Các task T004–T006, T013, T016–T021 là phần kiểm tra/bổ sung/chỉnh sửa; không làm mất mốc hoạt động đã hoàn thành theo report. Script scan_lab.py đã chạy theo S07; chưa có report xác nhận platform MVP có DB/dashboard đã xong.

## Việc nên xử lý trước

- [ ] [T001](08-tasks\T001.md) — Chốt đề cương và phạm vi bàn giao (Cần xác minh, P0).
- [ ] [T003](08-tasks\T003.md) — Bổ sung bằng chứng sở hữu domain/VPS và phạm vi mục tiêu (Cần xác minh, P0).
- [ ] [T017](08-tasks\T017.md) — CS1: khôi phục raw JSON, script và repo Gist còn thiếu (Cần làm, P0).
- [ ] [T018](08-tasks\T018.md) — CS1: giải quyết hai mục hash không khớp và mục thiếu (Cần làm, P0).
- [ ] [T019](08-tasks\T019.md) — CS1: kiểm tra token và ảnh trước khi chia sẻ (Cần làm, P0).
- [ ] [T016](08-tasks\T016.md) — CS1: sửa sơ đồ liên kết theo bằng chứng (Cần xác minh, P0).
- [ ] [T020](08-tasks\T020.md) — CS1: thống nhất identity, graph và bản báo cáo chính thức (Cần làm, P0).
- [ ] [T028](08-tasks\T028.md) — Chốt kiến trúc Orchestrator và hợp đồng dữ liệu (Cần làm, P1).
- [ ] [T029](08-tasks\T029.md) — Xây MVP chạy 2–3 adapter và lưu một database (Cần làm, P1).
- [ ] [T040](08-tasks\T040.md) — Chạy CS1 thủ công và qua MVP để đối chiếu (Cần làm, P1).

## Phụ thuộc chính

```mermaid
flowchart LR
    Scope[T001–T003: phạm vi và ROE] --> Design[T028/T038: thiết kế và an toàn]
    Design --> MVP[T029–T034: MVP và dữ liệu]
    Raw[T017–T021: raw, hash và timeline] --> CS1[T040: CS1 qua MVP]
    MVP --> CS1
    MVP --> Cases[T041/T042: CS2 và CS3]
    CS1 --> KPI[T048: KPI]
    Cases --> KPI
    KPI --> Delivery[T049–T057: tài liệu, review và bàn giao]
```

## Cần làm (41)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T017](08-tasks\T017.md) | CS1: khôi phục raw JSON, script và repo Gist còn thiếu | P0 | Chưa chốt | Chưa chốt | R06, R11, R12, R31 | — |
| [T018](08-tasks\T018.md) | CS1: giải quyết hai mục hash không khớp và mục thiếu | P0 | Chưa chốt | Chưa chốt | R06 | [T017](08-tasks\T017.md) |
| [T019](08-tasks\T019.md) | CS1: kiểm tra token và ảnh trước khi chia sẻ | P0 | Chưa chốt | Chưa chốt | R05, R14 | — |
| [T020](08-tasks\T020.md) | CS1: thống nhất identity, graph và bản báo cáo chính thức | P0 | Chưa chốt | Chưa chốt | R09, R14 | [T016](08-tasks\T016.md) |
| [T007](08-tasks\T007.md) | Chuẩn hóa nhật ký bằng chứng và chain of custody | P1 | Chưa chốt | Chưa chốt | R06 | [T017](08-tasks\T017.md), [T018](08-tasks\T018.md) |
| [T008](08-tasks\T008.md) | Viết Chương 1: cơ sở lý thuyết và phương pháp nghiên cứu | P1 | Chưa chốt | Chưa chốt | R01 | [T001](08-tasks\T001.md) |
| [T009](08-tasks\T009.md) | Rà tài liệu tham khảo và nội dung pháp lý/OPSEC | P1 | Chưa chốt | Chưa chốt | R01, R02, R47 | — |
| [T021](08-tasks\T021.md) | CS1: chuẩn hóa timestamp và nhật ký thao tác của nhóm | P1 | Chưa chốt | Chưa chốt | R06, R13, R31 | [T017](08-tasks\T017.md) |
| [T022](08-tasks\T022.md) | CS1: quét bản raw Pastebin và ghi kết quả âm/dương | P1 | Chưa chốt | Chưa chốt | R12 | [T002](08-tasks\T002.md), [T017](08-tasks\T017.md) |
| [T026](08-tasks\T026.md) | Lập danh mục hơn 40 công cụ thuộc 9 nhóm | P1 | Chưa chốt | Chưa chốt | R07 | [T001](08-tasks\T001.md) |
| [T027](08-tasks\T027.md) | Đánh giá khoảng 15 công cụ bằng cùng biểu mẫu | P1 | Chưa chốt | Chưa chốt | R08 | [T026](08-tasks\T026.md) |
| [T028](08-tasks\T028.md) | Chốt kiến trúc Orchestrator và hợp đồng dữ liệu | P1 | Chưa chốt | Chưa chốt | R17, R18, R28 | [T001](08-tasks\T001.md) |
| [T029](08-tasks\T029.md) | Xây MVP chạy 2–3 adapter và lưu một database | P1 | Chưa chốt | Chưa chốt | R17, R18, R29 | [T028](08-tasks\T028.md), [T038](08-tasks\T038.md) |
| [T030](08-tasks\T030.md) | FR-01: tạo project/case và lưu phạm vi | P1 | Chưa chốt | Chưa chốt | R19 | [T028](08-tasks\T028.md) |
| [T031](08-tasks\T031.md) | FR-02/03: quản lý scan, tool run, lỗi và thời lượng | P1 | Chưa chốt | Chưa chốt | R20, R21 | [T028](08-tasks\T028.md), [T030](08-tasks\T030.md) |
| [T032](08-tasks\T032.md) | Lưu output thô, metadata và SHA-256 theo case/scan | P1 | Chưa chốt | Chưa chốt | R06, R22 | [T028](08-tasks\T028.md), [T031](08-tasks\T031.md) |
| [T033](08-tasks\T033.md) | FR-04: chuẩn hóa, lọc scope và gộp trùng giữ nguồn | P1 | Chưa chốt | Chưa chốt | R23 | [T028](08-tasks\T028.md) |
| [T034](08-tasks\T034.md) | Thiết kế schema và migration database | P1 | Chưa chốt | Chưa chốt | R28 | [T028](08-tasks\T028.md) |
| [T035](08-tasks\T035.md) | FR-05: Overview, Assets và Scan History | P1 | Chưa chốt | Chưa chốt | R24 | [T031](08-tasks\T031.md), [T033](08-tasks\T033.md), [T034](08-tasks\T034.md) |
| [T036](08-tasks\T036.md) | FR-06: bảng và biểu đồ so sánh công cụ | P1 | Chưa chốt | Chưa chốt | R25 | [T031](08-tasks\T031.md), [T033](08-tasks\T033.md) |
| [T037](08-tasks\T037.md) | FR-07: xuất báo cáo có scope, nguồn và hạn chế | P1 | Chưa chốt | Chưa chốt | R26 | [T032](08-tasks\T032.md), [T035](08-tasks\T035.md), [T036](08-tasks\T036.md) |
| [T038](08-tasks\T038.md) | Bảo vệ đầu vào, thực thi công cụ và dữ liệu nhạy cảm | P1 | Chưa chốt | Chưa chốt | R30 | — |
| [T039](08-tasks\T039.md) | Đóng gói triển khai và kiểm tra tái lập trên máy mục tiêu | P1 | Chưa chốt | Chưa chốt | R31, R32, R43 | [T029](08-tasks\T029.md), [T034](08-tasks\T034.md), [T038](08-tasks\T038.md) |
| [T040](08-tasks\T040.md) | Chạy CS1 thủ công và qua MVP để đối chiếu | P1 | Chưa chốt | Chưa chốt | R12, R37 | [T017](08-tasks\T017.md), [T021](08-tasks\T021.md), [T029](08-tasks\T029.md), [T032](08-tasks\T032.md), [T033](08-tasks\T033.md) |
| [T041](08-tasks\T041.md) | Thực hiện CS2: đánh giá bề mặt tấn công | P1 | Chưa chốt | Chưa chốt | R15, R37 | [T002](08-tasks\T002.md), [T003](08-tasks\T003.md), [T029](08-tasks\T029.md), [T032](08-tasks\T032.md), [T033](08-tasks\T033.md) |
| [T042](08-tasks\T042.md) | Thực hiện CS3: phân tích phishing trong lab | P1 | Chưa chốt | Chưa chốt | R16, R37 | [T002](08-tasks\T002.md), [T003](08-tasks\T003.md), [T029](08-tasks\T029.md), [T032](08-tasks\T032.md) |
| [T048](08-tasks\T048.md) | Xây bộ KPI và chạy bộ đo so sánh chính thức | P1 | Chưa chốt | Chưa chốt | R36, R37 | [T040](08-tasks\T040.md), [T041](08-tasks\T041.md), [T042](08-tasks\T042.md) |
| [T050](08-tasks\T050.md) | Xuất cheatsheet bộ công cụ có ví dụ đã kiểm chứng | P1 | Chưa chốt | Chưa chốt | R40 | [T026](08-tasks\T026.md), [T027](08-tasks\T027.md) |
| [T051](08-tasks\T051.md) | Đóng gói đủ ba playbook kèm evidence index | P1 | Chưa chốt | Chưa chốt | R41 | [T020](08-tasks\T020.md), [T040](08-tasks\T040.md), [T041](08-tasks\T041.md), [T042](08-tasks\T042.md) |
| [T054](08-tasks\T054.md) | Hoàn thiện báo cáo sáu chương khoảng 80–100 trang | P1 | Chưa chốt | Chưa chốt | R38 | [T008](08-tasks\T008.md), [T009](08-tasks\T009.md), [T039](08-tasks\T039.md), [T048](08-tasks\T048.md), [T049](08-tasks\T049.md), [T050](08-tasks\T050.md), [T051](08-tasks\T051.md), [T052](08-tasks\T052.md), [T053](08-tasks\T053.md) |
| [T023](08-tasks\T023.md) | CS1: thiết kế lần đo có token riêng từng kênh và token đối chứng | P2 | Chưa chốt | Chưa chốt | R13, R37 | [T002](08-tasks\T002.md), [T021](08-tasks\T021.md) |
| [T024](08-tasks\T024.md) | CS1: kéo dài quan sát và kiểm tra chu kỳ alert | P2 | Chưa chốt | Chưa chốt | R13, R37 | [T023](08-tasks\T023.md) |
| [T025](08-tasks\T025.md) | CS1: so sánh Gitleaks và TruffleHog trên dữ liệu giả | P2 | Chưa chốt | Chưa chốt | R08, R12, R37 | [T002](08-tasks\T002.md), [T027](08-tasks\T027.md) |
| [T043](08-tasks\T043.md) | Mở rộng bộ tích hợp lên 5–15 công cụ cốt lõi | P2 | Chưa chốt | Chưa chốt | R29 | [T027](08-tasks\T027.md), [T029](08-tasks\T029.md), [T041](08-tasks\T041.md), [T042](08-tasks\T042.md) |
| [T044](08-tasks\T044.md) | Tích hợp Admiralty Code và bước analyst review | P2 | Chưa chốt | Chưa chốt | R09, R35 | [T028](08-tasks\T028.md), [T040](08-tasks\T040.md) |
| [T045](08-tasks\T045.md) | Lập lịch chạy và lưu lịch sử job | P2 | Chưa chốt | Chưa chốt | R33 | [T039](08-tasks\T039.md) |
| [T046](08-tasks\T046.md) | FR-08: diff giữa hai scan | P2 | Chưa chốt | Chưa chốt | R27 | [T033](08-tasks\T033.md), [T034](08-tasks\T034.md) |
| [T047](08-tasks\T047.md) | Thử cảnh báo trên kênh lab và ghi phản hồi analyst | P2 | Chưa chốt | Chưa chốt | R34 | [T044](08-tasks\T044.md), [T045](08-tasks\T045.md), [T046](08-tasks\T046.md) |
| [T055](08-tasks\T055.md) | Làm slide bảo vệ 25–30 trang và kịch bản demo | P2 | Chưa chốt | Chưa chốt | R45 | [T039](08-tasks\T039.md), [T048](08-tasks\T048.md), [T054](08-tasks\T054.md) |
| [T056](08-tasks\T056.md) | Xin góp ý GVHD và diễn tập bảo vệ | P2 | Chưa chốt | Chưa chốt | R46 | [T054](08-tasks\T054.md), [T055](08-tasks\T055.md) |
| [T057](08-tasks\T057.md) | Kiểm tra và bàn giao phiên bản cuối | P2 | Chưa chốt | Chưa chốt | R43, R46 | [T056](08-tasks\T056.md) |

## Đang làm (0)

Chưa có task ở trạng thái này.

## Cần xác minh (10)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T001](08-tasks\T001.md) | Chốt đề cương và phạm vi bàn giao | P0 | Chưa chốt | Chưa chốt | R48 | — |
| [T003](08-tasks\T003.md) | Bổ sung bằng chứng sở hữu domain/VPS và phạm vi mục tiêu | P0 | Chưa chốt | Chưa chốt | R03 | [T002](08-tasks\T002.md) |
| [T016](08-tasks\T016.md) | CS1: sửa sơ đồ liên kết theo bằng chứng | P0 | Chưa chốt | Chưa chốt | R09, R14 | [T013](08-tasks\T013.md), [T059](08-tasks\T059.md) |
| [T004](08-tasks\T004.md) | Xác minh lab cô lập và cấu hình máy ảo | P1 | Chưa chốt | Chưa chốt | R04 | — |
| [T005](08-tasks\T005.md) | Kiểm chứng OPSEC bằng cấu hình và log thực tế | P1 | Chưa chốt | Chưa chốt | R05 | [T004](08-tasks\T004.md) |
| [T006](08-tasks\T006.md) | Tái lập lab từ snapshot sạch | P1 | Chưa chốt | Chưa chốt | R04, R31 | [T004](08-tasks\T004.md) |
| [T013](08-tasks\T013.md) | CS1: xác minh hai hồ sơ đúng và cách gọi 42 kết quả còn lại | P1 | Chưa chốt | Chưa chốt | R09, R12 | [T058](08-tasks\T058.md) |
| [T049](08-tasks\T049.md) | Hoàn thiện hướng dẫn Lab OSINT và runbook khôi phục | P1 | Chưa chốt | Chưa chốt | R39 | [T004](08-tasks\T004.md), [T005](08-tasks\T005.md), [T006](08-tasks\T006.md), [T007](08-tasks\T007.md) |
| [T052](08-tasks\T052.md) | Hoàn thiện mẫu báo cáo, nhật ký và sơ đồ pivot | P1 | Chưa chốt | Chưa chốt | R42 | [T007](08-tasks\T007.md), [T016](08-tasks\T016.md) |
| [T053](08-tasks\T053.md) | Viết SOP giám sát doanh nghiệp gắn với KPI thực đo | P2 | Chưa chốt | Chưa chốt | R44 | [T044](08-tasks\T044.md), [T045](08-tasks\T045.md), [T046](08-tasks\T046.md), [T047](08-tasks\T047.md), [T048](08-tasks\T048.md) |

## Đang chờ (0)

Chưa có task ở trạng thái này.

## Đã làm theo report / sản phẩm (8)

| ID | Việc | Ưu tiên | Owner | Tháng chốt | Yêu cầu | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- |
| [T002](08-tasks\T002.md) | Hoàn thiện ROE và ghi nhận phê duyệt | P0 | Cả nhóm | 2026-12 | R02 | — |
| [T010](08-tasks\T010.md) | CS1: đã thiết lập Kali/VPN, danh tính và dữ liệu mồi | P1 | Chưa chốt | Chưa chốt | R04, R05, R10 | — |
| [T011](08-tasks\T011.md) | CS1: đã đặt mồi Pastebin và Gist theo báo cáo | P1 | Chưa chốt | Chưa chốt | R11 | [T010](08-tasks\T010.md) |
| [T012](08-tasks\T012.md) | CS1: đã chạy Gitleaks, dork và Sherlock | P1 | Chưa chốt | Chưa chốt | R12 | [T011](08-tasks\T011.md) |
| [T014](08-tasks\T014.md) | CS1: đã thu 50 alert Canarytoken và transcript 44 hit | P1 | Chưa chốt | Chưa chốt | R13 | — |
| [T015](08-tasks\T015.md) | CS1: đã có báo cáo tiếng Anh và bản tiếng Việt | P1 | Chưa chốt | Chưa chốt | R14 | [T012](08-tasks\T012.md), [T014](08-tasks\T014.md) |
| [T058](08-tasks\T058.md) | CS1: đã pivot email → username và đối chiếu tài khoản lab | P1 | Chưa chốt | Chưa chốt | R09, R12 | [T012](08-tasks\T012.md) |
| [T059](08-tasks\T059.md) | CS1: đã tạo sơ đồ phân tích liên kết | P1 | Chưa chốt | Chưa chốt | R09, R14 | [T058](08-tasks\T058.md), [T014](08-tasks\T014.md) |

## Đã hoãn (0)

Chưa có task ở trạng thái này.
