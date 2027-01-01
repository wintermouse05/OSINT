# HTTP Contracts v1.1

[API Contract](../../../platform/docs/dac-ta-dashboard/04-api.md) · [Detail Design](../../../platform/docs/dac-ta-dashboard/detail-design/04-backend-va-api.md)

## 1. Thành phần

Public export `@osint/contracts/http` chứa type, JSON Schema và validator dùng được trên Node.js lẫn browser. Export này chỉ import module thuần và DomainError, không đọc file hoặc kéo validator record dùng Node fs vào frontend. Root export `@osint/contracts` vẫn phục vụ Core/Plugin như trước.

| Nguồn | Trách nhiệm |
| --- | --- |
| [types.ts](../src/http/types.ts) | Type của step, coverage, ScanView, runtime, tool, health/queue/events/evidence và report |
| [schema.ts](../src/http/schema.ts) | Nguồn schema Draft 2020-12, 32 definition |
| [dashboard.schema.json](dashboard.schema.json) | Bản xuất JSON cho công cụ ngoài TypeScript |
| [validation.ts](../src/http/validation.ts) | Ajv không coercion/default và kiểm tra quan hệ dữ liệu |
| [parameters.ts](../src/http/parameters.ts) | Public schema/default projection, resolve tham số và tra replay trước registry |
| [fixtures.json](fixtures.json) | 21 payload hợp lệ, không phải dữ liệu thực nghiệm |

View HTTP có version 1.1; metric_schema_version và bốn record contract Core v1.0 là các version độc lập. Bốn JSON Schema Core và fixture tương ứng giữ nguyên. Frontend vẫn giữ type legacy để đọc localStorage/report cũ; HTTP Gateway chỉ nhận view v1.1, không âm thầm hạ version hoặc chuyển sang demo.

## 2. Validation

Consumer gọi `HttpContractValidator.assert(name, value)` trước sử dụng dữ liệu. Schema có ID `urn:osint:http:dashboard:1.1`; definition được chọn qua `$defs`, ví dụ `#/$defs/scan`. URI này là định danh cục bộ, không tải qua Internet.

```typescript
import {HttpContractValidator} from '@osint/contracts/http';
import type {ScanView} from '@osint/contracts/http';

const validator = new HttpContractValidator();
validator.assert('scan', payload);
const scan = payload as ScanView;
```

JSON Schema kiểm cấu trúc, version, enum, giới hạn, UUID/hash/time và field ngoài allowlist. Timestamp phải UTC có Z; count/duration là số nguyên an toàn không âm. Sequence/cursor là chuỗi thập phân trong phạm vi bigint PostgreSQL, không ép sang number. Query cursor đầu dùng chuỗi 0.

Validator kiểm thêm những quan hệ JSON Schema không biểu diễn ở đây: positive/checked/blocked/eligible, progress theo step terminal, step/run status và ID, terminal/result version/final cursor, runtime elapsed/execution/end-to-end, event data theo code, thứ tự cursor, evidence verification timestamp, queue count và readiness. Report model kiểm scan terminal, report kind, số asset, scan ID và metric snapshot; metadata file URL phải đúng report ID/format. Dùng file JSON Schema riêng không thay được các kiểm tra quan hệ này.

Validation không chứng minh file raw tồn tại, hash đúng với byte, thông điệp không chứa secret hoặc quyền Scope còn hiệu lực. Backend/Worker vẫn phải sinh safe_message từ template, áp dụng Scope/owner và kiểm chứng Store. Lỗi validator chỉ có code/message cố định, không đưa giá trị payload hoặc stack vào lỗi UI.

## 3. Registry và tham số

`projectParameterSchema` chỉ công bố object phẳng additionalProperties=false, tối đa 32 field. Boolean cần default tường minh; enum có scalar đúng kiểu và tập hữu hạn; integer/number cần min/max hữu hạn; string cần maxLength tối đa 4096 nếu không dùng enum. Label/mô tả/pattern có giới hạn. Schema lồng, array, widget/format chưa hỗ trợ, writeOnly/secret hoặc field không công khai khiến projection unsupported, schema=null và default rỗng.

`resolvePublicParameters` kiểm public key trước ghép profile default rồi validate object cuối. Không coercion, không tự chèn JSON Schema default, không mutate input. Schema/profile phải được backend đăng ký và review; không nhận schema upload từ browser. Secret binding nằm ngoài tham số công khai. `resolveScanParameters` xác định tool được chọn, readiness/projection/form và cặp DNS/HTTP, không rẽ nhánh theo tên collector.

`resolveScanAdmission` nhận request đã qua structural validation và các port findReplay/loadTools. Payload chuẩn hóa sắp tool ID và parameter key; replay cùng payload trả scan ID trước khi đọc registry, khác payload trả IDEMPOTENCY_CONFLICT. Helper không tự giữ transaction, cấp key hoặc persist job; backend phải gắn lookup/publication vào admission transaction của WP-02/04. Bản demo dùng Web Locks/localStorage, không chứng minh DB concurrency.

Form nhập tham số theo widget và xác nhận registry đổi còn thuộc WP-05. WP-01 chỉ bổ sung contract, projection, resolver và điều kiện chọn tool supported; không coi full AC-19 đã nghiệm thu.

## 4. Gateway và demo

HTTP Gateway validate các view mở rộng và error envelope trước trả cho UI. Health 503 có body hợp lệ được giữ để hiển thị chẩn đoán; queue lỗi vẫn là lỗi, không thay thành empty. getReport kiểm schema wrapper và quan hệ metadata/scan/report kind; việc này không thay kiểm hash byte file ở server trong WP-07. Các đường Project/Asset hiện có tiếp tục dùng DTO của MVP; API server và kiểm chứng các route đó nằm ở WP-04.

Demo mới cấp view_schema_version=1.1 khi có step/coverage và event fixture. Chỉ có event enqueue/finalize tối thiểu trong localStorage; chưa mô phỏng đầy đủ timeline Worker. Health trả unavailable với DEMO_MODE; runtime chưa đo dùng null/NOT_MEASURED; evidence rỗng vì browser không có Raw Store. Không dựng metadata evidence từ Provenance ID giả. Dữ liệu demo cũ thiếu field vẫn đọc theo legacy, không tự tạo lịch sử sự kiện cho nó.

## 5. Tái tạo và kiểm chứng

Chạy từ `sources/` sau khi cài dependency đã khóa:

```bash
npm exec --yes --package=pnpm@10.34.9 -- pnpm schemas:http
```

Lệnh build Contracts rồi xuất JSON schema/fixture từ module nguồn. Không sửa bản JSON xuất ra để thay hành vi; cập nhật module/fixture nguồn và tái xuất cùng lượt. [http-contracts.test.mjs](../../tests/http-contracts.test.mjs) đối chiếu schema xuất, kiểm round-trip và 39 payload sai, default/secret/unsupported/replay/thêm collector. [wp01.spec.ts](../../frontend/tests/wp01.spec.ts) kiểm HTTP Gateway với response fixture, không kết nối backend thật.
