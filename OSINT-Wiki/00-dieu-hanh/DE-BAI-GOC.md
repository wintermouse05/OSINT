# Đề bài gốc của Giảng viên (Nghiên cứu Bộ Công cụ OSINT)

[Trang chủ](../README.md) · [Phạm vi và quyết định](PHAM-VI-VA-QUYET-DINH.md) · [Bảng việc](../05-ke-hoach/TASKS.md)

> **Ghi chú đối chiếu:** Đây là bản chuyển Markdown từ tài liệu đề bài ban đầu (`NghienCuuOSINT.pdf` / nguồn `S03` trong [90-nguon/README.md](../90-nguon/README.md)). Cấu trúc 6 chương và yêu cầu nền tảng được giữ nguyên để tham khảo; tên đề tài, phạm vi Automated OSINT Platform (`D07`) và lộ trình 7 tháng (`09/2026–03/2027`) hiện áp dụng theo Đề cương chính thức (`S01`). Xem [DEC-01](PHAM-VI-VA-QUYET-DINH.md).

---

**ĐỀ TÀI:**
**NGHIÊN CỨU BỘ CÔNG CỤ OSINT: CÁC KỸ THUẬT THU THẬP VÀ PHÂN TÍCH THÔNG TIN NGUỒN MỞ PHỤC VỤ ĐIỀU TRA VÀ PHÒNG THỦ AN NINH MẠNG**

---

## PHẦN I. TỔNG QUAN VỀ ĐỀ TÀI

### 1.1. Lý do chọn đề tài

Trong kỷ nguyên số, lượng thông tin công khai (Open Source Information) trên Internet tăng trưởng theo cấp số nhân. Theo các báo cáo công nghiệp an ninh mạng, hơn 80% thông tin mà các điều tra viên, đội Red Team, Blue Team và cơ quan thực thi pháp luật sử dụng đến từ các nguồn mở. OSINT (Open Source Intelligence) đã trở thành một năng lực cốt lõi không thể thiếu trong các hoạt động:

- **Tấn công (Offensive):** Giai đoạn trinh sát (Reconnaissance) trong kiểm thử xâm nhập (Penetration Testing) và đánh giá Red Team.
- **Phòng thủ (Defensive):** Threat Intelligence, phát hiện rò rỉ dữ liệu, giám sát thương hiệu, phát hiện tấn công lừa đảo có chủ đích.
- **Điều tra số (Digital Forensics):** Truy vết tội phạm mạng, điều tra gian lận, hỗ trợ pháp lý.

Tuy nhiên, OSINT là con dao hai lưỡi. Việc thu thập thông tin nếu không tuân thủ pháp luật và đạo đức nghề nghiệp có thể vi phạm Luật An ninh mạng 2018, Luật Bảo vệ Dữ liệu Cá nhân (Nghị định 13/2023/NĐ-CP), cũng như các quy định quốc tế như GDPR. Vì vậy, đề tài này không chỉ tập trung vào khía cạnh kỹ thuật mà còn nhấn mạnh khuôn khổ pháp lý-đạo đức.

### 1.2. Mục tiêu đề tài

**Mục tiêu tổng quát:** Nghiên cứu một cách hệ thống các kỹ thuật OSINT, xây dựng môi trường tác nghiệp an toàn, làm chủ bộ công cụ chuyên dụng, và phát triển tư duy phân tích để áp dụng vào điều tra và phòng thủ an ninh mạng.

**Mục tiêu cụ thể:**
1. Nắm vững khái niệm, vòng đời chiến dịch OSINT và khuôn khổ pháp lý - đạo đức.
2. Xây dựng môi trường lab ẩn danh, an toàn (OPSEC) dựa trên máy ảo.
3. Làm chủ bộ công cụ OSINT cốt lõi, phân loại theo mục đích sử dụng.
4. Phát triển tư duy phân tích để xâu chuỗi thông tin thành tri thức có ý nghĩa.
5. Áp dụng vào một kịch bản thực tế (Case Study) để minh chứng tính khả thi.

### 1.3. Đối tượng và phạm vi nghiên cứu

**Đối tượng nghiên cứu:**
- Các khái niệm, mô hình, phương pháp luận về OSINT (Intelligence Cycle, OSINT Framework).
- Các công cụ OSINT mã nguồn mở phổ biến.
- Các quy định pháp luật Việt Nam và quốc tế liên quan đến thu thập thông tin.

