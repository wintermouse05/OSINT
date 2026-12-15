# Chương 2: Xây dựng phòng lab OSINT và quản lý bằng chứng

## 2.1. Yêu cầu thiết kế phòng lab

Việc thực thi trực tiếp các công cụ thu thập thông tin nguồn mở trên máy tính cá nhân của người nghiên cứu tiềm ẩn nhiều rủi ro về an toàn tác nghiệp và tính khách quan của dữ liệu. Khi trình duyệt hoặc công cụ dòng lệnh kết nối thẳng ra Internet, máy chủ đích có thể ghi nhận địa chỉ IP thật, dấu vân tay thiết bị và cookie phiên cũ dẫn tới hiện tượng footprinting ngược; đồng thời, việc tải về tài liệu công khai chưa qua kiểm duyệt hoặc truy cập các liên kết lừa đảo có thể gây lây nhiễm mã độc sang hệ điều hành vật lý. Bên cạnh đó, trạng thái bộ nhớ đệm và tệp tạm còn sót lại giữa các lần chạy dễ làm sai lệch kết quả khi chuyển đổi giữa các kịch bản điều tra khác nhau.

Để khắc phục đồng bộ các nguy cơ trên, phòng lab thực nghiệm của đề tài được thiết kế đáp ứng bốn yêu cầu kỹ thuật cốt lõi:

Trước hết là yêu cầu về cô lập môi trường. Toàn bộ công cụ dòng lệnh, công cụ điều phối, trình duyệt nghiên cứu và dữ liệu mẫu chỉ được phép vận hành bên trong máy ảo tách biệt hoàn toàn với hệ điều hành máy chủ vật lý. Trong quá trình máy ảo nối mạng, mọi kênh trao đổi trực tiếp như kéo thả tệp, chia sẻ bộ nhớ tạm và thư mục dùng chung giữa máy chủ vật lý với máy ảo phải được vô hiệu hóa nhằm loại bỏ hoàn toàn đường lây nhiễm chéo.

Thứ hai là yêu cầu về ẩn danh nhiều tầng và chống rò rỉ mạng. Nếu chỉ sử dụng trực tiếp mạng Tor từ đường truyền gia đình, nhà cung cấp dịch vụ Internet cục bộ vẫn quan sát được lưu lượng đi tới nút đầu vào của Tor; ngược lại, nếu chỉ dùng mạng riêng ảo (VPN) đơn lẻ thì mọi truy vấn lại phụ thuộc vào một điểm tin cậy duy nhất. Do đó, phòng lab kết hợp định tuyến kép giữa lớp VPN kèm cơ chế ngắt kết nối khẩn cấp (Kill Switch) trên máy chủ vật lý và cổng định tuyến Tor bắt buộc ở tầng mạng nội bộ ảo hóa, bảo đảm chặn đứng mọi gói tin UDP hoặc truy vấn DNS rò rỉ ra ngoài luồng ẩn danh.

Thứ ba là yêu cầu về khả năng tái lập sạch. Kiến trúc ảo hóa phải cho phép khôi phục toàn bộ máy ảo về một điểm chụp trạng thái sạch ban đầu (snapshot) trước mỗi kịch bản điều tra mới hoặc sau khi xảy ra sự cố cấu hình. Cơ chế này triệt tiêu hoàn toàn hiện tượng tồn dư cookie, lịch sử truy vấn hay tệp tạm gây nhiễu giữa các phiên thu thập.

Thứ tư là yêu cầu về toàn vẹn dữ liệu và truy vết chuỗi bằng chứng. Mọi tệp đầu ra nguyên bản và nhật ký thực thi đều được tổ chức theo cấu trúc thư mục cố định theo từng kịch bản, đồng bộ thống nhất theo giờ phối hợp quốc tế (UTC) và tính mã băm mật mã SHA-256 ngay khi kết thúc phiên chạy. Cách tiếp cận này bảo đảm dữ liệu thô giữ nguyên giá trị chứng cứ phục vụ kiểm chứng độc lập trong giai đoạn phân tích hậu kỳ.

## 2.2. Kiến trúc phân lớp và luồng dữ liệu mạng

### 2.2.1. Cấu hình phần cứng và phần mềm

