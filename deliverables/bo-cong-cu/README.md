# Bộ Công cụ OSINT (`bo-cong-cu/`) — Hạng mục `D04`

**Điều hướng nhanh:** [Trang chủ](../../README.md) · [Bàn giao (`Deliverables`)](../README.md) · [Bộ công cụ (`D04`)](README.md) · [Dữ liệu & Bằng chứng](../../data/README.md) · [OSINT WikiHub](../../OSINT-Wiki/README.md)

Thư mục này lưu trữ toàn bộ tài liệu Chương `3` của dự án tốt nghiệp, bao gồm mô hình tổng quan `44` công cụ thuộc `9` nhóm, `9` tệp hướng dẫn thực hành chi tiết theo từng nhóm, kỹ thuật `Google Dorking` nâng cao, tự động hóa `SpiderFoot` và `Maltego CE`, đánh giá định lượng `15` công cụ và kiến trúc tích hợp `10` công cụ vào `platform/`. Mỗi tài liệu được tổ chức thành một thư mục riêng chứa cặp tệp `.tex` và `.pdf` chuẩn `13pt` khổ dọc.

## 1. Cấu trúc Thư mục `bo-cong-cu/`

```text
bo-cong-cu/
├── README.md
├── tong-quan-bo-cong-cu/ (.tex, .pdf)
├── dorking-va-tu-dong-hoa/ (.tex, .pdf)
├── danh-gia-15-cong-cu/ (.tex, .pdf)
├── quyet-dinh-tich-hop-nen-tang/ (.tex, .pdf)
└── thuc-hanh-nhom/
    ├── nhom-01-ten-mien-ha-tang/ (.tex, .pdf)
    ├── nhom-02-dich-vu-phoi-lo/ (.tex, .pdf)
    ├── nhom-03-email-username/ (.tex, .pdf)
    ├── nhom-04-mang-xa-hoi/ (.tex, .pdf)
    ├── nhom-05-hinh-anh-dia-ly/ (.tex, .pdf)
    ├── nhom-06-ma-nguon-ro-ri/ (.tex, .pdf)
    ├── nhom-07-metadata-tai-lieu/ (.tex, .pdf)
    ├── nhom-08-truc-quan-hoa-lien-ket/ (.tex, .pdf)
    └── nhom-09-tim-kiem-giam-sat/ (.tex, .pdf)
```

## 2. Bản đồ Tài liệu