**Phạm vi nghiên cứu:**
- Tập trung vào OSINT phục vụ mục đích **phòng thủ và điều tra hợp pháp**.
- Không thực hiện các hoạt động xâm nhập trái phép, không thu thập dữ liệu cá nhân của các đối tượng không đồng ý.
- Case study sử dụng dữ liệu của chính sinh viên/nhóm nghiên cứu hoặc các "honeypot" do nhóm tự dựng.

### 1.4. Phương pháp nghiên cứu

- **Phương pháp nghiên cứu tài liệu:** Phân tích các tài liệu học thuật, sách chuyên khảo (Michael Bazzell - *"Open Source Intelligence Techniques"*), tài liệu của SANS Institute, OWASP.
- **Phương pháp thực nghiệm:** Triển khai lab, thực hành công cụ trên các mục tiêu hợp pháp.
- **Phương pháp phân tích - tổng hợp:** Đối chiếu kết quả từ nhiều công cụ để rút ra kết luận.
- **Phương pháp case study:** Áp dụng kiến thức vào một tình huống điều tra cụ thể.

---

## PHẦN II. CẤU TRÚC NỘI DUNG CHI TIẾT

### CHƯƠNG 1: CƠ SỞ LÝ THUYẾT VỀ OSINT

#### 1.1. Định nghĩa và phân loại OSINT
- Định nghĩa theo NATO, US DoD, và các tổ chức an ninh mạng.
- Phân biệt OSINT với HUMINT, SIGINT, GEOINT, IMINT.
- Phân loại nguồn OSINT: Internet công khai, Deep Web, Dark Web (chỉ trong phạm vi cho phép), tài liệu chính phủ, mạng xã hội, dữ liệu kỹ thuật.

#### 1.2. Vòng đời chiến dịch OSINT (Intelligence Cycle)
Sáu giai đoạn của một chiến dịch OSINT bao gồm: lập kế hoạch và định hướng, thu thập, xử lý, phân tích, phổ biến (báo cáo), và phản hồi - đánh giá. Mỗi giai đoạn được trình bày kèm các tiêu chí đầu vào, đầu ra, công cụ hỗ trợ và rủi ro cần tránh.

#### 1.3. Khuôn khổ pháp lý và đạo đức
- Luật An ninh mạng Việt Nam 2018.
- Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân.
- Bộ Luật Hình sự (Điều 288 - Tội đưa hoặc sử dụng trái phép thông tin trên mạng).
- GDPR (EU), CCPA (California) - khi điều tra đối tượng quốc tế.
- Nguyên tắc đạo đức: ROE (Rules of Engagement), nguyên tắc tối thiểu hóa dữ liệu, nguyên tắc không gây hại (Do No Harm).

#### 1.4. Mô hình OPSEC (Operational Security) cho nhà phân tích OSINT
- Khái niệm "footprinting ngược" - khi đối tượng nhận ra mình đang bị điều tra.
- Năm bước OPSEC: nhận diện thông tin nhạy cảm, phân tích mối đe dọa, phân tích lỗ hổng, đánh giá rủi ro, áp dụng biện pháp bảo vệ.

---

### CHƯƠNG 2: XÂY DỰNG PHÒNG LAB OSINT (OSINT LAB ENVIRONMENT)

#### 2.1. Yêu cầu thiết kế phòng lab
- **Tính cô lập (Isolation):** tách biệt với máy chủ chính.
- **Tính ẩn danh (Anonymity):** che giấu danh tính thật.
- **Tính tái lập (Reproducibility):** có thể khôi phục về trạng thái sạch.
- **Tính an toàn (Safety):** phòng tránh nhiễm mã độc ngược lại.

#### 2.2. Kiến trúc phòng lab đề xuất

| Lớp | Thành phần | Vai trò |
| :--- | :--- | :--- |
| Lớp Host | Máy chủ vật lý (Windows/macOS/Linux) | Chạy hypervisor |
| Lớp Ảo hóa | VirtualBox / VMware Workstation Pro | Quản lý VM |
| Lớp Mạng | VPN (Mullvad/ProtonVPN), Tor (Whonix Gateway), Proxychains | Ẩn danh |
| Lớp OS Tác nghiệp | Kali Linux / Tsurugi Linux / Trace Labs OSINT VM | Môi trường công cụ |
| Lớp Trình duyệt | Firefox với container, profile riêng | Cô lập phiên |
| Lớp Định danh | Sock Puppet Accounts | Tài khoản ảo hợp pháp |