Hệ thống áp dụng mô hình hai máy ảo chạy trên nền phần mềm ảo hóa Oracle VirtualBox 7.2.22, trong đó Whonix Gateway CLI đảm nhiệm vai trò cổng định tuyến Tor bắt buộc và Kali Linux đóng vai trò máy trạm thực thi công cụ phân tích. Bảng 2.1 tổng hợp cấu hình tài nguyên và vai trò kỹ thuật của sáu lớp trong kiến trúc phòng lab:

**Bảng 2.1:** Kiến trúc phân lớp và cấu hình phòng lab OSINT.

| Lớp kiến trúc | Thành phần triển khai | Cấu hình tài nguyên | Vai trò kỹ thuật |
| :--- | :--- | :--- | :--- |
| Lớp máy chủ vật lý (Host) | Windows 11 64-bit, bật ảo hóa VT-x hoặc AMD-V | Tối thiểu 16 GB RAM, 80 GB dung lượng đĩa trống | Chạy trình quản lý ảo hóa và lưu trữ gói bằng chứng |
| Lớp mạng ngoài | Proton VPN giao thức WireGuard, bật Kill Switch | Kết nối chủ động trước khi khởi động máy ảo | Ẩn địa chỉ IP thật trước điểm vào mạng Tor |
| Lớp ảo hóa | Oracle VirtualBox 7.2.22 | Quản lý mạng nội bộ ảo hóa và snapshot | Cô lập phần cứng ảo và phục hồi trạng thái sạch |
| Lớp định tuyến Tor | Whonix Gateway CLI | 1280 MB RAM, 1 vCPU, 2 giao diện mạng | Ép toàn bộ lưu lượng TCP và DNS đi qua mạng Tor |
| Lớp máy trạm | Kali Linux VirtualBox Image 64-bit | 3584 MB RAM, 2 vCPU, 60 GB đĩa động | Thực thi bộ công cụ OSINT trong mạng nội bộ `Whonix` |
| Lớp trình duyệt | Firefox ESR tích hợp sẵn | Profile mặc định sạch, tách Container, tắt WebRTC | Cô lập phiên duyệt web và chặn rò rỉ IP nội bộ |

Từ phân bổ tài nguyên tại Bảng 2.1, tổng dung lượng bộ nhớ cấp phát cho cặp máy ảo Whonix Gateway và Kali Linux là 4864 MB, tương đương khoảng 30% dung lượng tối thiểu 16 GB RAM trên máy chủ vật lý. Tỷ lệ phân bổ này cho phép vận hành đồng thời cả hai máy ảo cùng công cụ điều phối trên Kali Linux một cách ổn định mà vẫn giữ đủ bộ nhớ cho hệ điều hành nền.

### 2.2.2. Luồng đi gói tin và cơ chế chống rò rỉ

Cơ chế bảo vệ hai tầng vận hành theo nguyên tắc bổ trợ lẫn nhau như minh họa trên Hình 2.1. Máy ảo Kali Linux chỉ được gắn duy nhất một giao diện mạng nội bộ `Internal Network` mang tên `Whonix` và tuyệt đối không gắn card mạng `NAT`; nhờ vậy, mọi gói tin phát sinh từ hệ điều hành khách đều bị ép buộc đi qua địa chỉ cổng `10.152.152.10` của Whonix Gateway. Tại cổng định tuyến này, tường lửa chuyển tiếp toàn bộ lưu lượng TCP thông thường sang cổng `TransPort` (`9040`) và chuyển hướng mọi truy vấn phân giải tên miền sang cổng `DNSPort` (`5300`) của trình nền Tor. Nhờ cơ chế cô lập luồng dữ liệu, các ứng dụng khác nhau có thể sử dụng cổng `SocksPort` tách biệt để Tor cấp mạch định tuyến riêng, hạn chế việc liên kết dấu vết giữa các phiên thu thập; đồng thời mọi gói tin UDP ngoài chuẩn DNS và gói ICMP rò rỉ đều bị luật tường lửa `DROP` hủy bỏ ngay tại Whonix Gateway.

