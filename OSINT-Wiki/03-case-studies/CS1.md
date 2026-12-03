# CS1 — Điều tra rò rỉ dữ liệu mô phỏng

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md) · [CS1 Kế hoạch & Thiết lập](../../deliverables/kich-ban-thuc-nghiem/cs1/01-ke-hoach-va-thiet-lap.md) · [CS1 Báo cáo Điều tra](../../deliverables/kich-ban-thuc-nghiem/cs1/02-bao-cao-dieu-tra.md) · [CS1 Hồ sơ Áp dụng](../../deliverables/kich-ban-thuc-nghiem/mau-ap-dung/cs1/bao-cao-osint.md)

Mốc kiểm kê: 21/11/2026.

## Trạng thái và nguồn

**Đã có vòng thực nghiệm và báo cáo; cần hoàn thiện gói bằng chứng, sửa một số diễn giải và đối chiếu qua MVP.** Nguồn chính: [S07 — bản EN có bổ sung script](../90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md). Đối chiếu [S08 — DOCX](../90-nguon/trich-xuat/S08-cs1-en-docx.md), [S09 — bản VI](../90-nguon/trich-xuat/S09-cs1-vi.md), [S10 — PDF trong evidence](../90-nguon/trich-xuat/S10-cs1-en-trong-evidence.md). Dữ liệu gốc chốt theo báo cáo đến 11/11/2026; kiểm kê lại ngày 21/11/2026.

## Phần đã hoàn thành theo report

Mục 10 xác nhận **sáu nhóm việc đã xong**: môi trường/danh tính/mồi, đặt mồi, phát hiện, thu Canary đến 11/11, graph và báo cáo. Việc pivot/đối chiếu tài khoản cũng đã thực hiện theo §5.2. Xem [bảng chi tiết việc đã làm](../04-bao-cao/DA-HOAN-THANH.md), [T058 — pivot](../08-tasks/T058.md) và [T059 — graph](../08-tasks/T059.md).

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

- [ ] [T017](../08-tasks/T017.md), [T018](../08-tasks/T018.md): bổ sung raw/script/repo và giải trình hash.
- [ ] [T013](../08-tasks/T013.md), [T016](../08-tasks/T016.md), [T020](../08-tasks/T020.md): xác nhận identity, sửa graph và chốt phiên bản.
- [ ] [T019](../08-tasks/T019.md): rà token và hình trước khi chia sẻ.
- [ ] [T021](../08-tasks/T021.md): chuẩn hóa timestamp và log thao tác nhóm.
- [ ] [T022](../08-tasks/T022.md): quét raw Pastebin, ghi trung thực kết quả âm/dương.
- [ ] [T040](../08-tasks/T040.md): chạy lại qua MVP và đối chiếu với thủ công.
- [ ] [T023–T025 trong bảng việc](../05-ke-hoach/TASKS.md): thí nghiệm token riêng/đối chứng, kéo dài quan sát và so sánh scanner nếu giữ trong scope.

Xem [evidence index](CS1-EVIDENCE.md), [hash audit](../90-nguon/KIEM-TRA-HASH.md) và [bản đồ phiên bản](../04-bao-cao/PHIEN-BAN.md).