#### 2.3. Quy trình triển khai chi tiết
- Bước 1: Cài đặt hypervisor và tạo VM Kali Linux / Trace Labs OSINT VM.
- Bước 2: Cấu hình Whonix Gateway hoặc VPN chain.
- Bước 3: Cài đặt và cấu hình các công cụ cốt lõi.
- Bước 4: Thiết lập "Sock Puppet" - tài khoản nhân vật ảo có lịch sử hợp lý phục vụ điều tra trên mạng xã hội (tuân thủ ToS từng nền tảng).
- Bước 5: Chụp snapshot trạng thái sạch.

#### 2.4. Quản lý dữ liệu và bằng chứng
- Cấu trúc thư mục lưu trữ theo case.
- Hashing (SHA-256) để đảm bảo tính toàn vẹn của bằng chứng.
- Ghi chép nhật ký điều tra (Investigation Log) theo chuẩn chain of custody.

---

### CHƯƠNG 3: BỘ CÔNG CỤ OSINT - PHÂN LOẠI VÀ THỰC HÀNH

#### 3.1. Khung phân loại công cụ theo mục tiêu

| Nhóm | Mục đích | Công cụ tiêu biểu |
| :--- | :--- | :--- |
| Trinh sát tên miền & hạ tầng | Thu thập thông tin DNS, subdomain, WHOIS | Amass, Subfinder, Sublist3r, theHarvester, DNSdumpster, SecurityTrails |
| Quét cổng & dịch vụ thụ động | Phát hiện dịch vụ phơi lộ | Shodan, Censys, ZoomEye, FOFA |
| Trinh sát Email & Username | Truy vết identity | Holehe, Sherlock, Maigret, Hunter.io, EmailRep |
| Phân tích mạng xã hội (SOCMINT) | Thu thập từ MXH | Twint (Twitter), Instaloader, OSINT Industries, Social Searcher |
| Phân tích hình ảnh & địa lý (GEOINT/IMINT) | Reverse image search, geolocation | Google Lens, TinEye, Yandex Images, ExifTool, GeoSpy AI |
| Tìm kiếm mã nguồn & rò rỉ dữ liệu | Phát hiện thông tin lộ | GitHub Dorking, Trufflehog, Gitleaks, HaveIBeenPwned, Dehashed |
| Phân tích metadata tài liệu | Trích xuất EXIF, metadata file | ExifTool, FOCA, Metagoofil |
| Trực quan hóa & liên kết | Vẽ sơ đồ quan hệ | Maltego CE, SpiderFoot, OSINT Framework |
| Thu thập tin tức & dark web | Monitoring | Google Dorks, Onion Search Engine, Ahmia |

#### 3.2. Thực hành chi tiết theo từng nhóm
Mỗi nhóm công cụ được trình bày theo cấu trúc thống nhất: giới thiệu, cài đặt, cú pháp cơ bản, ví dụ thực tế trên mục tiêu hợp pháp (ví dụ: chính website của nhóm nghiên cứu hoặc các domain công khai cho phép kiểm thử như `scanme.nmap.org`), phân tích kết quả, hạn chế và lưu ý đạo đức.

#### 3.3. Kỹ thuật Google Dorking nâng cao
Tổng hợp các toán tử và mẫu dork phục vụ phát hiện thông tin nhạy cảm bị lộ (file cấu hình, backup, credential), ứng dụng cho cả tấn công lẫn phòng thủ (phát hiện sớm thông tin của tổ chức bị lộ trên Internet).

#### 3.4. Tự động hóa với SpiderFoot và Maltego
- Cấu hình modules.
- Xây dựng transform cho Maltego.
- Kết nối API (Shodan, VirusTotal, HIBP).

---

### CHƯƠNG 4: TƯ DUY PHÂN TÍCH VÀ KỸ THUẬT XÂU CHUỖI THÔNG TIN

#### 4.1. Mô hình phân tích Pivot & Pivot Point
Pivot là kỹ thuật chuyển từ một mẩu thông tin (data point) sang phát hiện các mẩu thông tin liên quan. Ví dụ: từ một email → username → tài khoản MXH → bạn bè → ảnh đại diện → reverse image search → tài khoản khác → địa điểm thường lui tới.

#### 4.2. Các loại Pivot Point quan trọng
- Email Address Pivot.
- Username Pivot.
- Phone Number Pivot.
- IP Address & Domain Pivot.
- Image Pivot (Reverse Image, EXIF).
- Cryptocurrency Wallet Pivot.