| Tài liệu | Định dạng PDF | Nguồn LaTeX | Nội dung chính |
| :--- | :--- | :--- | :--- |
| Tổng quan bộ công cụ | [PDF](tong-quan-bo-cong-cu/tong-quan-bo-cong-cu.pdf) | [TEX](tong-quan-bo-cong-cu/tong-quan-bo-cong-cu.tex) | Mô hình `3` tầng, danh mục `44` công cụ (`9` nhóm), ma trận phối hợp và bảng tra cứu nhanh |
| Nhóm `01`: Tên miền & Hạ tầng | [PDF](thuc-hanh-nhom/nhom-01-ten-mien-ha-tang/nhom-01-ten-mien-ha-tang.pdf) | [TEX](thuc-hanh-nhom/nhom-01-ten-mien-ha-tang/nhom-01-ten-mien-ha-tang.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `8` công cụ Nhóm `01` |
| Nhóm `02`: Dịch vụ phơi lộ | [PDF](thuc-hanh-nhom/nhom-02-dich-vu-phoi-lo/nhom-02-dich-vu-phoi-lo.pdf) | [TEX](thuc-hanh-nhom/nhom-02-dich-vu-phoi-lo/nhom-02-dich-vu-phoi-lo.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `02` |
| Nhóm `03`: Email & Username | [PDF](thuc-hanh-nhom/nhom-03-email-username/nhom-03-email-username.pdf) | [TEX](thuc-hanh-nhom/nhom-03-email-username/nhom-03-email-username.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `03` |
| Nhóm `04`: Mạng xã hội | [PDF](thuc-hanh-nhom/nhom-04-mang-xa-hoi/nhom-04-mang-xa-hoi.pdf) | [TEX](thuc-hanh-nhom/nhom-04-mang-xa-hoi/nhom-04-mang-xa-hoi.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `04` |
| Nhóm `05`: Hình ảnh & Địa lý | [PDF](thuc-hanh-nhom/nhom-05-hinh-anh-dia-ly/nhom-05-hinh-anh-dia-ly.pdf) | [TEX](thuc-hanh-nhom/nhom-05-hinh-anh-dia-ly/nhom-05-hinh-anh-dia-ly.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `05` |
| Nhóm `06`: Mã nguồn & Rò rỉ | [PDF](thuc-hanh-nhom/nhom-06-ma-nguon-ro-ri/nhom-06-ma-nguon-ro-ri.pdf) | [TEX](thuc-hanh-nhom/nhom-06-ma-nguon-ro-ri/nhom-06-ma-nguon-ro-ri.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `5` công cụ Nhóm `06` |
| Nhóm `07`: Metadata tài liệu | [PDF](thuc-hanh-nhom/nhom-07-metadata-tai-lieu/nhom-07-metadata-tai-lieu.pdf) | [TEX](thuc-hanh-nhom/nhom-07-metadata-tai-lieu/nhom-07-metadata-tai-lieu.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `07` |
| Nhóm `08`: Trực quan hóa liên kết | [PDF](thuc-hanh-nhom/nhom-08-truc-quan-hoa-lien-ket/nhom-08-truc-quan-hoa-lien-ket.pdf) | [TEX](thuc-hanh-nhom/nhom-08-truc-quan-hoa-lien-ket/nhom-08-truc-quan-hoa-lien-ket.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `08` |
| Nhóm `09`: Tìm kiếm & Giám sát | [PDF](thuc-hanh-nhom/nhom-09-tim-kiem-giam-sat/nhom-09-tim-kiem-giam-sat.pdf) | [TEX](thuc-hanh-nhom/nhom-09-tim-kiem-giam-sat/nhom-09-tim-kiem-giam-sat.tex) | Chi tiết cài đặt, cú pháp, ví dụ và phân tích `4` công cụ Nhóm `09` |
| Dorking và Tự động hóa | [PDF](dorking-va-tu-dong-hoa/dorking-va-tu-dong-hoa.pdf) | [TEX](dorking-va-tu-dong-hoa/dorking-va-tu-dong-hoa.tex) | Kỹ thuật `Google Dorking` nâng cao, `SpiderFoot` và Transform cho `Maltego CE` |
| Đánh giá `15` công cụ | [PDF](danh-gia-15-cong-cu/danh-gia-15-cong-cu.pdf) | [TEX](danh-gia-15-cong-cu/danh-gia-15-cong-cu.tex) | Đánh giá định lượng `15` công cụ CLI và API làm cơ sở chọn lọc Tầng `3` |
| Quyết định tích hợp nền tảng | [PDF](quyet-dinh-tich-hop-nen-tang/quyet-dinh-tich-hop-nen-tang.pdf) | [TEX](quyet-dinh-tich-hop-nen-tang/quyet-dinh-tich-hop-nen-tang.tex) | Lựa chọn `10` công cụ tích hợp vào `platform/`, lý do loại `5` công cụ và cơ chế dự phòng |

## 3. Quy chuẩn Phạm vi và Bằng chứng

- Mọi lệnh thực nghiệm thu thập chỉ thực thi trên các mục tiêu hợp pháp gồm máy chủ kiểm thử công khai (`nmap.org`, `scanme.nmap.org`, `45.33.32.156`) và dữ liệu giả lập của phòng lab (`osinlab353`, `osintlab123@protonmail.com`, kho lưu trữ `repo-thu-nghiem-v2`, tệp mẫu `company_profile.pdf`).
- Dữ liệu thô từ quá trình đánh giá `15` công cụ được lưu nguyên trạng theo từng thư mục công cụ tại `data/tools/raw/` kèm `10` ảnh chụp đối chiếu trong `data/tools/` và mã băm `SHA-256` trong `data/manifests/tools.sha256`.
- Các dịch vụ thương mại yêu cầu tài khoản trả phí (`FOFA`, `OSINT Industries`, `Intelligence X`, `HaveIBeenPwned` API) được phân tích rõ cơ chế, giới hạn gói phí và cấu hình theo đúng quy tắc phạm vi.