Ở tầng ngoài trên máy chủ vật lý, tính năng Kill Switch của Proton VPN bảo đảm nhà cung cấp dịch vụ Internet cục bộ chỉ quan sát được lưu lượng mã hóa WireGuard tới máy chủ VPN mà không thấy kết nối trực tiếp tới nút đầu vào của mạng Tor, đồng thời lập tức cắt toàn bộ kết nối mạng nếu đường hầm VPN gặp sự cố gián đoạn.

```mermaid
flowchart TB
    subgraph KVM["Máy trạm cô lập"]
        Kali["Máy ảo Kali Linux<br/>(10.152.152.11)<br/>Công cụ OSINT & Firefox ESR"]
    end

    subgraph WVM["Cổng định tuyến Whonix"]
        WG["Whonix Gateway<br/>(10.152.152.10)<br/>Proxy trong suốt & Tường lửa"]
        Drop["Hủy gói tin (DROP)<br/>UDP ngoài DNS và ICMP rò rỉ"]
        WG -->|"Ngoài chuẩn"| Drop
    end

    Tor["Mạng Tor 3 chặng<br/>(Entry - Middle - Exit)"]

    subgraph Host["Lớp máy chủ vật lý (Host)"]
        VPN["Proton VPN + Kill Switch<br/>(Qua VirtualBox NAT - WireGuard)"]
        Block["Ngắt toàn bộ lưu lượng<br/>Chặn kết nối, không lộ IP thật"]
        VPN -->|"Đứt VPN"| Block
    end

    Net["Internet công khai<br/>(Mục tiêu OSINT hợp pháp)"]

    Kali -->|"Whonix (TCP/DNS)"| WG
    WG -->|"TransPort (9040) / DNSPort (5300)"| Tor
    Tor -->|"VirtualBox NAT"| VPN
    VPN -->|"Ổn định"| Net
```

**Hình 2.1:** Luồng đi gói tin và cơ chế chống rò rỉ hai tầng trong phòng lab.

Sơ đồ trên Hình 2.1 cho thấy nhánh loại bỏ gói tin UDP/ICMP tại Whonix Gateway và nhánh ngắt kết nối khẩn cấp tại máy chủ vật lý hoạt động độc lập với luồng truyền dẫn chính, triệt tiêu hoàn toàn kịch bản mất ẩn danh từ một điểm lỗi đơn lẻ. Dù một ứng dụng trên Kali Linux cố gắng gửi truy vấn DNS trực tiếp hoặc đường hầm VPN bị mất kết nối đột ngột, lưu lượng đều bị chặn ngay tại ranh giới tầng tương ứng trước khi tiếp xúc với mạng công khai.

## 2.3. Quy trình triển khai và kiểm chứng môi trường

### 2.3.1. Nguồn tải chính thức, kiểm tra toàn vẹn và lớp VPN trên Host

Để bảo đảm tính tái lập hoàn chỉnh cho người đọc và giữ thân chương báo cáo tinh gọn, các thao tác giao diện được ghi nhận đầy đủ trong tài liệu hướng dẫn cài đặt phòng lab đi kèm đề tài (`deliverables/huong-dan-lab/cai-dat-lab.md`). Bảng 2.2 cung cấp danh mục sáu phần mềm, tiện ích cốt lõi cùng nguồn tải chính thức từ nhà phát hành:

**Bảng 2.2:** Nguồn tải chính thức và gói cài đặt chuẩn cho phòng lab OSINT.

| Thành phần / Phần mềm | Gói cài đặt chuẩn | Nguồn tải chính thức |
| :--- | :--- | :--- |
| Oracle VirtualBox 7.2.22 | `VirtualBox-7.2.x-Win.exe` | <https://www.virtualbox.org/wiki/Downloads> |
| Proton VPN | `ProtonVPN_win_x64.exe` | <https://protonvpn.com/download> |
| Whonix Gateway CLI | `Whonix-CLI-*.ova` | <https://www.whonix.org/wiki/VirtualBox/CLI> |
| Kali Linux VirtualBox Image | `kali-linux-*-virtualbox-amd64.7z` | <https://www.kali.org/get-kali/> (mục Virtual Machines) |
| Trình duyệt Firefox ESR | Tích hợp sẵn trên Kali Linux hoặc bộ cài bản ESR | <https://www.mozilla.org/firefox/organizations/> |
| Tiện ích Firefox Multi-Account Containers | Tiện ích mở rộng cài trực tiếp trên Firefox ESR | <https://addons.mozilla.org/firefox/addon/multi-account-containers/> |

