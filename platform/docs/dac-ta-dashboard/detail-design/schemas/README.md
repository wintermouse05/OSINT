# Schemas — Contracts v1

[DD-01](../01-contracts-va-plugin.md) · [Detail Design](../README.md)

Các file là hợp đồng thiết kế Draft 2020-12, được nạp vào registry cục bộ trước validation. URI `urn:osint:*` không phải endpoint tải dữ liệu. Package Contracts trong sources đã nạp bản sao schema và chạy bộ fixture bằng Ajv; script check:schemas đối chiếu hai nơi để phát hiện nội dung lệch.

| Schema | Nội dung |
| --- | --- |
| [plugin-manifest.schema.json](plugin-manifest.schema.json) | Metadata Plugin và capability |
| [pipeline-template.schema.json](pipeline-template.schema.json) | Hình dạng template và step |
| [artifact-ref.schema.json](artifact-ref.schema.json) | Tham chiếu raw/derived cùng scan |
| [records.schema.json](records.schema.json) | Domain seed, hostname, DNS/HTTP record và EvidenceRef |
| [fixtures.json](fixtures.json) | Chín payload hợp lệ và mười bảy phép biến đổi phải bị schema từ chối |

Schema kiểm tra cấu trúc; Pipeline compiler còn phải kiểm tra DAG, type compatibility, version, Scope và reference tồn tại. `format` phải bật kiểm tra thực sự trong validator; không coi việc có keyword `format` là đã kiểm tra UUID/IP/date.

DNS `values` được kiểm tra theo `record_type`: A chỉ nhận IPv4, AAAA chỉ nhận IPv6, CNAME nhận hostname ASCII đã canonicalize. Core kiểm tra tiếp độ dài từng label và Scope trước projection; CNAME ngoài Scope có thể được lưu như observation nhưng không trở thành đích được phép probe. Sáu fixture invalid DNS bổ sung kiểm tra IP sai định dạng, sai address family và CNAME không hợp lệ.

Record array có thể rỗng với kết quả hợp lệ. Một Plugin lỗi không được tạo artifact complete chỉ để có mảng rỗng đúng schema. ArtifactRef với `truncated=true` phải `complete=false`; provenance, hash và quyền đọc được kiểm tra ở tầng domain/Store.

Fixture chỉ là dữ liệu giả để kiểm tra schema: hash dạng lặp không chứng minh byte artifact tồn tại, UUID không tham chiếu DB thật, domain/IP không cấp quyền thực hiện truy vấn. Mỗi case invalid lấy bản sao payload của `base`, áp dụng các path `set` và `remove` theo JSON pointer rồi phải nhận validation error. DAG có chu trình và ref khác scan có thể đúng schema nhưng vẫn phải bị semantic guard từ chối.
