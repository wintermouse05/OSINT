# Bộ công cụ: danh mục, đánh giá và tích hợp

[Trang chủ](../README.md) · [Bảng việc](../05-ke-hoach/TASKS.md) · [Nguồn](../90-nguon/README.md)

Mốc kiểm kê: 21/11/2026.

## Ba mức khác nhau

[S01 §2.5](../90-nguon/trich-xuat/S01-de-cuong.md) đưa ra: danh mục hơn 40 công cụ, đánh giá khoảng 15, tích hợp 5–15 công cụ CLI/API. MVP tháng 11/2026 chỉ cần 2–3 công cụ và một database. Chưa có bằng chứng đạt đủ các mức này trong export.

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

Danh sách này phản ánh nguồn lịch sử [S02](../90-nguon/trich-xuat/S02-de-tai.md), không xác nhận tình trạng hoạt động/giá/API hiện tại của từng công cụ. Một số tên là dịch vụ, phương pháp hoặc nguồn dữ liệu; cần thống nhất đơn vị đếm và tránh đếm trùng ExifTool.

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

Dùng [mẫu công cụ](../06-templates/DANH-GIA-CONG-CU.md): ID/nhóm; nguồn chính thức; version; target/scope; tham số; API/dependency; raw output/hash; thời lượng/lỗi; số kết quả/unique/overlap; xác minh mẫu; giới hạn; quyết định tích hợp.

Các nhánh việc: [T026 catalog](../08-tasks/T026.md), [T027 đánh giá](../08-tasks/T027.md), [T029 MVP](../08-tasks/T029.md), [T043 bộ tích hợp cuối kỳ](../08-tasks/T043.md), [T050 cheatsheet](../08-tasks/T050.md).