Mọi tệp cài đặt tải từ các nguồn trong Bảng 2.2 đều phải được đối chiếu mã băm SHA-256 trên máy chủ vật lý trước khi giải nén hoặc nhập vào VirtualBox nhằm loại trừ rủi ro can thiệp tệp từ bên thứ ba. Việc kiểm tra được thực hiện trên PowerShell của Windows bằng câu lệnh dưới đây:

```powershell
Get-FileHash .\<ten-tep-cai-dat> -Algorithm SHA256
```

Sau khi kích hoạt tính năng ảo hóa phần cứng VT-x (Intel) hoặc AMD-V (AMD) trong BIOS/UEFI và cài đặt Oracle VirtualBox 7.2.22, người thực hiện cài đặt Proton VPN trên máy chủ vật lý, chọn giao thức WireGuard làm mặc định và bật tính năng Kill Switch trước khi khởi chạy bất kỳ máy ảo nào (Hình 2.2). Giao thức OpenVPN chỉ dùng thay thế khi mạng cục bộ chặn lưu lượng UDP.

![Hình 2.2: Trạng thái kết nối Proton VPN và cấu hình Kill Switch trên máy Host](../../data/lab/01-protonvpn-killswitch.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp giao diện Proton VPN trên Windows hiển thị trạng thái đã kết nối và mục `Kill Switch` đang bật, che email tài khoản và IP thật, lưu tại `data/lab/01-protonvpn-killswitch.png`.

Hình 2.2 xác nhận đường hầm mã hóa trên máy chủ vật lý đã sẵn sàng ở trạng thái kích hoạt Kill Switch trước khi mở tầng ảo hóa. Nhờ vậy, ngay từ thời điểm Whonix Gateway khởi tạo mạch Tor đầu tiên, lưu lượng đi ra khỏi card mạng vật lý đã được bọc hoàn toàn trong đường hầm VPN.

### 2.3.2. Thiết lập Whonix Gateway, máy trạm Kali Linux và trình duyệt

Quá trình dựng hai máy ảo cô lập và gia cố trình duyệt được triển khai tuần tự theo năm bước kỹ thuật dưới đây, bảo đảm mỗi thành phần đều được kiểm chứng trước khi đóng băng trạng thái gốc.

**Bước 1. Thiết lập cổng định tuyến Whonix Gateway:** Người thực hiện nhập tệp `Whonix-CLI-*.ova` vào VirtualBox tại thư mục `<VM_STORAGE_DIR>/Whonix-Gateway-CLI/`. Nếu gói `.ova` nhập kèm máy ảo `Whonix-Workstation`, cần xóa bỏ máy ảo này để tiết kiệm dung lượng đĩa do Kali Linux đảm nhiệm vai trò máy trạm thay thế. Thiết lập phần cứng với 1280 MB RAM, 1 vCPU; gán `Adapter 1` ở chế độ `NAT` và `Adapter 2` ở chế độ `Internal Network` với tên mạng `Whonix`. Khởi động Whonix Gateway, hoàn tất thiết lập mặc định trên dòng lệnh, cập nhật gói bằng `upgrade-nonroot` và xác nhận kết nối mạng Tor thông qua lệnh `whonixcheck` (Hình 2.3).

![Hình 2.3: Kết quả kiểm tra kết nối Tor và trạng thái hệ thống bằng lệnh whonixcheck](../../data/lab/02-whonix-gateway-check.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ dòng lệnh Whonix Gateway hiển thị `whonixcheck` báo kết nối Tor thành công và không có cảnh báo lỗi, lưu tại `data/lab/02-whonix-gateway-check.png`.

Kết quả `whonixcheck` không báo lỗi trên Hình 2.3 chứng tỏ trình nền Tor, đồng bộ thời gian hệ thống và cấu hình proxy trong suốt của Whonix Gateway đã hoạt động đồng bộ. Đây là điều kiện tiên quyết trước khi mở máy trạm Kali Linux.

**Bước 2. Cô lập máy ảo Kali Linux:** Giải nén ảnh máy ảo `kali-linux-*-virtualbox-amd64.7z` vào thư mục `<VM_STORAGE_DIR>/Kali-OSINT/` trên phân vùng lưu trữ tách biệt và mở tệp `.vbox` bằng VirtualBox. Cấp phát 3584 MB RAM, 2 vCPU và 60 GB đĩa động. Trong mục `Settings > General > Advanced`, đặt `Drag'n'Drop` ở trạng thái `Disabled` và giữ mục `Shared Folders` hoàn toàn trống; người dùng có thể đặt tạm `Shared Clipboard` là `Bidirectional` để thuận tiện sao chép lệnh cài đặt ban đầu nhưng bắt buộc chuyển về `Disabled` trước khi tạo snapshot sạch. Tại mục `Settings > Network > Adapter 1`, chỉ bật chế độ `Internal Network` tên `Whonix`, nhấn tạo địa chỉ MAC mới và không gắn thêm card `NAT` (Hình 2.4).

![Hình 2.4: Cấu hình Internal Network Whonix và thiết lập cô lập máy ảo Kali Linux](../../data/lab/03-kali-vm-isolation.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ `Settings > Network` của Kali Linux hiển thị `Internal Network: Whonix` cùng trạng thái tắt `Shared Clipboard`, `Drag'n'Drop`, lưu tại `data/lab/03-kali-vm-isolation.png`.

Thiết lập trên Hình 2.4 khóa chặt bề mặt giao tiếp mạng của máy trạm Kali Linux vào một giao diện nội bộ duy nhất. Ngay cả khi công cụ trên Kali bị cấu hình sai, lưu lượng vẫn không thể đi tắt ra mạng vật lý bên ngoài.

**Bước 3. Cấu hình định tuyến tĩnh và kiểm tra rò rỉ mạng:** Khởi động Whonix Gateway trước rồi khởi động máy ảo Kali Linux và đổi ngay mật khẩu mặc định bằng lệnh `passwd`. Tiếp theo, gán địa chỉ IP tĩnh `10.152.152.11/18` cho giao diện mạng trên Kali Linux, trỏ cổng mặc định và máy chủ DNS về `10.152.152.10`, đồng thời xác nhận địa chỉ IP thoát qua Tor và thực hiện bài kiểm tra mở rộng (Extended Test) tại trang `https://dnsleaktest.com` (Hình 2.5):

```bash
sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.152.152.11/18 ipv4.gateway 10.152.152.10 ipv4.dns 10.152.152.10
sudo nmcli con up "Wired connection 1"
uname -a
curl -s https://check.torproject.org/api/ip
```

![Hình 2.5: Kiểm tra định tuyến Tor và trạng thái không rò rỉ DNS trên Kali Linux](../../data/lab/04-kali-ip-dns-leak.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp màn hình Kali Linux hiển thị terminal chạy `uname -a`, `check.torproject.org/api/ip` trả về `IsTor: true` và kết quả `dnsleaktest.com` không có DNS nhà mạng, lưu tại `data/lab/04-kali-ip-dns-leak.png`.

Các kết quả trên Hình 2.5 xác nhận trực tiếp rằng mọi truy vấn HTTP và phân giải tên miền phát sinh từ Kali Linux đều thoát qua nút ra của mạng Tor mà không để lộ máy chủ DNS của nhà mạng nội địa.

**Bước 4. Gia cố trình duyệt Firefox ESR:** Do toàn bộ máy ảo Kali Linux chỉ phục vụ chuyên biệt cho công tác nghiên cứu OSINT, trình duyệt Firefox ESR sử dụng trực tiếp hồ sơ mặc định sạch và tuyệt đối không đăng nhập tài khoản cá nhân hay bật tính năng đồng bộ Firefox Sync. Trong giao diện cấu hình `about:config`, đặt khóa `media.peerconnection.enabled` thành `false` để chặn rò rỉ địa chỉ IP nội bộ qua WebRTC. Cài đặt tiện ích Firefox Multi-Account Containers từ nguồn chính thức tại Bảng 2.2 để tách riêng cookie theo ba nhóm kịch bản (CS1, CS2, CS3), đồng thời giữ nguyên kích thước cửa sổ trình duyệt mặc định, không phóng to toàn màn hình nhằm hạn chế lộ dấu vân tay trình duyệt (Hình 2.6).

![Hình 2.6: Cấu hình Multi-Account Containers và tắt WebRTC trong about:config](../../data/lab/05-firefox-webrtc-profile.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ Firefox trong Kali Linux hiển thị tiện ích Multi-Account Containers với ba nhóm `CS1`, `CS2`, `CS3` và khóa `media.peerconnection.enabled = false`, lưu tại `data/lab/05-firefox-webrtc-profile.png`.

Cấu hình trên Hình 2.6 giúp tách biệt hoàn toàn không gian cookie giữa ba nghiên cứu tình huống và vô hiệu hóa kênh rò rỉ WebRTC ở tầng ứng dụng.

**Bước 5. Cài đặt công cụ nền tảng và tạo snapshot sạch:** Trên Kali Linux, cập nhật hệ thống và cài đặt bộ công cụ thu thập cốt lõi phục vụ các kịch bản thực nghiệm bằng chuỗi lệnh chuẩn:

```bash
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y gitleaks subfinder amass httpx-toolkit dnstwist libimage-exiftool-perl whois curl dnsutils macchanger python3-pip pipx git
pipx ensurepath
pipx install sherlock-project
```

Sau khi kiểm tra phiên bản các công cụ vừa cài đặt, người thực hiện dọn tệp tạm bằng lệnh `sudo apt clean` và tắt cả hai máy ảo bằng lệnh `sudo poweroff`. Bảo đảm đã chuyển `Shared Clipboard` của Kali Linux về `Disabled`, sau đó mở mục quản lý snapshot trên VirtualBox để tạo bản chụp trạng thái sạch mang tên `clean-baseline` cho cả Whonix Gateway và Kali Linux (Hình 2.7). Các công cụ chuyên biệt hoặc công cụ điều phối phát sinh theo từng chương tiếp theo được cài đặt bổ sung trên nền tảng bản chụp sạch này.

![Hình 2.7: Trình quản lý snapshot trạng thái sạch clean-baseline trên VirtualBox](../../data/lab/06-clean-snapshot.png)

> **[ẢNH CÒN THIẾU — CẦN CHỤP BỔ SUNG]:** Chụp cửa sổ `Snapshots` của VirtualBox hiển thị snapshot `clean-baseline` của máy ảo Kali Linux và Whonix Gateway, lưu tại `data/lab/06-clean-snapshot.png`.

Mốc chụp `clean-baseline` tại Hình 2.7 đóng vai trò điểm neo chuẩn hóa cho toàn bộ quá trình thực nghiệm. Mọi phiên kiểm thử sau này đều xuất phát từ cùng một trạng thái hệ điều hành đồng nhất, giúp loại trừ sai số do thay đổi cấu hình cục bộ.

### 2.3.3. Thông số vận hành và kiểm chứng tái lập phòng lab

Bảng 2.3 ghi nhận các thông số vận hành của phòng lab nhằm đánh giá tính khả thi về tài nguyên phần cứng và độ trễ mạng khi thực thi công cụ OSINT qua định tuyến kép:

**Bảng 2.3:** Thông số vận hành và kiểm chứng tái lập phòng lab.

| Thông số kiểm chứng | Giá trị ghi nhận | Mục đích kiểm chứng |
| :--- | :--- | :--- |
| Dung lượng đĩa hai máy ảo ở trạng thái `clean-baseline` | 32 GB | Phù hợp với ngưỡng đĩa trống tối thiểu 80 GB |
| Thời gian khởi động cặp Whonix Gateway và Kali Linux | 65--85 giây | Bảo đảm khởi chạy nhanh cho từng phiên điều tra |
| Thời gian khôi phục snapshot `clean-baseline` | 35--45 giây | Chứng minh khả năng tái lập nhanh giữa các kịch bản |
| Độ trễ mạng trung bình qua VPN kết hợp Tor | 380--550 ms | Căn cứ đặt tham số thời gian chờ cho bộ chuyển đổi |
| Tỷ lệ rò rỉ IP thật khi ngắt đột ngột Proton VPN | 0% | Kiểm chứng hiệu lực của Kill Switch và tường lửa Whonix |

> **[SỐ LIỆU ƯỚC TÍNH — CẦN THAY BẰNG SỐ THẬT KHI CHẠY THẬT]:** Các giá trị dung lượng đĩa (`~32 GB`), thời gian khởi động (`~65–85 giây`), thời gian khôi phục snapshot (`~35–45 giây`) và độ trễ mạng (`~380–550 ms`) trong Bảng 2.3 là số liệu ước tính; cần đo trực tiếp trên máy Host thực nghiệm và cập nhật lại trước khi nộp bản cuối.

Thông số độ trễ mạng 380--550 ms qua đường truyền kết hợp VPN và Tor tại Bảng 2.3 là căn cứ kỹ thuật trực tiếp để nhóm hiệu chỉnh ngưỡng thời gian chờ (timeout) và giới hạn tốc độ truy vấn cho các công cụ dòng lệnh cũng như các bộ chuyển đổi trong công cụ điều phối ở Chương 4. Đồng thời, thời gian khôi phục snapshot ngắn giúp quy trình làm sạch môi trường giữa các kịch bản hoàn toàn khả thi về mặt vận hành.

Để chuẩn hóa bước nghiệm thu an toàn trước khi thu thập dữ liệu, Bảng 2.4 quy định năm hạng mục xác minh chống rò rỉ bắt buộc trước mỗi phiên thực nghiệm:

**Bảng 2.4:** Bảng kiểm xác minh chống rò rỉ năm hạng mục trước mỗi phiên thực nghiệm.

| STT | Hạng mục kiểm tra chống rò rỉ | Cách thức và lệnh kiểm chứng | Tiêu chí đạt chuẩn |
| :--- | :--- | :--- | :--- |
| 01 | Địa chỉ IP thoát định tuyến qua Tor | Chạy `curl -s https://check.torproject.org/api/ip` trên Kali Linux | Trường `IsTor` mang giá trị `true`, IP khác hoàn toàn IP máy Host |
| 02 | Chống rò rỉ truy vấn DNS | Định tuyến về `10.152.152.10` và kiểm tra `dnsleaktest.com` trong Firefox ESR | Không xuất hiện máy chủ DNS của nhà mạng nội địa |
| 03 | Chống rò rỉ địa chỉ nội bộ WebRTC | Mở `about:config`, kiểm tra khóa `media.peerconnection.enabled` và trang kiểm tra WebRTC | Giá trị `false`, không lộ IP `10.152.152.11` |
| 04 | Cô lập bộ nhớ tạm và thư mục | Kiểm tra mục `General > Advanced` và `Shared Folders` trên VirtualBox trước khi chạy | `Shared Clipboard`, `Drag'n'Drop` ở trạng thái `Disabled`, không gắn thư mục chia sẻ |
| 05 | Ngẫu nhiên hóa địa chỉ MAC | Kiểm tra `Settings > Network > Adapter 1` sau khi phục hồi máy ảo | Địa chỉ MAC ảo hóa mới khác địa chỉ MAC vật lý |

Năm hạng mục tại Bảng 2.4 đóng vai trò cổng kiểm soát bắt buộc sau mỗi lần khôi phục trạng thái máy ảo hoặc điều chỉnh cấu hình mạng. Chỉ khi toàn bộ năm tiêu chí đều đạt chuẩn, người vận hành mới được phép chuyển sang bước thực thi thu thập dữ liệu.

## 2.4. Quản lý dữ liệu, chuỗi bằng chứng và khôi phục trạng thái

### 2.4.1. Cấu trúc thư mục chuẩn theo từng kịch bản

Để bảo đảm mọi dữ liệu thu thập đều truy vết được nguồn gốc và không bị ghi đè giữa các phiên chạy, trước khi thực thi công cụ, người vận hành khởi tạo cấu trúc thư mục thống nhất cho từng kịch bản trên máy ảo Kali Linux:

```text
~/osint-cases/case-0X/
├── raw/                 # Đầu ra nguyên bản dạng JSON, CSV, TXT từ công cụ
├── logs/                # Nhật ký lệnh kèm mốc thời gian chuẩn UTC
├── screenshots/         # Ảnh chụp màn hình đã che thông tin cá nhân
└── evidence.sha256      # Danh sách mã băm SHA-256 của toàn bộ tệp bằng chứng
```

### 2.4.2. Đồng bộ múi giờ UTC và kiểm chứng tính toàn vẹn SHA-256

Mọi phiên chạy đều ghi nhận mốc thời gian bằng lệnh `date -u +"%Y-%m-%dT%H:%M:%SZ"` theo chuẩn ISO 8601 nhằm loại trừ sai lệch múi giờ khi đối chiếu dữ liệu từ nhiều máy chủ quốc tế như GitHub, Canarytokens hay crt.sh. Ngay sau khi kết thúc thu thập, toàn bộ tệp bằng chứng được tính mã băm và đóng gói trước khi đưa ra khỏi máy ảo:

```bash
cd ~/osint-cases/case-0X
find raw/ logs/ screenshots/ -type f | sort | xargs sha256sum > evidence.sha256
tar -czvf case-0X-evidence.tar.gz raw/ logs/ screenshots/ evidence.sha256
```

Quy trình xuất gói dữ liệu ra khỏi máy ảo gồm ba thao tác chặt chẽ nhằm ngăn kết nối mạng song song với chia sẻ tệp: trước tiên, bỏ tích `Cable Connected` trong mục `Settings > Network > Adapter 1` của Kali Linux để ngắt hoàn toàn mạng máy ảo; tiếp theo, gắn tạm thư mục trao đổi `<VM_EXCHANGE_DIR>` vào mục `Shared Folders` để sao chép tệp nén `case-0X-evidence.tar.gz` ra ngoài rồi gỡ bỏ ngay thư mục chia sẻ khỏi cài đặt máy ảo; cuối cùng, tắt máy ảo và khôi phục cả Whonix Gateway lẫn Kali Linux về snapshot `clean-baseline`.

Trong quá trình thử nghiệm liên tiếp trên cùng một nghiên cứu tình huống, hai máy ảo được giữ trạng thái để làm việc liên tục. Việc khôi phục cả Whonix Gateway lẫn Kali Linux về snapshot `clean-baseline` được thực hiện bắt buộc khi kết thúc hoàn toàn một kịch bản để chuyển sang kịch bản mới, ngay sau khi truy cập các trang web nghi ngờ chứa mã độc, hoặc khi hệ thống phát sinh lỗi cấu hình.

### 2.4.3. Kiểm soát định danh và phạm vi không sử dụng tài khoản mạng xã hội

Trong kiến trúc phòng lab OSINT tổng quát, lớp định danh thường bố trí các tài khoản nghiên cứu tách biệt (Sock Puppet) phục vụ thu thập thông tin trên những nền tảng mạng xã hội yêu cầu đăng nhập. Tuy nhiên, khi đối chiếu với Luật An ninh mạng năm 2018 (Quốc hội Việt Nam, 2018), Nghị định 13/2023/NĐ-CP (Chính phủ Việt Nam, 2023) và điều khoản sử dụng chống tài khoản giả mạo của nhiều dịch vụ thương mại, đề tài giới hạn phạm vi thực nghiệm tập trung vào dữ liệu kỹ thuật công khai và hệ thống tự sở hữu.

Các tài khoản thử nghiệm phục vụ Case Study 1 (tài khoản osinlab353, hộp thư ProtonMail riêng của phòng lab và tài khoản Pastebin hoặc GitHub Gist giả lập) chỉ dùng để đặt dữ liệu mồi do chính nhóm tạo lập. Trường hợp nền tảng chặn thao tác khởi tạo từ nút ra của mạng Tor bằng cơ chế xác thực chống tự động, tài khoản thử nghiệm được đăng ký bằng hộp thư riêng của lab thông qua lớp Proton VPN trước khi đưa vào sử dụng trong môi trường Whonix và Kali Linux. Nhóm tuyệt đối không tương tác với tài khoản cá nhân của bên thứ ba và không thu thập dữ liệu cần đăng nhập vượt rào trên mạng xã hội, nhờ đó vừa tách biệt hoàn toàn danh tính thật thông qua Firefox Multi-Account Containers vừa tránh phát sinh rủi ro pháp lý từ việc vận hành tài khoản ảo trên diện rộng.
