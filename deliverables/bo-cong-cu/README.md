# Bộ Công cụ OSINT (`bo-cong-cu/`) — Hạng mục `D04`

Thư mục này lưu trữ toàn bộ tài liệu Chương `3` của dự án tốt nghiệp, bao gồm mô hình tổng quan `44` công cụ thuộc `9` nhóm, `9` tệp hướng dẫn thực hành chi tiết theo từng nhóm, kỹ thuật `Google Dorking` nâng cao, tự động hóa `SpiderFoot` và `Maltego CE`, đánh giá định lượng `15` công cụ và kiến trúc tích hợp `10` công cụ vào `platform/`.

## 1. Cấu trúc Thư mục `bo-cong-cu/`

```text
bo-cong-cu/
├── README.md
├── tong-quan-bo-cong-cu.md
├── dorking-va-tu-dong-hoa.md
├── danh-gia-15-cong-cu.md
├── quyet-dinh-tich-hop-nen-tang.md
└── thuc-hanh-nhom/
    ├── nhom-01-ten-mien-ha-tang.md
    ├── nhom-02-dich-vu-phoi-lo.md
    ├── nhom-03-email-username.md
    ├── nhom-04-mang-xa-hoi.md
    ├── nhom-05-hinh-anh-dia-ly.md
    ├── nhom-06-ma-nguon-ro-ri.md
    ├── nhom-07-metadata-tai-lieu.md
    ├── nhom-08-truc-quan-hoa-lien-ket.md
    └── nhom-09-tim-kiem-giam-sat.md
```

## 2. Bản đồ Tài liệu

| Tệp tài liệu | Nội dung chính |
| :--- | :--- |
| [tong-quan-bo-cong-cu.md](tong-quan-bo-cong-cu.md) | Mô hình `3` tầng, danh mục `44` công cụ (`9` nhóm), ma trận phối hợp và bảng tra cứu nhanh |
| [thuc-hanh-nhom/nhom-01-ten-mien-ha-tang.md](thuc-hanh-nhom/nhom-01-ten-mien-ha-tang.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `8` công cụ Nhóm `01` |
| [thuc-hanh-nhom/nhom-02-dich-vu-phoi-lo.md](thuc-hanh-nhom/nhom-02-dich-vu-phoi-lo.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `02` |
| [thuc-hanh-nhom/nhom-03-email-username.md](thuc-hanh-nhom/nhom-03-email-username.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `03` |
| [thuc-hanh-nhom/nhom-04-mang-xa-hoi.md](thuc-hanh-nhom/nhom-04-mang-xa-hoi.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `04` |
| [thuc-hanh-nhom/nhom-05-hinh-anh-dia-ly.md](thuc-hanh-nhom/nhom-05-hinh-anh-dia-ly.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `05` |
| [thuc-hanh-nhom/nhom-06-ma-nguon-ro-ri.md](thuc-hanh-nhom/nhom-06-ma-nguon-ro-ri.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `06` |
| [thuc-hanh-nhom/nhom-07-metadata-tai-lieu.md](thuc-hanh-nhom/nhom-07-metadata-tai-lieu.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `07` |
| [thuc-hanh-nhom/nhom-08-truc-quan-hoa-lien-ket.md](thuc-hanh-nhom/nhom-08-truc-quan-hoa-lien-ket.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `08` |
| [thuc-hanh-nhom/nhom-09-tim-kiem-giam-sat.md](thuc-hanh-nhom/nhom-09-tim-kiem-giam-sat.md) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `09` |
| [dorking-va-tu-dong-hoa.md](dorking-va-tu-dong-hoa.md) | Kỹ thuật `Google Dorking` nâng cao, `SpiderFoot` và Transform cho `Maltego CE` |
| [danh-gia-15-cong-cu.md](danh-gia-15-cong-cu.md) | Đánh giá định lượng `15` công cụ CLI và API làm cơ sở chọn lọc Tầng `3` |
| [quyet-dinh-tich-hop-nen-tang.md](quyet-dinh-tich-hop-nen-tang.md) | Lựa chọn `10` công cụ tích hợp vào `platform/`, lý do loại `5` công cụ và cơ chế dự phòng |

## 3. Quy chuẩn Phạm vi và Bằng chứng

- Mọi lệnh thực nghiệm thu thập chỉ thực thi trên hai nhóm mục tiêu hợp pháp gồm máy chủ kiểm thử công khai (`scanme.nmap.org`) và hạ tầng giả lập do nhóm tự dựng (`osint-lab-cs2.tech`, `203.0.113.10`, kho lưu trữ Git thử nghiệm, tài khoản thử nghiệm riêng).
- Dữ liệu thô từ quá trình đánh giá `15` công cụ được lưu nguyên trạng kèm mã băm `SHA-256` trước khi chuẩn hóa.
- Các dịch vụ thương mại yêu cầu tài khoản trả phí (`FOFA`, `OSINT Industries`, `Intelligence X`, `HaveIBeenPwned` API) được phân tích rõ cơ chế, giới hạn gói phí và cấu hình theo đúng quy tắc phạm vi.