#### 4.3. Phương pháp đánh giá độ tin cậy thông tin
Áp dụng mô hình **Admiralty Code** (NATO) với thang đo nguồn (A-F) và thang đo thông tin (1-6) để đánh giá mức độ tin cậy của từng mẩu dữ liệu thu thập được.

#### 4.4. Báo cáo OSINT chuyên nghiệp
- Cấu trúc một báo cáo: Executive Summary, Methodology, Findings, Evidence, Conclusion, Recommendations.
- Trình bày bằng chứng có khả năng được chấp nhận trong điều tra.
- Sử dụng timeline và link analysis chart.

---

### CHƯƠNG 5: NGHIÊN CỨU TÌNH HUỐNG (CASE STUDY)

#### 5.1. Case Study 1: Điều tra rò rỉ dữ liệu giả lập
Kịch bản: Nhóm nghiên cứu tự tạo một "honeypot" - một website giả với credentials giả và để chúng "rò rỉ" lên các paste site công khai. Sau đó dùng OSINT để:
- Phát hiện thông tin bị lộ qua HaveIBeenPwned, Dehashed.
- Truy vết nguồn rò rỉ qua Google Dorks, GitHub Dorks.
- Đánh giá tác động và đề xuất biện pháp khắc phục.

#### 5.2. Case Study 2: Đánh giá External Attack Surface
Đối tượng: Một domain do nhóm tự sở hữu hoặc một domain công khai cho phép kiểm thử.
- Thu thập subdomain, dịch vụ phơi lộ.
- Phát hiện công nghệ sử dụng.
- Phát hiện metadata trong tài liệu công khai.
- Tổng hợp báo cáo "Attack Surface Report".

#### 5.3. Case Study 3: Phát hiện và phân tích chiến dịch Phishing
- Sử dụng OSINT (urlscan.io, PhishTank, VirusTotal, certificate transparency log) để theo dõi domain phishing mới đăng ký nhái thương hiệu.
- Phân tích hạ tầng kẻ tấn công.
- Xây dựng quy trình cảnh báo sớm.

---

### CHƯƠNG 6: ĐỀ XUẤT GIẢI PHÁP VÀ ĐÓNG GÓP CỦA ĐỀ TÀI

#### 6.1. Bộ tài liệu chuẩn hóa (Deliverables)
- Tài liệu hướng dẫn xây dựng OSINT Lab (PDF).
- Cheatsheet bộ công cụ OSINT phân loại theo mục tiêu.
- Playbook 3 case study với báo cáo mẫu.
- Mẫu báo cáo OSINT chuyên nghiệp.

#### 6.2. Công cụ tổng hợp (tùy chọn - đóng góp kỹ thuật)
Xây dựng một script/dashboard nhỏ tổng hợp kết quả từ nhiều công cụ (ví dụ: Python script orchestrate theHarvester + Amass + Subfinder + httpx + nuclei và xuất báo cáo HTML/JSON thống nhất). Đây là đóng góp kỹ thuật bổ sung làm tăng giá trị thực tiễn của khóa luận.

#### 6.3. Khuyến nghị cho tổ chức
- Quy trình giám sát OSINT cho doanh nghiệp Việt Nam.
- Bộ chỉ số đo lường (KPI) cho hoạt động OSINT phòng thủ.

---

## PHẦN III. KIỂM TRA TÍNH KHẢ THI

### 3.1. Khả thi về mặt kỹ thuật

| Yếu tố | Đánh giá | Ghi chú |
| :--- | :--- | :--- |
| Tài nguyên phần cứng | Khả thi cao | Cấu hình tối thiểu: 8GB RAM, 100GB SSD, CPU hỗ trợ ảo hóa - phù hợp laptop sinh viên |
| Tài nguyên phần mềm | Khả thi cao | Đa số công cụ mã nguồn mở, miễn phí |
| API có phí | Khả thi trung bình | Shodan, Maltego có gói free/student; HIBP có API miễn phí giới hạn |
| Kiến thức nền tảng | Khả thi cao | Sinh viên chuyên ngành ANM đã có nền tảng mạng, Linux, scripting |

