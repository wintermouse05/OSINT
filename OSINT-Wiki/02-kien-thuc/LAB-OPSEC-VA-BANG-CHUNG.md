# Lab, OPSEC và quản lý bằng chứng

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

> **Tài liệu chính thức:** [cai-dat-lab.md](../../deliverables/huong-dan-lab/cai-dat-lab.md) · [roe-va-pham-vi.md](../../deliverables/pham-vi-roe/roe-va-pham-vi.md)

## Tiến độ đã thực hiện

Report S07 §3/§10 ghi đã thiết lập Kali VM, bật Proton VPN trên host lúc setup, tạo danh tính/domain/mồi và cấu hình canary có alert thử. Phần này được ghi done tại [T010](../08-tasks/T010.md). Bảng dưới chỉ ra phần cấu hình/kiểm tra còn cần bổ sung, không có nghĩa môi trường chưa được dựng.

## Thiết kế trong nguồn và thực tế đã ghi nhận

| Thành phần | Nguồn mô tả | Bằng chứng hiện có | Còn cần |
| --- | --- | --- | --- |
| Host/hypervisor/VM | S02 Chương 2 | S07 nêu Kali Linux VM | Cấu hình, sơ đồ cô lập, phiên bản |
| VPN/Tor/Whonix/proxy | S02 và S04 | S07 nêu Proton VPN ở host lúc setup | Xác nhận chuỗi thực dùng; log kiểm tra |
| Browser/profile/identity | S04 | Ảnh mailbox/Pastebin và hồ sơ identity | Tách phiên, rà mâu thuẫn username |
| Snapshot/reset | S02 §2.3 | Chưa thấy snapshot trong export | Quy trình và thử tái lập |
| Evidence store | S02 §2.4; S06 §8 | CSV, ảnh, transcript, manifest cũ | Raw JSON/script thiếu, custody log |

Nguồn: [S02](../90-nguon/trich-xuat/S02-de-tai.md), [S04](../90-nguon/trich-xuat/S04-opsec.md), [S06](../90-nguon/trich-xuat/S06-dashboard.md), [S07](../90-nguon/trich-xuat/S07-cs1-en-cap-nhat.md).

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

`identity.md`, `duck-dns.png` và hình nhúng trong tài liệu có thể chứa tài khoản/token. Bản `duck-dns-redacted.png` đã có trong export. Không hiển thị lại token trên trang tổng hợp. [T019](../08-tasks/T019.md) theo dõi kiểm tra bản nộp và xử lý token với chủ tài khoản.

OPSEC gốc có các khẳng định tuyệt đối và chỉ dẫn cần rà. Wiki không coi văn bản hướng dẫn là bảo đảm an toàn hay bằng chứng phê duyệt. [T009](../08-tasks/T009.md) giữ việc kiểm chứng đó; [T004–T007](../05-ke-hoach/TASKS.md) giữ kiểm chứng lab/custody.