### 3.2. Khả thi về mặt thời gian
Đề xuất khung thời gian thực hiện trong khoảng 15-16 tuần (một học kỳ chuẩn của khóa luận): 2 tuần nghiên cứu lý thuyết và pháp lý, 2 tuần xây dựng lab, 4 tuần làm chủ công cụ, 3 tuần thực hiện case study, 2 tuần viết báo cáo và làm slide, các tuần còn lại dự phòng.

### 3.3. Khả thi về mặt pháp lý và đạo đức
Đây là điểm cần đặc biệt lưu ý. Đề tài đảm bảo tính khả thi pháp lý nhờ:
- **Mục tiêu phòng thủ và điều tra hợp pháp** - không thực hiện hoạt động tấn công.
- **Sử dụng mục tiêu hợp pháp:** tự dựng honeypot, sử dụng domain do nhóm sở hữu, hoặc các target công khai cho phép kiểm thử như `scanme.nmap.org`, hackthebox, tryhackme.
- **Có cam kết đạo đức đính kèm khóa luận**, được giảng viên hướng dẫn phê duyệt.
- **Không thu thập dữ liệu cá nhân của bên thứ ba** khi chưa có sự đồng ý.

### 3.4. Khả thi về mặt học thuật
- Có nhiều tài liệu nguồn mở chất lượng (SANS, OWASP, sách Michael Bazzell, IntelTechniques).
- Có cộng đồng nghiên cứu mạnh (Trace Labs, Bellingcat).
- Phù hợp với chương trình đào tạo chuyên ngành An Ninh Mạng.
- Có thể mở rộng thành luận văn thạc sĩ ở các hướng: OSINT tự động hóa bằng AI/LLM, OSINT trên dark web, counter-OSINT.

### 3.5. Rủi ro và giải pháp giảm thiểu

| Rủi ro | Mức độ | Giải pháp |
| :--- | :--- | :--- |
| Vi phạm pháp luật khi thực hành | Cao | Thiết lập ROE rõ ràng, chỉ test trên mục tiêu hợp pháp, có giảng viên giám sát |
| Lộ danh tính nhà nghiên cứu | Trung bình | Tuân thủ OPSEC, sử dụng VM + VPN + sock puppet |
| Bị nhiễm mã độc ngược | Thấp | Cô lập VM, snapshot, không mở file lạ trên host |
| Công cụ thay đổi/ngừng hoạt động | Trung bình | Chuẩn bị nhiều công cụ thay thế cho cùng mục đích |
| Phụ thuộc API có phí | Thấp | Ưu tiên công cụ free, đăng ký gói student/trial |

---

## TÀI LIỆU THAM KHẢO DỰ KIẾN

1. Michael Bazzell (2023). *Open Source Intelligence Techniques: Resources for Searching and Analyzing Online Information*, 10th Edition.
2. Nihad Hassan, Rami Hijazi (2018). *Open Source Intelligence Methods and Tools*. Apress.
3. SANS Institute. *SEC487: Open-Source Intelligence (OSINT) Gathering and Analysis*.
4. Bellingcat. *Online Investigation Toolkit*.
5. OWASP. *OWASP Web Security Testing Guide - Information Gathering*.
6. Quốc hội Việt Nam (2018). *Luật An ninh mạng số 24/2018/QH14*.
7. Chính phủ Việt Nam (2023). *Nghị định 13/2023/NĐ-CP về Bảo vệ Dữ liệu Cá nhân*.
8. NATO (2001). *NATO Open Source Intelligence Handbook*.

---

## KẾT LUẬN VỀ TÍNH KHẢ THI

Đề tài **"Nghiên cứu và Bộ Công cụ OSINT"** là một đề tài **hoàn toàn khả thi** cho khóa luận tốt nghiệp đại học chuyên ngành An Ninh Mạng tại Khoa CNTT, Trường ĐH Khoa học Tự nhiên - ĐHQG TP.HCM, với các điểm mạnh nổi bật: tính thời sự cao trong bối cảnh an ninh mạng Việt Nam, cân bằng giữa lý thuyết - thực hành - pháp lý, phù hợp với năng lực và tài nguyên của sinh viên năm cuối, có sản phẩm đầu ra cụ thể (lab + toolkit + case study + báo cáo), có khả năng mở rộng nghiên cứu sau đại học.

Tuy nhiên, để đảm bảo thành công, sinh viên cần đặc biệt chú trọng **khía cạnh pháp lý-đạo đức** xuyên suốt quá trình thực hiện, tham vấn chặt chẽ với giảng viên hướng dẫn về phạm vi và đối tượng nghiên cứu.
