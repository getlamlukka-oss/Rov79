# API Specs Playbook — REST API · JWT · OpenAPI (ฉบับภาษาไทย)

> เวอร์ชัน 1.0 · ตรวจทาน 2026-12-23 · ใช้ได้ทั้งคนเรียนและ AI agent อ้างอิง
> ทุกตัวอย่างโค้ด/spec ในไฟล์นี้ **รันจริงแล้ว** — ดูบันทึกการตรวจที่ภาคผนวก ง

---

## สารบัญ

- [0. อ่านก่อนเริ่ม](#0-อ่านก่อนเริ่ม)
- [บทที่ 1 — API และ HTTP](#บทที่-1--api-และ-http-ภาษากลางระหว่าง-client-กับ-server)
- [บทที่ 2 — REST: ออกแบบ resource และ endpoint](#บทที่-2--rest-ออกแบบ-resource-และ-endpoint)
- [บทที่ 3 — Authentication, Authorization และ JWT](#บทที่-3--authentication-authorization-และ-jwt)
- [บทที่ 4 — เขียน API Spec ด้วย OpenAPI 3.1](#บทที่-4--เขียน-api-spec-ด้วย-openapi-31)
- [บทที่ 5 — Spec ระดับ Production](#บทที่-5--spec-ระดับ-production-ความปลอดภัย-ความถูกต้อง-และการ-review)
- [ภาคผนวก ก — Spec ฉบับเต็ม](#ภาคผนวก-ก--spec-ฉบับเต็ม-library-api)
- [ภาคผนวก ข — Glossary](#ภาคผนวก-ข--glossary-ศัพท์)
- [ภาคผนวก ค — แหล่งอ้างอิง](#ภาคผนวก-ค--แหล่งอ้างอิง)
- [ภาคผนวก ง — บันทึกการตรวจ](#ภาคผนวก-ง--บันทึกการตรวจ-verification-log)

---

## 0. อ่านก่อนเริ่ม

### 0.1 จบ playbook นี้แล้วต้องทำสิ่งเหล่านี้ได้

1. อ่าน HTTP request/response ดิบ แล้วชี้ได้ว่าผิดตรงไหน
2. แปลง requirement เป็น resource + endpoint แบบ REST
3. อธิบายและตรวจ JWT ถูกวิธี และรู้ว่าเมื่อไหร่ **ไม่ควร** ใช้ JWT
4. เขียน OpenAPI 3.1 spec ที่ lint ผ่าน และเปิด mock server ได้จริง
5. Review spec ด้วย checklist ระดับ production (security, concurrency, idempotency, versioning)

### 0.2 ความจริงที่ต้องรู้ก่อน (no sycophancy)

- **อ่านจบ ≠ ทำเป็น** ทุกบทมีแบบฝึกหัด ถ้าตอบไม่ได้โดยไม่เปิดเฉลย = ยังไม่ผ่านบทนั้น อย่าข้าม
- **Spec ที่ lint ผ่าน ≠ API ที่ปลอดภัย** lint ตรวจ "รูปแบบเอกสาร" ไม่ได้ตรวจ "พฤติกรรมของ server"
- **ไม่ครอบคลุม:** GraphQL, gRPC, WebSocket/SSE, AsyncAPI, การเขียน OAuth server เอง, การ deploy
- RFC ที่อ้างตรวจตามเนื้อหาจริง ส่วน **Internet-Draft** (เช่น Idempotency-Key, RateLimit headers) ตรวจสถานะ ณ 2026-12-23 — draft เปลี่ยนได้ ต้องเช็คใหม่ก่อนใช้ใน production

### 0.3 โครงของแต่ละบท

เป้าหมาย → แนวคิดหลัก → ขั้นตอน step-by-step → **ตัวอย่าง 5 ข้อ** → แบบฝึกหัด + เฉลย → **Risk Register** (ความถูกต้อง · ความครบถ้วน · no-sycophancy)

สัญลักษณ์ใน Risk Register:

| สัญลักษณ์ | ความหมาย |
|---|---|
| ✅ | ตรวจกับ RFC/spec หรือรันจริงแล้ว ถูกต้อง |
| ⚠️ | ถูกต้องแบบมีเงื่อนไข — เป็น convention, เป็น draft, หรือเปลี่ยนตามเวลา (ระบุเหตุผลไว้) |

### 0.4 ไม่เข้าใจศัพท์ตรงไหน — ถาม AI แบบนี้

เปิดภาคผนวก ข (Glossary) ก่อน ถ้ายังไม่เข้าใจ ให้ copy ข้อความส่วนนั้นไปถาม AI chat:

```text
<วางข้อความส่วนที่ไม่เข้าใจตรงนี้>

I have no idea about this terminology teach me with 5 examples.
```

ต่อท้ายเพิ่ม (แนะนำ) เพื่อให้คำตอบตรวจสอบได้ ไม่มั่ว:

```text
Answer in Thai. Use examples from a library API (books, members, loans).
For each example show the real HTTP request/response or code.
Cite the RFC or spec section for each claim, and say clearly when something is a convention, not a standard.
```

### 0.5 สำหรับ AI agent ที่ใช้ไฟล์นี้อ้างอิง

```text
AGENT RULES — ใช้เมื่อออกแบบ / เขียน / review API spec ใน repo นี้
1. Spec ใหม่ใช้ OpenAPI 3.1.x ตามโครงบทที่ 4 และภาคผนวก ก
2. ก่อนส่งงาน spec: lint (Redocly หรือ Spectral) ต้อง 0 error และไล่ checklist ข้อ 5.6 ครบทุกข้อ
3. Error response ทุกตัวใช้ RFC 9457 (application/problem+json)
4. ห้ามเรียก Internet-Draft ว่าเป็นมาตรฐาน (Idempotency-Key, RateLimit headers) ให้เขียนว่า "draft"
5. ชี้จุดเสี่ยงใน review ให้อ้าง Risk ID (เช่น R3.4) และ OWASP ID (เช่น API1:2023)
6. ห้ามใส่ secret / token จริงลงใน spec, ตัวอย่าง, commit, หรือ log
7. ถ้า requirement ไม่พอจะตัดสิน (เช่น ใครมีสิทธิ์เห็น resource ไหน) ให้ถามมนุษย์ ห้ามเดา
8. อย่าบอกว่า spec "ปลอดภัย" เพียงเพราะ lint ผ่าน (R4.1)
```

---

## บทที่ 1 — API และ HTTP: ภาษากลางระหว่าง client กับ server

### 1.1 เป้าหมาย

อ่าน/เขียน HTTP request-response ได้ เลือก method และ status code ถูก รู้ว่า header ตัวไหนสำคัญ

### 1.2 แนวคิดหลัก

- **API** = สัญญา (contract) ว่า "ส่งอะไรมา → ได้อะไรกลับ → ถ้าพังจะได้อะไร"
  เปรียบ: เมนูร้านอาหาร — ลูกค้าไม่ต้องรู้ว่าครัวทำยังไง แต่ต้องสั่งตามเมนู และร้านต้องเสิร์ฟตามเมนู
- **HTTP** = โปรโตคอลที่ REST API เกือบทั้งหมดใช้ ความหมายของ method / status / header กำหนดใน **RFC 9110 (HTTP Semantics)**
- **API Spec** = สัญญานั้นในรูปแบบที่เครื่องอ่านได้ (บทที่ 4)

### 1.3 ขั้นตอน step-by-step

**Step 1 — แยกส่วนของ URL** (RFC 3986)

`https://api.example.com/v1/books?author=Martin&limit=20`

| ส่วน | ค่า | หน้าที่ |
|---|---|---|
| scheme | `https` | โปรโตคอล (API จริงต้องเป็น https เสมอ) |
| host | `api.example.com` | เครื่องปลายทาง |
| path | `/v1/books` | ระบุ resource |
| query | `author=Martin&limit=20` | ตัวกรอง / ตัวเลือก |

**Step 2 — แยกส่วนของ request:** method + target + headers + (body)

**Step 3 — แยกส่วนของ response:** status code + headers + (body) — มี **บรรทัดว่างคั่น** ระหว่าง header กับ body เสมอ

**Step 4 — จำ method หลัก + คุณสมบัติ safe / idempotent** (RFC 9110 §9.2)

| Method | ใช้ทำ | Safe | Idempotent | Body ใน request |
|---|---|---|---|---|
| GET | อ่าน | ✅ | ✅ | ไม่ควรมี (§9.3.1: ไม่มีความหมายที่กำหนด) |
| POST | สร้าง / สั่งงาน | ❌ | ❌ | มี |
| PUT | แทนที่ทั้งก้อน (หรือสร้างที่ URI ที่รู้แล้ว) | ❌ | ✅ | มี |
| PATCH | แก้บางส่วน (RFC 5789) | ❌ | ❌ โดยนิยาม | มี |
| DELETE | ลบ | ❌ | ✅ | ปกติไม่มี |

- **Safe** = client ไม่ได้ขอให้เปลี่ยนสถานะ server (server เขียน log ได้ ไม่ผิด)
- **Idempotent** = ส่งซ้ำ N ครั้ง ผลต่อสถานะ server เท่ากับส่ง 1 ครั้ง (**response code ต่างกันได้**)
- HEAD, OPTIONS ก็เป็น safe

**Step 5 — จำ status code เป็นกลุ่มก่อน:** `2xx` สำเร็จ · `3xx` ไปที่อื่น · `4xx` client ผิด · `5xx` server ผิด

| Code | ชื่อ | ใช้เมื่อ |
|---|---|---|
| 200 | OK | สำเร็จ มี body |
| 201 | Created | สร้างแล้ว — ควรส่ง `Location` ชี้ resource ใหม่ |
| 204 | No Content | สำเร็จ ไม่มี body |
| 400 | Bad Request | request ผิดรูปแบบ (JSON พัง, query ผิด) |
| 401 | Unauthorized | **ไม่รู้ว่าเป็นใคร** (ไม่มี/ผิด/หมดอายุ token) — **ต้อง** ส่ง `WWW-Authenticate` |
| 403 | Forbidden | **รู้ว่าเป็นใคร แต่ไม่มีสิทธิ์** |
| 404 | Not Found | ไม่พบ (หรือไม่อยากบอกว่ามี) |
| 405 | Method Not Allowed | path มี แต่ method ไม่รองรับ — **ต้อง** ส่ง `Allow` |
| 409 | Conflict | ขัดกับสถานะปัจจุบัน |
| 412 | Precondition Failed | เงื่อนไข เช่น `If-Match` ไม่ตรง |
| 415 | Unsupported Media Type | `Content-Type` ไม่รองรับ |
| 422 | Unprocessable Content | รูปแบบถูก แต่ค่าผิดกฎ |
| 429 | Too Many Requests | เกิน rate limit (RFC 6585) |
| 500 | Internal Server Error | server พัง |
| 503 | Service Unavailable | ปิดชั่วคราว / overload |

**Step 6 — header ที่ต้องรู้:** `Content-Type` (body ที่ส่งเป็นชนิดไหน), `Accept` (อยากได้ชนิดไหนกลับ), `Authorization`, `Location`, `ETag` / `If-Match`, `Cache-Control`, `Retry-After`, `WWW-Authenticate`

**Step 7 — ลองยิงจริงด้วย curl** (`-i` = แสดง header ของ response)

### 1.4 ตัวอย่าง 5 ข้อ

#### ตัวอย่าง 1.1 — แกะ GET request/response ดิบ

```http
GET /v1/books/bk_7Hq2LmX9pA3c HTTP/1.1
Host: api.example.com
Accept: application/json
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
ETag: "v7"

{"id":"bk_7Hq2LmX9pA3c","isbn":"9780132350884","title":"Clean Code","author":"Robert C. Martin","available":true}
```

อ่านแบบนี้: ขอ (GET) resource หนังสือ id `bk_7Hq2LmX9pA3c` บอกว่าอยากได้ JSON → server ตอบ 200 พร้อม body เป็น JSON และ `ETag` บอกเวอร์ชันของข้อมูล (ใช้ในบทที่ 5)

#### ตัวอย่าง 1.2 — POST สร้างของใหม่ → 201 + Location

```http
POST /v1/books HTTP/1.1
Host: api.example.com
Authorization: Bearer <access-token>
Content-Type: application/json

{"isbn":"9780132350884","title":"Clean Code","author":"Robert C. Martin"}
```

```http
HTTP/1.1 201 Created
Location: /v1/books/bk_7Hq2LmX9pA3c
Content-Type: application/json

{"id":"bk_7Hq2LmX9pA3c","isbn":"9780132350884","title":"Clean Code","author":"Robert C. Martin","available":true,"createdAt":"2026-12-23T08:30:00Z"}
```

จุดที่คนพลาด: ตอบ 200 แทน 201 · ไม่ส่ง `Location` · client ลืม `Content-Type` → server ที่เข้มงวดตอบ 415

#### ตัวอย่าง 1.3 — ทำไม idempotent สำคัญ: เน็ตหลุดตอนกดยืนยัน

1. client `POST /orders` → server สร้าง order แล้ว แต่ response หายระหว่างทาง (timeout)
2. client ไม่รู้ว่าสำเร็จไหม → retry `POST` → **order ซ้ำ 2 รายการ ตัดเงิน 2 รอบ**
3. ถ้าเป็น `PUT /orders/ord_123` (client กำหนด id เอง) retry ได้ปลอดภัย เพราะ PUT idempotent
4. ถ้าต้องใช้ POST → เพิ่ม `Idempotency-Key` (บทที่ 5 ตัวอย่าง 5.1)

กฎ: **retry อัตโนมัติได้เฉพาะ method ที่ idempotent** ส่วน POST/PATCH ต้องมีกลไกเพิ่ม

#### ตัวอย่าง 1.4 — เลือก status code: 8 สถานการณ์

| สถานการณ์ | ตอบ | เหตุผล |
|---|---|---|
| body เป็น `{"title": ` (JSON พัง) | 400 | parse ไม่ได้ |
| JSON ถูก แต่ `isbn` = `"123"` | 422 | รูปแบบถูก ค่าผิดกฎ (RFC 9110 §15.5.21) — บางทีมใช้ 400 รวม ทำได้ถ้าเขียนไว้ใน spec |
| ไม่ส่ง token / token หมดอายุ | 401 + `WWW-Authenticate` | ยืนยันตัวตนไม่ได้ |
| token ถูก แต่ role `member` จะลบหนังสือ | 403 | มีตัวตน แต่ไม่มีสิทธิ์ |
| `GET /books/bk_ที่ไม่มีจริง` | 404 | ไม่พบ |
| ยืมหนังสือที่คนอื่นยืมอยู่ | 409 | ขัดกับสถานะปัจจุบัน |
| ยิงถี่เกินกำหนด | 429 + `Retry-After` | RFC 6585 §4 |
| bug ใน server | 500 | **ห้าม** ส่ง stack trace กลับให้ client |

#### ตัวอย่าง 1.5 — ยิงจริงด้วย curl (httpbin.org)

```bash
# 1) GET แล้วดู header ของ response
curl -i https://httpbin.org/get

# 2) POST JSON — httpbin สะท้อนสิ่งที่เราส่งกลับมา ดูช่อง "json"
curl -i -X POST https://httpbin.org/post \
  -H 'Content-Type: application/json' \
  -d '{"title":"Clean Code"}'

# 3) ลองตัด -H 'Content-Type...' ออก แล้วยิงใหม่
curl -s -X POST https://httpbin.org/post -d '{"title":"Clean Code"}'

# 4) บังคับให้ได้ status ที่ต้องการ
curl -i https://httpbin.org/status/404
curl -i https://httpbin.org/status/429
```

ผลที่ต้องเห็น (รันจริง 2026-12-23): ข้อ 2 ช่อง `"json"` = `{"title": "Clean Code"}` · ข้อ 3 curl ส่งเป็น `application/x-www-form-urlencoded` แทน → `"json": null` และข้อมูลไปโผล่ใน `"form"` = บทเรียนว่า **`Content-Type` ผิด server ก็อ่าน body ผิด**

> httpbin.org เป็นบริการสาธารณะ อาจล่มได้ — ใช้ Prism mock จากบทที่ 4 ตัวอย่าง 4.5 แทนได้

### 1.5 แบบฝึกหัด

1. `DELETE /books/bk_1` ครั้งแรกได้ 204 ครั้งที่สองได้ 404 — ยังนับว่า idempotent ไหม
2. อยากทำ "ค้นหาด้วยเงื่อนไขยาวมาก" ใช้ GET + body ได้ไหม
3. login ผิดรหัส ควรตอบ 401 หรือ 403

<details>
<summary>เฉลย</summary>

1. **ยัง idempotent** — idempotency วัดที่ผลต่อสถานะ server (หนังสือถูกลบ) ไม่ใช่ response code (RFC 9110 §9.2.2)
2. **ไม่ควร** — body ใน GET ไม่มีความหมายที่กำหนด บาง proxy/server ทิ้งหรือ reject (RFC 9110 §9.3.1) ทางเลือก: ใช้ query string หรือ `POST /books/search` (ยอมเสีย safe/cache)
3. **ไม่ใช่ 403** (403 = รู้ตัวตนแล้วแต่ไม่มีสิทธิ์) ถ้าเป็น OAuth token endpoint มาตรฐานกำหนด **400** + `"error":"invalid_grant"` (RFC 6749 §5.2) ถ้าเป็น login ของระบบเอง ใช้ 401 ได้ แต่ต้องมี `WWW-Authenticate` ตาม RFC 9110 — เลือกแล้วเขียนลง spec และข้อความ error ต้องไม่แยก "ไม่มี user นี้" กับ "รหัสผิด" (กัน user enumeration)

</details>

### 1.6 Risk Register — บทที่ 1

**ความถูกต้อง (Correctness)**

| ID | ความเสี่ยง / ความเข้าใจผิด | ผลถ้าผิด | ตรวจกับ | ผล |
|---|---|---|---|---|
| R1.1 | คิดว่า PATCH idempotent | retry แล้วข้อมูลเพี้ยน (เช่น patch แบบ "เพิ่มทีละ 1") | RFC 9110 §9.2.2 (idempotent = PUT, DELETE + safe methods), RFC 5789 §2 | ✅ |
| R1.2 | ใช้ 401 กับกรณี "ไม่มีสิทธิ์" | client วน refresh token ไม่จบ | RFC 9110 §15.5.2 vs §15.5.4 | ✅ |
| R1.3 | ตอบ 401 โดยไม่มี `WWW-Authenticate` | ผิด MUST ของ RFC | RFC 9110 §15.5.2 | ✅ |
| R1.4 | ตอบ 405 โดยไม่มี `Allow` | ผิด MUST ของ RFC | RFC 9110 §15.5.6 | ✅ |
| R1.5 | ส่ง body ใน GET | proxy ทิ้ง body / ผลไม่แน่นอน | RFC 9110 §9.3.1 | ✅ |
| R1.6 | เถียงว่า "ต้อง 422" หรือ "ต้อง 400" เท่านั้น | ทีมเสียเวลา | RFC 9110 นิยาม 422 ไว้ แต่ไม่ได้บังคับให้ใช้แทน 400 | ⚠️ convention — เลือก 1 แบบแล้วเขียนใน spec |
| R1.7 | ตัวอย่าง curl ใช้ไม่ได้ | ผู้เรียนติด | รันจริงกับ httpbin.org 2026-12-23 | ✅ (บริการภายนอก อาจล่ม) |

**ความครบถ้วน (Completeness)**

- ครอบคลุม: URL, โครง request/response, method หลัก, safe/idempotent, status ที่ใช้จริง, header หลัก, curl
- ไม่ครอบคลุม: caching ละเอียด (RFC 9111), redirect 3xx ละเอียด, HTTP/2–3 (ไม่กระทบการเขียน spec), CORS (ดู R3.9)

**No-sycophancy check**

- ตาราง status ด้านบน **ไม่ใช่ทั้งหมด** — เรียนตัวที่ใช้บ่อยก่อน เจอตัวอื่นค่อยเปิด RFC 9110 §15
- "ใช้ HTTP + JSON = REST" **ไม่จริง** — ดูบทที่ 2

---

## บทที่ 2 — REST: ออกแบบ resource และ endpoint

### 2.1 เป้าหมาย

แปลง requirement → resource → endpoint · แยก PUT กับ PATCH ได้ · ออกแบบ pagination · ใช้ error format มาตรฐาน

### 2.2 แนวคิดหลัก

- **REST** = architectural style จากวิทยานิพนธ์ของ Roy Fielding (2000) มีข้อกำหนด: client-server, stateless, cacheable, uniform interface, layered system, code-on-demand (optional)
- **ความจริง:** API ส่วนใหญ่ที่เรียกตัวเองว่า REST คือ "HTTP + JSON API" ที่ไม่ได้ทำ hypermedia (HATEOAS) Fielding เองเขียนไว้ (2008) ว่า API ที่ไม่ hypertext-driven ไม่ใช่ REST ในงานจริงทำ uniform interface ให้สม่ำเสมอก็พอ แต่ไม่ควรอ้างว่าเป็น REST เต็มรูป
- **Richardson Maturity Model:** L0 = ยิง POST endpoint เดียว (RPC) · L1 = มี resource · **L2 = ใช้ HTTP method + status code ถูกความหมาย ← เป้าหมายของงานส่วนใหญ่** · L3 = hypermedia
- **Stateless** = ทุก request มีข้อมูลพอให้ server เข้าใจได้เอง (เช่น token) ไม่พึ่ง state ของ connection ก่อนหน้า — **ไม่ได้แปลว่า "ไม่มี database"**

### 2.3 ขั้นตอน step-by-step

1. เขียน requirement เป็นประโยค → ขีดเส้นใต้ **คำนาม** (resource) และ **คำกริยา** (action)
2. คำนาม → collection พหูพจน์: `/books`, `/members`, `/loans`
3. คำกริยา → HTTP method ถ้า map ไม่ได้ → ทำให้กลายเป็น resource (เช่น "ยืม" → สร้าง `loan`)
4. ความสัมพันธ์ → sub-resource ไม่เกิน 2 ระดับ: `/members/{memberId}/loans`
5. id เป็น opaque string ที่เดายาก (ช่วยลดการเดา แต่ **ไม่แทน** authorization — R2.5)
6. กำหนด filter, sort, pagination พร้อม **ค่าสูงสุด**
7. กำหนด error format เดียวทั้งระบบ (RFC 9457)
8. เลือก naming convention แบบเดียวทั้งระบบ (path ตัวเล็ก, field camelCase **หรือ** snake_case)

### 2.4 ตัวอย่าง 5 ข้อ

#### ตัวอย่าง 2.1 — Requirement → Resource

Requirement: *"สมาชิกค้นหาหนังสือได้ ยืมได้ครั้งละไม่เกิน 3 เล่ม และคืนได้ บรรณารักษ์เพิ่ม/แก้/ลบหนังสือได้"*

| ประโยค | คำนาม | กริยา | Endpoint |
|---|---|---|---|
| ค้นหาหนังสือ | book | ค้นหา | `GET /books?author=...` |
| ยืม | loan | ยืม → **สร้าง loan** | `POST /loans` |
| คืน | loan | คืน → เปลี่ยนสถานะ loan | `PATCH /loans/{loanId}` body `{"status":"returned"}` หรือ `POST /loans/{loanId}/return` |
| เพิ่มหนังสือ | book | เพิ่ม | `POST /books` |

❌ แบบผิด: `POST /borrowBook`, `GET /getBooks`, `POST /books/delete/5`

"ไม่เกิน 3 เล่ม" เป็น business rule → spec ต้องบอกด้วยว่าละเมิดแล้วได้อะไร (เช่น 409 + problem type `.../loan-limit-reached`) ไม่ใช่มีแค่ endpoint

#### ตัวอย่าง 2.2 — ตาราง CRUD ครบชุดของ `/books`

| ทำอะไร | Method + Path | สำเร็จ | ล้มเหลวที่ต้องเขียนใน spec |
|---|---|---|---|
| list | `GET /books` | 200 | 400, 429 |
| create | `POST /books` | 201 + `Location` | 401, 403, 409 (ISBN ซ้ำ), 415, 422 |
| read | `GET /books/{bookId}` | 200 | 404 |
| replace | `PUT /books/{bookId}` | 200 หรือ 204 | 401, 403, 404, 412, 422 |
| partial update | `PATCH /books/{bookId}` | 200 | 401, 403, 404, 412, 415, 422, 428 |
| delete | `DELETE /books/{bookId}` | 204 | 401, 403 |

#### ตัวอย่าง 2.3 — PUT vs PATCH (ตัวอย่างที่ทำข้อมูลหายจริง)

ข้อมูลเดิม:

```json
{"title":"Clean Code","author":"Robert C. Martin","publishedYear":2008}
```

**PUT = แทนที่ทั้งก้อน** (RFC 9110 §9.3.4)

```http
PUT /v1/books/bk_7Hq2LmX9pA3c
Content-Type: application/json

{"title":"Clean Code (2nd ed.)"}
```

→ `author` และ `publishedYear` **หาย** (หรือ server ต้อง reject 422 เพราะ field required ขาด)

**PATCH ด้วย JSON Merge Patch** (RFC 7396, `application/merge-patch+json`)

```http
PATCH /v1/books/bk_7Hq2LmX9pA3c
Content-Type: application/merge-patch+json

{"title":"Clean Code (2nd ed.)"}
```

→ แก้เฉพาะ `title`

กฎของ Merge Patch: field ที่ส่ง = แทนค่า · field ที่ส่งเป็น `null` = **ลบ field** · field ที่ไม่ส่ง = ไม่แตะ · array แทนทั้งก้อน
ข้อจำกัด: ตั้งค่าให้เป็น `null` จริงๆ ไม่ได้ (เพราะ null แปลว่าลบ)

ทางเลือกที่ละเอียดกว่า: **JSON Patch** (RFC 6902, `application/json-patch+json`)

```json
[{"op":"test","path":"/title","value":"Clean Code"},
 {"op":"replace","path":"/title","value":"Clean Code (2nd ed.)"}]
```

`test` ทำให้ patch ล้มทั้งชุดถ้าค่าปัจจุบันไม่ตรง

#### ตัวอย่าง 2.4 — Pagination แบบ cursor

ปัญหาของ offset (`?page=3&limit=20`): มีข้อมูลใหม่แทรก → หน้าถัดไปเลื่อน → **เห็นซ้ำ/ข้าม** และ OFFSET ลึกๆ ช้า

```http
GET /v1/books?limit=2
```

```json
{
  "data": [ {"id":"bk_7Hq2LmX9pA3c","title":"Clean Code"}, {"id":"bk_P0o9I8u7Y6t5","title":"Refactoring"} ],
  "nextCursor": "eyJpZCI6ImJrXzdIcTJMbVg5cEEzYyJ9"
}
```

หน้าถัดไป: `GET /v1/books?limit=2&cursor=eyJpZCI6ImJrXzdIcTJMbVg5cEEzYyJ9` · `nextCursor: null` = หน้าสุดท้าย

กฎที่ต้องเขียนใน spec:
- `limit` มี minimum / maximum / default (กัน `limit=1000000` → OWASP API4:2023)
- cursor เป็น **opaque** — client ห้ามแกะหรือสร้างเอง server เปลี่ยนรูปแบบได้ทุกเมื่อ
- ลำดับต้องคงที่และไม่ซ้ำ (เช่น เรียงด้วย `createdAt` + `id`)
- cursor ข้างบน decode base64url ได้เป็น `{"id":"bk_7Hq2LmX9pA3c"}` → **base64 คือ encoding ไม่ใช่การเข้ารหัส** ห้ามใส่ข้อมูลลับ (ถ้าจำเป็นให้เซ็นหรือเข้ารหัส cursor)

ทางเลือก: ส่งลิงก์หน้าถัดไปใน `Link` header (RFC 8288)

```http
Link: <https://api.example.com/v1/books?limit=2&cursor=eyJpZCI6ImJrXzdIcTJMbVg5cEEzYyJ9>; rel="next"
```

#### ตัวอย่าง 2.5 — Error format มาตรฐาน: RFC 9457 Problem Details

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.example.com/problems/validation",
  "title": "Validation failed",
  "status": 422,
  "detail": "2 fields are invalid",
  "instance": "/v1/books",
  "errors": [
    {"pointer": "#/isbn",  "detail": "must match ^97[89][0-9]{10}$"},
    {"pointer": "#/title", "detail": "must not be empty"}
  ]
}
```

| Field | ความหมาย |
|---|---|
| `type` | URI ระบุ "ชนิดปัญหา" (ค่า default คือ `about:blank`) — client ใช้ตัวนี้ตัดสินใจ |
| `title` | สรุปสั้น คงที่ต่อ `type` |
| `status` | ซ้ำกับ HTTP status เพื่อความสะดวก |
| `detail` | อธิบายเฉพาะเหตุการณ์นี้ |
| `instance` | ระบุเหตุการณ์/ตำแหน่งที่เกิด |
| `errors` | **extension member** (RFC 9457 อนุญาตให้เพิ่ม — ตัวอย่างใน RFC §3 ใช้รูปแบบ `pointer` แบบนี้) |

ห้ามใส่ stack trace, SQL, ชื่อ host ภายใน ใน `detail` (OWASP API8:2023)

### 2.5 แบบฝึกหัด

1. "สมาชิกดูประวัติการยืมของตัวเอง" ใช้ `/members/{memberId}/loans` หรือ `/me/loans` ดี — ข้อดีข้อเสีย
2. client ส่ง `PATCH /books/bk_1` body `{"available": true}` ทั้งที่ `available` เป็น field ที่ server คำนวณเอง — server ควรทำอะไร
3. offset pagination พังอย่างไรกับรายการที่มีข้อมูลเข้าตลอดเวลา

<details>
<summary>เฉลย</summary>

1. `/me/loans` ไม่มี id ให้แก้ จึงลดโอกาส BOLA แต่บรรณารักษ์ที่ต้องดูของคนอื่นยังต้องมี `/members/{memberId}/loans` — **ทั้งสองแบบต้องตรวจสิทธิ์ฝั่ง server ทุก request**
2. แนะนำปฏิเสธด้วย 422 (หรือ 400 ตามที่ spec เลือก) อย่างน้อยที่สุด **ห้ามนำค่าไปใช้** — นี่คือ mass assignment (OWASP API3:2023) กันใน spec ด้วย write schema ที่ `additionalProperties: false` (บทที่ 4 ตัวอย่าง 4.2)
3. แถวใหม่แทรกที่หน้าแรก → ทุกหน้าเลื่อน → เห็นรายการซ้ำ ถ้ามีการลบ → ข้ามรายการ

</details>

### 2.6 Risk Register — บทที่ 2

**ความถูกต้อง**

| ID | ความเสี่ยง / ความเข้าใจผิด | ผลถ้าผิด | ตรวจกับ | ผล |
|---|---|---|---|---|
| R2.1 | อ้างว่าเป็น REST ทั้งที่ไม่มี hypermedia | เข้าใจหลักผิด | Fielding (2000) บทที่ 5; บล็อก Fielding (2008) "REST APIs must be hypertext-driven" | ✅ ระบุในบทแล้ว |
| R2.2 | PUT ส่งบาง field → ข้อมูลหาย | data loss | RFC 9110 §9.3.4 | ✅ |
| R2.3 | Merge Patch ตั้งค่าเป็น null ได้ | bug เงียบ | RFC 7396 §2 (null = ลบ member) | ✅ |
| R2.4 | `limit` ไม่มีค่าสูงสุด | DoS / ค่า cloud พุ่ง | OWASP API4:2023 | ✅ ตัวอย่างกำหนด max 100 |
| R2.5 | id สุ่ม = ปลอดภัยแล้ว | BOLA | OWASP API1:2023 — ต้องตรวจ ownership ทุก request | ✅ |
| R2.6 | ใช้ RFC 7807 เป็นฉบับล่าสุด | อ้างของเก่า | RFC 9457 obsoletes RFC 7807 | ✅ |
| R2.7 | cursor base64 = เข้ารหัสแล้ว | ข้อมูลรั่ว | decode จริงด้วย Node → อ่านได้ทันที | ✅ |
| R2.8 | camelCase/snake_case, plural เป็น "มาตรฐาน" | ทะเลาะกันเปล่าๆ | ไม่มี RFC กำหนด | ⚠️ convention — สำคัญที่สม่ำเสมอ |

**ความครบถ้วน**

- ครอบคลุม: resource modeling, CRUD mapping, PUT/PATCH, pagination, error format
- ไม่ครอบคลุม: HATEOAS แบบลงมือทำ, bulk operation, งานที่ใช้เวลานาน (แนวทางทั่วไป: ตอบ 202 + resource สถานะงาน — ค้นต่อเอง), อัปโหลดไฟล์ (multipart)

**No-sycophancy check**

- "คืนหนังสือ" แบบ `PATCH /loans/{id}` กับ `POST /loans/{id}/return` **ไม่มีแบบเดียวที่ถูก** สิ่งที่ผิดคือการใช้ปนกันโดยไม่มีกติกา

---

## บทที่ 3 — Authentication, Authorization และ JWT

### 3.1 เป้าหมาย

แยก authn/authz ได้ · เลือกกลไก auth ตามสถานการณ์ · แกะและ validate JWT ถูกวิธี · รู้ช่องโหว่หลักและวิธีกัน · ออกแบบ access/refresh token

### 3.2 แนวคิดหลัก

- **Authentication (AuthN)** = "คุณคือใคร" → ล้มเหลว = **401**
- **Authorization (AuthZ)** = "คุณทำสิ่งนี้ได้ไหม" → ล้มเหลว = **403** (หรือ 404 ถ้าไม่อยากเปิดเผยว่ามี resource)
- **JWT** (RFC 7519) = รูปแบบ token ที่บรรจุ claims ส่วนใหญ่เป็น **JWS** (RFC 7515) = **เซ็น ไม่ใช่เข้ารหัส** ใครถือ token ก็อ่าน payload ได้ ถ้าต้องปิดข้อมูลใช้ JWE (RFC 7516) หรือไม่ใส่ข้อมูลลับเลย
  เปรียบ: JWT แบบเซ็น = บัตรที่มีตราประทับ ใครก็อ่านได้ แต่ปลอมตราไม่ได้
- **JWT ≠ OAuth 2.0** — OAuth 2.0 (RFC 6749) = framework การมอบสิทธิ์ access token จะเป็น JWT หรือไม่ก็ได้ (ถ้าเป็น JWT มี profile ใน RFC 9068)

### 3.3 ขั้นตอน step-by-step

**Step 1 — เลือกกลไก** (ดูตัวอย่าง 3.1)

**Step 2 — เข้าใจโครง JWT:** `header.payload.signature` แต่ละส่วนเป็น base64url (ไม่มี padding `=`)

**Step 3 — รู้ registered claims** (RFC 7519 §4.1)

| Claim | ความหมาย |
|---|---|
| `iss` | ใครออก token |
| `sub` | token นี้เป็นของใคร (user id) |
| `aud` | token นี้ตั้งใจให้ใช้กับ API ไหน (string หรือ array) |
| `exp` | หมดอายุเมื่อไหร่ |
| `nbf` | ห้ามใช้ก่อนเวลานี้ |
| `iat` | ออกเมื่อไหร่ |
| `jti` | id ของ token (ใช้กันใช้ซ้ำ / denylist) |

`exp`, `nbf`, `iat` เป็น **NumericDate = วินาที** นับจาก 1970-01-01 UTC (**ไม่ใช่ millisecond**)

**Step 4 — เลือก algorithm**

| alg | ประเภท | ใช้เมื่อ |
|---|---|---|
| HS256 | HMAC (secret ร่วม) | ผู้ออกและผู้ตรวจเป็นระบบเดียวกัน — secret ต้อง ≥ 256 bit (RFC 7518 §3.2) |
| RS256 / PS256 | RSA (คู่ key) | หลาย service ตรวจ — แจก public key ผ่าน JWKS ได้โดยไม่ต้องแชร์ secret |
| ES256 / EdDSA | Elliptic curve (คู่ key) | เหมือน RS256 แต่ key และ signature เล็กกว่า |
| `none` | ไม่เซ็น | **ปฏิเสธเสมอ** |

**Step 5 — Validate ตามลำดับ ฝั่ง server ทุก request**

1. แยก 3 ส่วน, decode header
2. `alg` ต้องอยู่ใน **allowlist ที่ server กำหนด** ห้ามเชื่อ `alg` จาก token (RFC 8725 §3.1)
3. เลือก key จาก config/JWKS ที่เชื่อถือเท่านั้น — `kid` ใช้เลือกจากชุด key ที่รู้จัก ห้ามโหลด key จาก `jku`/`x5u` ที่มากับ token (RFC 8725 §3.10)
4. ตรวจ signature
5. ตรวจ `exp` (และ `nbf`) เผื่อ clock skew เล็กน้อย — RFC 7519 §4.1.4: "usually no more than a few minutes"
6. ตรวจ `iss` ตรงผู้ออกที่คาด (RFC 8725 §3.8)
7. ตรวจ `aud` มีชื่อ API นี้ (RFC 8725 §3.9)
8. ถ้าระบบมี token หลายชนิด ตรวจ `typ` ด้วย (เช่น `at+jwt` ตาม RFC 9068) (RFC 8725 §3.11)
9. **แล้วค่อย** authorization: scope/role + ownership ของ resource

**Step 6 — ส่ง token:** `Authorization: Bearer <token>` (RFC 6750 §2.1) **ห้ามใส่ใน URL** (RFC 6750 §5.3 — ไปโผล่ใน log, history, `Referer`)

**Step 7 — ออกแบบอายุ:** access token สั้น (ที่พบบ่อยคือ 5–15 นาที — **convention ไม่ใช่มาตรฐาน**) + refresh token ที่ยาวกว่า + rotation

**Step 8 — เขียนลง spec** (บทที่ 4 ตัวอย่าง 4.4): `securitySchemes` + 401/403 + `WWW-Authenticate`

### 3.4 ตัวอย่าง 5 ข้อ

#### ตัวอย่าง 3.1 — เลือกกลไก auth ตามสถานการณ์

| สถานการณ์ | เลือก | เหตุผล |
|---|---|---|
| Web app + backend ของเราเอง domain เดียว | session cookie (`HttpOnly; Secure; SameSite`) | revoke ง่าย ไม่จำเป็นต้องใช้ JWT |
| Mobile app + API หลาย service | OAuth 2.0 Authorization Code + PKCE → access token (JWT) | แต่ละ service ตรวจเองด้วย public key |
| Partner server-to-server | OAuth client credentials หรือ mTLS | ไม่มี user เกี่ยวข้อง |
| Script ภายในทีม อ่านอย่างเดียว | API key ใน header (ไม่ใช่ query) + scope จำกัด + rotate | ง่าย แต่ API key ระบุ "แอป" ไม่ใช่ "คน" |
| ให้แอปภายนอกเข้าถึงข้อมูล user | OAuth 2.0 + consent | user ไม่ต้องให้รหัสผ่านกับแอปภายนอก |

ความจริง: **JWT ไม่ได้ดีกว่า session เสมอไป** ข้อเสียหลักของ JWT คือ revoke ก่อนหมดอายุได้ยาก (R3.7)

#### ตัวอย่าง 3.2 — แกะ JWT จริง (สร้างด้วย jose 6.3.1)

Token ตัวอย่าง (HS256, เซ็นด้วย secret สำหรับฝึก `dev-only-secret-change-me-0123456789abcdef` = 42 bytes = 336 bit ≥ 256 bit):

```text
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoibWVtYmVyIiwic2NvcGUiOiJib29rczpyZWFkIGxvYW5zOndyaXRlIiwic3ViIjoidXNlcl8xMjMiLCJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJhdWQiOiJodHRwczovL2FwaS5leGFtcGxlLmNvbSIsImlhdCI6MTc5Nzk4NDAwMCwiZXhwIjoxNzk3OTg0OTAwLCJqdGkiOiI5ZjFjMmI3ZS0wMDAxIn0.A4xrbNg52nMbVchxfXTCZirgUg6lxoPUG1A5yPTn8x0
```

Decode เองได้ **โดยไม่ต้องรู้ secret:**

```bash
TOKEN='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoibWVtYmVyIiwic2NvcGUiOiJib29rczpyZWFkIGxvYW5zOndyaXRlIiwic3ViIjoidXNlcl8xMjMiLCJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJhdWQiOiJodHRwczovL2FwaS5leGFtcGxlLmNvbSIsImlhdCI6MTc5Nzk4NDAwMCwiZXhwIjoxNzk3OTg0OTAwLCJqdGkiOiI5ZjFjMmI3ZS0wMDAxIn0.A4xrbNg52nMbVchxfXTCZirgUg6lxoPUG1A5yPTn8x0'
node -e '
const [h, p] = process.argv[1].split(".");
console.log(Buffer.from(h, "base64url").toString());
console.log(Buffer.from(p, "base64url").toString());
' "$TOKEN"
```

ผลจริง:

```json
{"alg":"HS256","typ":"JWT"}
{"role":"member","scope":"books:read loans:write","sub":"user_123","iss":"https://auth.example.com","aud":"https://api.example.com","iat":1797984000,"exp":1797984900,"jti":"9f1c2b7e-0001"}
```

อ่านค่า: `iat` 1797984000 = 2026-12-23T00:00:00Z · `exp` = `iat` + 900 วินาที = อายุ 15 นาที · `aud` = ใช้ได้กับ `https://api.example.com` เท่านั้น

บทเรียน: payload อ่านได้ทุกคนที่ถือ token → **ห้ามใส่** รหัสผ่าน, เลขบัตรประชาชน, ข้อมูลส่วนบุคคลเกินจำเป็น

> secret ข้างบนเปิดเผยเพื่อการฝึกเท่านั้น ระบบจริงต้องสุ่มจาก CSPRNG เช่น `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` และเก็บใน secret manager

#### ตัวอย่าง 3.3 — Validate ถูกวิธี (Node.js + jose)

```js
// verify.mjs — ติดตั้ง: npm install jose@6
import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET); // ต้อง ≥ 32 bytes

export async function verifyAccessToken(token) {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ['HS256'],                // allowlist — ไม่เชื่อ alg ใน token
    issuer: 'https://auth.example.com',
    audience: 'https://api.example.com',
    clockTolerance: 30,                   // วินาที เผื่อนาฬิกาเพี้ยน
  });
  return payload; // ผ่านแล้วค่อยตรวจ scope / ownership ต่อ
}
```

ถ้าใช้ asymmetric key จาก JWKS ของ identity provider:

```js
import { createRemoteJWKSet, jwtVerify } from 'jose';
const JWKS = createRemoteJWKSet(new URL('https://auth.example.com/.well-known/jwks.json'));
const { payload } = await jwtVerify(token, JWKS, {
  algorithms: ['RS256'],
  issuer: 'https://auth.example.com',
  audience: 'https://api.example.com',
});
```

ผลทดสอบจริงกับ token ในตัวอย่าง 3.2 (ภาคผนวก ง):

| กรณี | ผล |
|---|---|
| token ถูกต้อง | ผ่าน `sub = user_123` |
| `aud` ผิด (เอาไปใช้กับ `https://admin.example.com`) | `ERR_JWT_CLAIM_VALIDATION_FAILED` |
| หมดอายุ | `ERR_JWT_EXPIRED` |
| แก้ payload เป็น `role: admin` แต่ใช้ signature เดิม | `ERR_JWS_SIGNATURE_VERIFICATION_FAILED` |
| header `alg: none` ตัด signature ทิ้ง | `ERR_JOSE_ALG_NOT_ALLOWED` |
| เซ็นด้วย HS512 (ไม่อยู่ใน allowlist) | `ERR_JOSE_ALG_NOT_ALLOWED` |

**ห้ามใช้ `decodeJwt()` / `jwt.decode()` แทนการ verify** — decode ไม่ตรวจลายเซ็น

#### ตัวอย่าง 3.4 — ช่องโหว่ JWT 6 แบบ และวิธีกัน

| การโจมตี | ทำอย่างไร | กันอย่างไร |
|---|---|---|
| `alg: none` | ตั้ง header เป็น none แล้วตัด signature ทิ้ง | allowlist alg (RFC 8725 §3.1) |
| Algorithm confusion (RS256 → HS256) | server ตรวจด้วย RSA public key แต่ attacker เปลี่ยน alg เป็น HS256 แล้วเซ็น HMAC โดยใช้ public key (ซึ่งเป็นข้อมูลสาธารณะ) เป็น secret — library ที่เชื่อ alg จาก header จะผ่าน | ผูก key กับ alg ฝั่ง server + allowlist |
| Secret อ่อน | brute force HS256 แบบ offline จาก token ที่ดักได้ | secret สุ่ม ≥ 256 bit จาก CSPRNG (RFC 7518 §3.2, RFC 8725 §3.5) |
| ไม่ตรวจ `aud` | เอา token ของ service A ไปใช้กับ service B | ตรวจ `aud` (RFC 8725 §3.9) |
| `kid` / `jku` injection | `kid` เป็น path traversal หรือ SQL, `jku` ชี้ไป key ของ attacker | `kid` เลือกจากชุด key ที่รู้จักเท่านั้น ไม่โหลด key จาก URL ใน token (RFC 8725 §3.10) |
| Token รั่ว | อยู่ใน URL / log / localStorage แล้วโดน XSS | ใช้ `Authorization` header, ไม่ log token, อายุสั้น, browser พิจารณา BFF หรือ HttpOnly cookie |

#### ตัวอย่าง 3.5 — Access + Refresh token พร้อม rotation

```text
1. login สำเร็จ → 200
   {"access_token":"<JWT 15 นาที>","token_type":"Bearer","expires_in":900,"refresh_token":"RT1"}
2. เรียก API:     Authorization: Bearer <access_token>
3. access หมดอายุ → 401
   WWW-Authenticate: Bearer error="invalid_token", error_description="The access token expired"
4. ขอใหม่ด้วย RT1 → ได้ access ใหม่ + RT2 และ RT1 ใช้ไม่ได้อีก   ← rotation
5. มีคนใช้ RT1 ซ้ำ  → server รู้ว่า refresh token รั่ว → revoke ทั้งสาย (RT2 ด้วย) บังคับ login ใหม่
```

- RFC 9700 §4.14: refresh token ของ public client ต้อง sender-constrained **หรือ** ใช้ rotation
- error code ของ Bearer (RFC 6750 §3.1): `invalid_request` → 400 · `invalid_token` → 401 · `insufficient_scope` → 403
- Revoke access token ก่อนหมดอายุ: ทำได้ด้วย denylist ตาม `jti` (ต้องมี storage = เสียความ stateless) หรือยอมรับความเสี่ยงช่วงอายุสั้น — **trade-off นี้ต้องเขียนลงเอกสาร**

ที่เก็บ token ฝั่ง browser:

| ที่เก็บ | ความเสี่ยง |
|---|---|
| localStorage / sessionStorage | XSS อ่านแล้วส่งออกได้ทันที |
| ตัวแปรใน memory | XSS ยังใช้ token ได้ระหว่างเปิดหน้า แต่ขโมยไปใช้ยาวยากขึ้น · refresh หน้าแล้วหาย |
| cookie `HttpOnly; Secure; SameSite` | JS อ่านไม่ได้ แต่ต้องกัน CSRF |
| BFF (backend-for-frontend) เก็บ token ฝั่ง server | ซับซ้อนขึ้น แต่ปลอดภัยที่สุดในกลุ่มนี้ (แนวทางของ IETF draft "OAuth 2.0 for Browser-Based Applications") |

ความจริง: **ไม่มีที่เก็บไหนรอดถ้ามี XSS** ต้องแก้ XSS ที่ต้นเหตุ

### 3.5 แบบฝึกหัด

1. ใช้ token ในตัวอย่าง 3.2 กับ `https://admin.example.com` ได้ไหม เพราะอะไร
2. ทีมอยากใส่ email + เบอร์โทรใน JWT "จะได้ไม่ต้อง query DB" — ตอบทีมว่าอะไร
3. ใช้ HS256 secret เดียวกับ 5 microservices ที่ต่างทีมดูแล — เสี่ยงอะไร

<details>
<summary>เฉลย</summary>

1. **ไม่ได้** — `aud` = `https://api.example.com` server ที่ตรวจ `aud` จะปฏิเสธ (ทดสอบจริงได้ `ERR_JWT_CLAIM_VALIDATION_FAILED`)
2. payload อ่านได้ทุกคนที่ถือ token (log, proxy, browser extension) และถ้าข้อมูลเปลี่ยน token เก่ายังถือค่าเก่าจนหมดอายุ — ใส่เฉพาะที่จำเป็นต่อการตัดสินสิทธิ์ (`sub`, `scope`)
3. ทุก service ถือ secret เดียวกัน = **ทุก service ออก token ปลอมได้** รั่วที่เดียวพังทั้งระบบ → ใช้ asymmetric (RS256/ES256/EdDSA) ให้ service ถือแค่ public key

</details>

### 3.6 Risk Register — บทที่ 3

**ความถูกต้อง**

| ID | ความเสี่ยง / ความเข้าใจผิด | ผลถ้าผิด | ตรวจกับ | ผล |
|---|---|---|---|---|
| R3.1 | เชื่อว่า JWT ถูกเข้ารหัส | ข้อมูลส่วนบุคคลรั่ว | RFC 7515; decode จริงโดยไม่ใช้ secret | ✅ |
| R3.2 | ไม่ allowlist alg | ปลอม token ได้ (none / confusion) | RFC 8725 §3.1; รันจริง alg none และ HS512 ถูกปฏิเสธ | ✅ |
| R3.3 | HS256 secret สั้น | brute force ได้ | RFC 7518 §3.2 (MUST ≥ ขนาด hash) | ✅ |
| R3.4 | ไม่ตรวจ `aud` / `iss` | token substitution | RFC 8725 §3.8–3.9; รันจริง aud ผิดถูกปฏิเสธ | ✅ |
| R3.5 | ใส่ `exp` เป็น millisecond | token อายุยาวกว่าที่ตั้งใจ 1000 เท่า | RFC 7519 §2 (NumericDate = seconds) | ✅ |
| R3.6 | ส่ง token ใน query string | รั่วผ่าน log / Referer | RFC 6750 §5.3 | ✅ |
| R3.7 | คิดว่า JWT revoke ได้ทันที | user ที่ถูกแบนยังใช้ได้จนถึง `exp` | ธรรมชาติของ self-contained token | ✅ ระบุ trade-off แล้ว |
| R3.8 | "อายุ 15 นาทีเป็นมาตรฐาน" | เข้าใจผิด | ไม่มี RFC บังคับตัวเลข | ⚠️ convention |
| R3.9 | ใช้ CORS เป็น security ของ API | attacker ใช้ curl/server ข้าม CORS ได้ | CORS บังคับโดย browser เท่านั้น (WHATWG Fetch Standard) | ✅ |
| R3.10 | ใช้ OAuth implicit / password grant | token รั่ว / ฝึก user ให้กรอกรหัสผิดที่ | RFC 9700 §2.1.2 (implicit: SHOULD NOT), §2.4 (password grant: MUST NOT) | ✅ |

**ความครบถ้วน**

- ครอบคลุม: authn/authz, การเลือกกลไก, โครง JWT, claims, alg, ลำดับ validate, ช่องโหว่หลัก, refresh rotation, ที่เก็บฝั่ง browser
- ไม่ครอบคลุม: เขียน OAuth server เอง (**อย่าทำ** ใช้ identity provider), OIDC `id_token` ละเอียด, DPoP (RFC 9449) / mTLS-bound token, JWE, ขั้นตอน key rotation ละเอียด (หลักการ: JWKS ถือหลาย `kid` พร้อมกันช่วงเปลี่ยน key)

**No-sycophancy check**

- ถ้าระบบเป็น web app เดียว + backend เดียว **session cookie มักง่ายและปลอดภัยกว่า JWT** อย่าใช้ JWT เพราะ "ใครๆ ก็ใช้"
- โค้ดตัวอย่างตรวจ token ถูกต้อง แต่ **ยังไม่ได้ทำ authorization** — การตรวจว่า user เป็นเจ้าของ resource ต้องเขียนเพิ่มเสมอ

---

## บทที่ 4 — เขียน API Spec ด้วย OpenAPI 3.1

### 4.1 เป้าหมาย

เขียน spec ตั้งแต่ศูนย์ → lint ผ่าน 0 error → เปิด mock ให้ frontend ใช้ได้ก่อน backend เสร็จ

### 4.2 แนวคิดหลัก

- **OpenAPI Specification (OAS)** = มาตรฐานเขียน HTTP API แบบเครื่องอ่านได้ (YAML/JSON)
- เวอร์ชัน: 3.0.x (เก่า แพร่หลาย) · **3.1.x** (ใช้ JSON Schema 2020-12 เต็มตัว) · 3.2.x (ล่าสุดคือ 3.2.1 ณ 2026-12-23)
  playbook นี้ใช้ **3.1.0** เพราะ tooling รองรับกว้าง ก่อนขยับไป 3.2 ให้ตรวจว่า linter/generator ที่ใช้รองรับแล้ว
- **Spec-first (design-first):** เขียน spec → review → mock → implement → contract test
  ตรงข้ามกับ code-first (gen spec จากโค้ด) ซึ่งเริ่มเร็วกว่า แต่ spec มักตามหลังและไม่มีใคร review สัญญาก่อนเขียนโค้ด
- เปรียบ: spec = แบบแปลนบ้าน สร้างก่อนแล้ววาดแบบทีหลัง = ได้บ้านที่ไม่มีใครตรวจแบบ

### 4.3 แผนที่โครงสร้าง

> บล็อกนี้ไว้ดูโครงเท่านั้น lint ไม่ผ่านแน่นอน (ค่าว่างทั้งหมด) — ไฟล์ที่ใช้งานได้จริงอยู่ในตัวอย่าง 4.1 และภาคผนวก ก

```yaml
openapi: 3.1.0        # เวอร์ชัน OAS
info:                 # ชื่อ, เวอร์ชันของ API, license, contact
servers:              # base URL ของแต่ละ environment
security:             # auth ค่าเริ่มต้นทั้งไฟล์
tags:                 # จัดกลุ่ม operation
paths:                # endpoint → operation (get/post/put/patch/delete)
  /books/{bookId}:
    get:
      operationId:    # ชื่อไม่ซ้ำ ใช้ gen code
      parameters:     # path / query / header / cookie
      requestBody:
      responses:      # key ต้องเป็น string เช่น '200'
components:           # ของใช้ซ้ำ อ้างด้วย $ref
  schemas: {}
  parameters: {}
  responses: {}
  headers: {}
  securitySchemes: {}
```

### 4.4 ขั้นตอน step-by-step

1. เริ่มจาก skeleton ที่ valid แล้ว **lint ทันที** (ตัวอย่าง 4.1)
2. เขียน schema ของ resource ใน `components/schemas` แยก read กับ write (ตัวอย่าง 4.2)
3. เขียน operation ทีละตัว: `operationId`, `summary`, `parameters`, `requestBody`, `responses` ทั้งสำเร็จและล้มเหลว (ตัวอย่าง 4.3)
4. ใส่ `securitySchemes` + `security` (ตัวอย่าง 4.4)
5. ย้ายของที่ซ้ำไป `components` แล้วอ้างด้วย `$ref` (ตัวอย่าง 4.5)
6. lint → แก้ error ให้เหลือ 0 → ตัดสินใจเรื่อง warning แบบมีเหตุผล
7. เปิด mock ด้วย Prism แล้วยิง curl ดูพฤติกรรม
8. ส่งให้คนอื่น review ด้วย checklist ข้อ 5.6

### 4.5 ตัวอย่าง 5 ข้อ

#### ตัวอย่าง 4.1 — Skeleton เล็กที่สุด + lint (ผลจริง)

ไฟล์ `minimal.yaml` (valid ตาม OAS 3.1):

```yaml
openapi: 3.1.0
info:
  title: Library API
  version: 0.1.0
paths:
  /health:
    get:
      operationId: getHealth
      summary: ตรวจว่าระบบยังทำงาน
      responses:
        '200':
          description: ระบบปกติ
          content:
            application/json:
              schema:
                type: object
                required: [status]
                properties:
                  status:
                    type: string
                    enum: [ok]
```

```bash
npx @redocly/cli lint minimal.yaml
```

ผลจริง (Redocly recommended ruleset):

```text
error    no-empty-servers        Servers must be present.
error    security-defined        Every operation should have security defined on it or on the root level.
warning  info-license            Info object should contain `license` field.
warning  operation-4xx-response  Operation must have at least one `4XX` response.
```

แก้แล้ว:

```yaml
openapi: 3.1.0
info:
  title: Library API
  version: 0.1.0
  license:
    name: MIT
    identifier: MIT
servers:
  - url: https://api.library.test/v1
paths:
  /health:
    get:
      operationId: getHealth
      summary: ตรวจว่าระบบยังทำงาน
      security: []            # ประกาศชัดว่า endpoint นี้ public (ไม่ใช่ลืมใส่)
      responses:
        '200':
          description: ระบบปกติ
          content:
            application/json:
              schema:
                type: object
                required: [status]
                properties:
                  status:
                    type: string
                    enum: [ok]
```

ผล: `Your API description is valid` เหลือ 1 warning (ไม่มี 4xx — สำหรับ health check ยอมรับได้)

บทเรียน: **valid ตาม OAS ≠ ผ่านกฎของทีม** และ warning คือความเห็นของ ruleset ตัดสินใจเองได้ถ้ามีเหตุผล

#### ตัวอย่าง 4.2 — Schema ของ resource: แยก read model กับ write model

```yaml
components:
  schemas:
    Book:                      # ใช้ใน response
      type: object
      required: [id, isbn, title, author, available, createdAt]
      properties:
        id:
          type: string
          readOnly: true
          examples: [bk_7Hq2LmX9pA3c]
        isbn:
          type: string
          pattern: '^97[89][0-9]{10}$'
          examples: ['9780132350884']
        title:
          type: string
          minLength: 1
          maxLength: 300
          examples: [Clean Code]
        author:
          type: string
          minLength: 1
          maxLength: 200
          examples: [Robert C. Martin]
        publishedYear:
          type: [integer, 'null']    # OAS 3.1 — แทน nullable: true ของ 3.0
          minimum: 1450
          maximum: 2100
          examples: [2008]
        available:
          type: boolean
          readOnly: true
        createdAt:
          type: string
          format: date-time          # RFC 3339
          readOnly: true
          examples: ['2026-12-23T08:30:00Z']
    BookCreate:                # ใช้ใน request — รับเฉพาะที่ client กำหนดได้
      type: object
      additionalProperties: false
      required: [isbn, title, author]
      properties:
        isbn:
          $ref: '#/components/schemas/Book/properties/isbn'
        title:
          $ref: '#/components/schemas/Book/properties/title'
        author:
          $ref: '#/components/schemas/Book/properties/author'
        publishedYear:
          $ref: '#/components/schemas/Book/properties/publishedYear'
```

ทำไมต้องแยก:
- `required` ต่างกัน: response มี `id` / `createdAt` เสมอ แต่ request ห้ามมี
- `readOnly` ใน OAS 3.1 เป็น **annotation ของ JSON Schema** — server ไม่ได้บังคับให้เอง จึงแยก `BookCreate` + `additionalProperties: false` (ทดสอบกับ Prism: ส่ง `"role":"admin"` มาด้วย → ถูกปฏิเสธ "must NOT have additional properties")
- ใน Schema Object ของ 3.1 ใช้ `examples` (array) — `example` ตัวเดียวถูก deprecate ในส่วนนี้

#### ตัวอย่าง 4.3 — Operation ครบ: `GET /books/{bookId}`

```yaml
paths:
  /books/{bookId}:
    parameters:                      # ใช้ร่วมทุก operation ใต้ path นี้
      - $ref: '#/components/parameters/BookId'
    get:
      tags: [books]
      operationId: getBook
      summary: ดูหนังสือ 1 เล่ม
      security: []                   # อ่านได้โดยไม่ต้อง login
      responses:
        '200':
          description: พบหนังสือ
          headers:
            ETag:
              $ref: '#/components/headers/ETag'
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '404':
          $ref: '#/components/responses/NotFound'
        '429':
          $ref: '#/components/responses/TooManyRequests'
components:
  parameters:
    BookId:
      name: bookId
      in: path
      required: true                 # path parameter ต้อง required: true เสมอ (OAS บังคับ)
      schema:
        type: string
        pattern: '^bk_[A-Za-z0-9]{12}$'
      example: bk_7Hq2LmX9pA3c
```

อ่านแบบนี้: ทุกสิ่งที่ client ต้องรู้อยู่ครบ — ส่งอะไร (path param รูปแบบไหน), ได้อะไร (200 + schema + ETag), พังแบบไหน (404, 429) และต้อง login ไหม (`security: []` = ไม่ต้อง)

#### ตัวอย่าง 4.4 — `securitySchemes`: Bearer JWT + endpoint public

```yaml
security:                            # ค่าเริ่มต้น: ทุก operation ต้องมี bearer token
  - bearerAuth: []
paths:
  /books:
    get:
      security: []                   # override: public
      # ...
    post:                            # ไม่เขียน security = ใช้ค่าเริ่มต้น (ต้องมี token)
      # ...
      responses:
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: >
        Access token แบบ JWT (RS256) อายุ 15 นาที.
        Server ต้องตรวจ signature, alg (allowlist), iss, aud, exp ทุก request.
  responses:
    Unauthorized:
      description: ไม่มี token / token ไม่ valid / หมดอายุ
      headers:
        WWW-Authenticate:
          $ref: '#/components/headers/WWWAuthenticate'
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
```

- `bearerFormat: JWT` เป็นแค่คำอธิบาย — **tool ไม่ตรวจ JWT ให้** spec ไม่ enforce อะไรเลย server ต้องทำเองตามบทที่ 3
- ผลทดสอบ Prism: `POST /books` ไม่มี `Authorization` → mock ตอบ 401 พร้อม `WWW-Authenticate`

#### ตัวอย่าง 4.5 — Reuse ด้วย `$ref` + lint + mock (ผลจริง)

ของที่ซ้ำ (parameters `Limit`/`Cursor`, responses `NotFound`/`TooManyRequests`/..., schema `Problem`) อยู่ใน `components` แล้วอ้างด้วย `$ref` — ดูไฟล์เต็มในภาคผนวก ก

```bash
# 1) lint — เลือกอย่างใดอย่างหนึ่ง หรือทั้งคู่
npx @redocly/cli lint library.yaml
printf 'extends: ["spectral:oas"]\n' > .spectral.yaml
npx @stoplight/spectral-cli lint library.yaml

# 2) mock server
npx @stoplight/prism-cli mock library.yaml -p 4010

# 3) อีก terminal — ยิง mock
curl -i "http://127.0.0.1:4010/books?limit=2"
curl -i "http://127.0.0.1:4010/books?limit=500"
curl -i -X POST http://127.0.0.1:4010/books \
  -H 'Content-Type: application/json' \
  -d '{"isbn":"9780132350884","title":"Clean Code","author":"Robert C. Martin"}'
curl -i -X POST http://127.0.0.1:4010/books \
  -H 'Authorization: Bearer x' -H 'Content-Type: application/json' \
  -d '{"isbn":"123","title":"X","author":"Y","role":"admin"}'
```

ผลจริง (Prism 5.14.2):

| Request | ผล |
|---|---|
| `GET /books?limit=2` | 200 + body ตาม schema (จาก `examples`) |
| `GET /books?limit=500` | 400 — "limit must be <= 100" |
| `POST /books` ไม่มี token | 401 + `WWW-Authenticate` |
| `POST /books` isbn ผิด + field `role` เกิน | 422 — ฟ้องทั้ง `pattern` และ `additionalProperties` |

สิ่งที่เจอจริงตอนทำ playbook นี้ (เก็บเป็นบทเรียน):
1. รอบแรก schema ไม่มี `examples` → Prism สุ่มค่า `isbn` ที่ **ผิด pattern ของ spec ตัวเอง** → ใส่ `examples` ให้ทุก field ที่มี `pattern`
2. ขาด header ที่ `required` (เช่น `Idempotency-Key`, `If-Match`) Prism ตอบ **422** แม้ spec จะบอกว่าควรเป็น 400 / 428 → **mock ตรวจ "รูปร่าง" ได้ แต่ "ความหมาย" ต้อง implement และ test เอง**
3. Prism ส่ง `Access-Control-Allow-Origin: *` และ `Access-Control-Allow-Credentials: true` เป็นค่า dev — **ห้ามลอกไปใช้ production**

### 4.6 แบบฝึกหัด

1. เพิ่ม `GET /members/me/loans` ลงใน `library.yaml` (ภาคผนวก ก) ให้ lint ผ่าน 0 error
2. เปลี่ยน `publishedYear` เป็นแบบ 3.0 (`type: integer` + `nullable: true`) แล้ว lint ภายใต้ `openapi: 3.1.0` — เกิดอะไร
3. ทำไม `'200'` ต้องมีเครื่องหมายคำพูด

<details>
<summary>เฉลย</summary>

1. แนวทาง: path `/members/me/loans` → `get` + `operationId: listMyLoans` + ใช้ security ค่าเริ่มต้น + parameters `Limit`/`Cursor` + responses `200` (object ที่มี `data: Loan[]` และ `nextCursor`), `401`, `429`
2. ผลจริง: Redocly ฟ้อง **error** `Property 'nullable' is not expected here.` แต่ Spectral (`spectral:oas`) **ไม่ฟ้อง** → linter แต่ละตัวจับไม่เท่ากัน ใช้ 2 ตัวถ้าทำได้ วิธีถูกใน 3.1: `type: [integer, 'null']`
3. OAS กำหนดให้ key ของ response code อยู่ในเครื่องหมายคำพูด เพื่อให้ JSON และ YAML ตรงกัน (YAML ตีความ `200` เป็นตัวเลข)

</details>

### 4.7 Risk Register — บทที่ 4

**ความถูกต้อง**

| ID | ความเสี่ยง / ความเข้าใจผิด | ผลถ้าผิด | ตรวจกับ | ผล |
|---|---|---|---|---|
| R4.1 | spec lint ผ่าน = API ถูก/ปลอดภัย | ปล่อยของพัง | lint ตรวจเอกสาร ไม่ตรวจ server → ต้อง contract test + security test (บทที่ 5) | ✅ |
| R4.2 | `readOnly`/`writeOnly` ถูกบังคับอัตโนมัติ | mass assignment | OAS 3.1 Schema Object = JSON Schema (annotation); ทดสอบ Prism ด้วย write schema แยก | ✅ |
| R4.3 | ผสม syntax 3.0 ใน 3.1 (`nullable`) | tool ตีความผิด | รันจริง: Redocly error, Spectral เงียบ | ✅ |
| R4.4 | path param ไม่ใส่ `required: true` | spec invalid | OAS 3.1 Parameter Object | ✅ |
| R4.5 | endpoint public แต่ไม่ใส่ `security: []` | frontend งง / เปิดช่องโดยไม่ตั้งใจ | OAS Security Requirement semantics; Redocly rule `security-defined` | ✅ |
| R4.6 | spec ตัวอย่างในไฟล์นี้ผิด | ผู้เรียนลอกของผิด | Redocly CLI 2.98.0: valid 0 error · Spectral 6.17.1: 0 error · Prism 5.14.2 ทดสอบ 8 request | ✅ |
| R4.7 | เวอร์ชัน OAS ล่าสุด | ใช้เก่าเกิน/ใหม่เกิน tool | spec.openapis.org มี 3.1.2 และ 3.2.1 (ตรวจ 2026-12-23) | ⚠️ เปลี่ยนตามเวลา |
| R4.8 | mock ตอบ status ตรงความหมายที่ spec เขียน | เข้าใจผิดว่า server จะทำแบบนั้น | รันจริง: Prism ตอบ 422 เมื่อขาด required header | ✅ ระบุแล้ว |

**ความครบถ้วน**

- ครอบคลุม: โครง OAS, schema read/write, operation, security, `$ref`, lint, mock
- ไม่ครอบคลุม: code generation (openapi-generator ฯลฯ), `webhooks`/`callbacks`, multipart upload, ฟีเจอร์เฉพาะของ OAS 3.2, AsyncAPI

**No-sycophancy check**

- warning ของ linter เป็นความเห็นของผู้เขียน ruleset ปิดได้ถ้ามีเหตุผลและเขียนไว้ แต่ **ห้ามปิด error เพื่อให้ "ผ่าน"**
- ตัวอย่างในบทนี้เป็น API ขนาดเล็ก ระบบจริงมีเรื่อง multi-team ownership, การแยกไฟล์ spec, และ governance ที่บทนี้ไม่ได้สอน

---

## บทที่ 5 — Spec ระดับ Production: ความปลอดภัย ความถูกต้อง และการ review

### 5.1 เป้าหมาย

เพิ่มกลไกที่ระบบจริงต้องมี: idempotency, concurrency control, rate limit, versioning/deprecation, security ตาม OWASP API Top 10 (2023) และ review spec ด้วย checklist

### 5.2 ขั้นตอน step-by-step

1. หา operation ที่ทำซ้ำแล้วเสียหาย (จ่ายเงิน, ยืม) → `Idempotency-Key`
2. หา resource ที่หลายคนแก้พร้อมกันได้ → `ETag` + `If-Match`
3. กำหนด rate limit + 429 + `Retry-After` ให้ทุก operation
4. เขียนนโยบาย versioning + นิยาม breaking change + ขั้นตอน deprecation
5. map spec กับ OWASP API Security Top 10 (2023)
6. ไล่ checklist ข้อ 5.6 → lint → mock → contract test หลัง implement

### 5.3 ตัวอย่าง 5 ข้อ

#### ตัวอย่าง 5.1 — `Idempotency-Key` สำหรับ `POST /loans`

```http
POST /v1/loans HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json
Idempotency-Key: 8e03978e-40d5-43e8-bc93-6894a57f9324

{"bookId":"bk_7Hq2LmX9pA3c"}
```

พฤติกรรมที่ต้องเขียนใน spec (ตาม `draft-ietf-httpapi-idempotency-key-header-09`):

| สถานการณ์ | ตอบ |
|---|---|
| ครั้งแรก | 201 + server เก็บผลไว้คู่กับ key |
| ส่งซ้ำ key เดิม + body เดิม | ส่งผลเดิมกลับ **ไม่สร้างซ้ำ** |
| ไม่ส่ง key | 400 |
| key เดิม แต่ body ต่าง | 422 |
| key เดิม ขณะ request แรกยังประมวลผลไม่เสร็จ | 409 |

กับดักตอน implement:
- key ต้องผูกกับผู้ใช้ (`sub`) — ไม่งั้น user A อาจได้ response ของ user B
- เก็บ key + hash ของ body + response ด้วย **unique constraint / atomic insert** กัน 2 request ที่มาพร้อมกัน (race condition)
- กำหนดอายุ key (เช่น 24 ชั่วโมง) และเขียนลงเอกสาร — draft ให้ resource กำหนด expiry policy และประกาศไว้

สถานะ: **Internet-Draft** (rev 09, หมดอายุ 25 May 2027) — ยังไม่ใช่ RFC

#### ตัวอย่าง 5.2 — กัน "แก้ทับกัน" ด้วย ETag + If-Match

1. A และ B `GET /books/bk_7Hq2LmX9pA3c` ได้ `ETag: "v7"` ทั้งคู่
2. A ส่ง:

```http
PATCH /v1/books/bk_7Hq2LmX9pA3c
If-Match: "v7"
Content-Type: application/merge-patch+json

{"title":"Clean Code (2nd ed.)"}
```

→ `200 OK` + `ETag: "v8"`

3. B ส่ง PATCH พร้อม `If-Match: "v7"` → **`412 Precondition Failed`** (RFC 9110 §13.1.1, §15.5.13) → B ต้อง GET ใหม่แล้วตัดสินใจ
4. ถ้าไม่ส่ง `If-Match` มาเลย → **`428 Precondition Required`** (RFC 6585 §3)

ถ้าไม่มีกลไกนี้ การแก้ของ A จะถูก B เขียนทับเงียบๆ (lost update)

#### ตัวอย่าง 5.3 — Rate limit

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
Content-Type: application/problem+json

{"type":"https://api.example.com/problems/rate-limited","title":"Too many requests","status":429,"detail":"Limit is 100 requests per minute per token"}
```

- spec ต้องระบุ: เพดานต่อ token/IP, 429 ในทุก operation, `Retry-After` (วินาทีหรือ HTTP-date ตาม RFC 9110 §10.2.3)
- client ต้อง backoff แบบ exponential + jitter และเคารพ `Retry-After`
- header `RateLimit` / `RateLimit-Policy` มาจาก `draft-ietf-httpapi-ratelimit-headers` — **ยังเป็น draft และรูปแบบเปลี่ยนมาหลายรอบ** อย่า hardcode ถ้าไม่ได้ล็อกเวอร์ชันของ draft
- ส่วนหนึ่งของ "จำกัดการใช้ทรัพยากร" (API4:2023) ทำใน spec ได้เลย: `maxLength`, `maxItems`, `maximum` ของ `limit`

#### ตัวอย่าง 5.4 — Versioning + Deprecation

แนวทาง versioning (**ไม่มีมาตรฐานเดียว**):

| แบบ | ตัวอย่าง | ข้อดี | ข้อเสีย |
|---|---|---|---|
| URI | `/v1/books` | เห็นชัด, route/cache ง่าย | URI ของ resource เปลี่ยนเมื่อขึ้น v2 |
| Header | `Api-Version: 2026-12-01` | URI คงที่ | มองไม่เห็นใน log/browser ทั่วไป |
| Media type | `Accept: application/vnd.library.v2+json` | ตามหลัก content negotiation | ซับซ้อนทั้งฝั่ง client และ tooling |

Breaking vs non-breaking:

| Breaking (ต้องขึ้น major / version ใหม่) | มักไม่ breaking |
|---|---|
| ลบหรือเปลี่ยนชื่อ field | เพิ่ม endpoint ใหม่ |
| เปลี่ยน type ของ field | เพิ่ม optional field ใน request |
| เพิ่ม required field ใน request | เพิ่ม field ใน response (ถ้า client เป็น tolerant reader) |
| เข้มงวดขึ้น เช่น `maxLength` 300 → 100 | ผ่อนคลายขึ้น เช่น `maxLength` 100 → 300 |
| เปลี่ยนความหมาย status code / เปลี่ยน auth | |

⚠️ **เพิ่มค่า enum ใน response** — client ที่ `switch` ครบทุกกรณีอาจพัง → เขียนใน spec ว่า "client ต้องรับค่า enum ที่ไม่รู้จักได้"

ประกาศเลิกใช้ใน response:

```http
HTTP/1.1 200 OK
Deprecation: @1798761600
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://api.example.com/docs/migrate-v2>; rel="deprecation"; type="text/html"
```

- `Deprecation` (RFC 9745) ใช้ Structured Field Date = `@` + epoch วินาที → `1798761600` = 2027-01-01T00:00:00Z
- `Sunset` (RFC 8594) ใช้ HTTP-date (รูปแบบต่างกันด้วยเหตุผลทางประวัติศาสตร์)
- RFC 9745 §4: เวลาใน `Sunset` **MUST NOT** ก่อนเวลาใน `Deprecation`
- ใน spec: ใส่ `deprecated: true` ที่ operation

#### ตัวอย่าง 5.5 — OWASP API Security Top 10 (2023) → สิ่งที่ spec/review ต้องมี

| ID | ชื่อ | ตัวอย่างในห้องสมุด | spec / review ต้องมี |
|---|---|---|---|
| API1 | Broken Object Level Authorization | `GET /loans/{loanId}` ของคนอื่นได้ | description: ตรวจ owner, ไม่ใช่ของตัวเอง → 404 + test ข้าม user |
| API2 | Broken Authentication | login ไม่มี rate limit, ตรวจ JWT ไม่ครบ | 429 บน endpoint auth + ลำดับ validate บทที่ 3 |
| API3 | Broken Object Property Level Authorization | PATCH ส่ง `available`/`memberId` ได้; response คืน `passwordHash` | write schema `additionalProperties: false`; response schema ระบุ field ชัด |
| API4 | Unrestricted Resource Consumption | `limit=1000000`, title 10 MB | `maximum`, `maxLength`, `maxItems`, 429 |
| API5 | Broken Function Level Authorization | member เรียก `DELETE /books/{id}` ได้ | ระบุ role ต่อ operation + 403 |
| API6 | Unrestricted Access to Sensitive Business Flows | บอทยืมหนังสือใหม่หมดในวินาทีแรก | business limit (3 เล่ม), anti-automation |
| API7 | Server Side Request Forgery | รับ `coverImageUrl` แล้ว server ไปโหลดเอง | allowlist domain, ห้าม IP ภายใน |
| API8 | Security Misconfiguration | error มี stack trace; CORS สะท้อนทุก Origin + `Allow-Credentials: true` | Problem Details ไม่มีข้อมูลภายใน, เขียน CORS policy |
| API9 | Improper Inventory Management | `/v0` เก่ายังเปิด, staging เปิด public | `servers` ครบ, sunset version เก่า |
| API10 | Unsafe Consumption of APIs | เชื่อข้อมูลจาก ISBN API ภายนอกโดยไม่ validate | validate + timeout ข้อมูลจาก 3rd-party |

### 5.4 Contract test หลัง implement

```bash
pip install schemathesis
schemathesis run library.yaml --url http://localhost:3000/v1
```

- Schemathesis สร้าง request จาก spec แล้วหา 500 และ response ที่ไม่ตรง schema
- Schemathesis 4.x ใช้ `--url` (ตรวจแล้วกับ 4.36.5) — เวอร์ชัน 3.x ใช้ `--base-url` → ตรวจด้วย `schemathesis run --help` ก่อนเสมอ
- **ไม่ได้ทดสอบ authorization ข้าม user และ business logic** → BOLA test ต้องเขียนเอง (user A ขอ loan ของ user B ต้องได้ 404)

### 5.5 แบบฝึกหัด

1. ออกแบบ `POST /payments` ให้ปลอดภัยต่อการ retry — เขียน header และตาราง response
2. เปลี่ยน `title` จาก `maxLength: 300` เป็น `100` — breaking ไหม
3. หา OWASP risk ใน: `GET /members/{memberId}` คืน `{"id","name","email","passwordHash","role"}`

<details>
<summary>เฉลย</summary>

1. `Idempotency-Key` required + ตาราง 201 / ซ้ำได้ผลเดิม / 400 / 409 / 422 ตามตัวอย่าง 5.1 + key ผูก user + กำหนด TTL + atomic insert
2. **Breaking** — request ที่เคย valid (title 150 ตัวอักษร) จะถูกปฏิเสธ
3. **API3** (คืน `passwordHash`, `role` เกินจำเป็น) และ **API1** ถ้าไม่ตรวจว่า `memberId` เป็นของผู้เรียกหรือผู้เรียกมีสิทธิ์ดู

</details>

### 5.6 Checklist review spec (ใช้ได้ทั้งคนและ AI agent)

**A. โครงสร้าง**
- [ ] `openapi: 3.1.x`, `info.version`, `servers` ครบทุก environment ที่เปิดจริง
- [ ] ทุก operation มี `operationId` ไม่ซ้ำ + `summary`
- [ ] lint 0 error (Redocly และ/หรือ Spectral)

**B. Resource & HTTP**
- [ ] path เป็นคำนาม, method ตรงความหมาย, GET ไม่มี body
- [ ] POST ที่สร้าง resource → 201 + `Location`
- [ ] PUT = replace ทั้งก้อน, PATCH ระบุ media type (`merge-patch+json` / `json-patch+json`)
- [ ] pagination: `limit` มี min/max/default, cursor opaque

**C. Error**
- [ ] error ทุกตัวเป็น `application/problem+json` (RFC 9457)
- [ ] ระบุ 4xx ที่เกิดได้จริงครบ (400/401/403/404/409/412/415/422/428/429 ตามที่ใช้)
- [ ] 401 มี `WWW-Authenticate`
- [ ] ตัวอย่าง error ไม่มี stack trace หรือข้อมูลภายใน

**D. Security**
- [ ] `securitySchemes` ถูกต้อง, endpoint public มี `security: []` ชัดเจน
- [ ] ระบุ role/scope ที่ต้องใช้ในแต่ละ operation
- [ ] object-level authorization เขียนไว้ใน description (owner check) — API1
- [ ] write schema `additionalProperties: false`, ไม่รับ field ที่ server ต้องกำหนดเอง (`id`, `memberId`, `role`) — API3
- [ ] string มี `maxLength`, array มี `maxItems`, integer มี min/max — API4
- [ ] JWT: allowlist alg, ตรวจ `iss`/`aud`/`exp` — บทที่ 3
- [ ] ไม่มี token/secret ใน URL, ตัวอย่าง, หรือ log

**E. Reliability**
- [ ] POST ที่ทำซ้ำแล้วเสียหายมี `Idempotency-Key` (+ ระบุว่าอ้างอิง draft)
- [ ] resource ที่แก้พร้อมกันได้ใช้ `ETag`/`If-Match` + 412/428
- [ ] 429 + `Retry-After` ทุก operation

**F. Lifecycle**
- [ ] มีนโยบาย versioning และนิยาม breaking change
- [ ] operation เก่ามี `deprecated: true` + header `Deprecation`/`Sunset`
- [ ] enum ใน response ระบุว่า client ต้องรับค่าที่ไม่รู้จักได้

### 5.7 Risk Register — บทที่ 5

**ความถูกต้อง**

| ID | ความเสี่ยง / ความเข้าใจผิด | ผลถ้าผิด | ตรวจกับ | ผล |
|---|---|---|---|---|
| R5.1 | `Idempotency-Key` เป็นมาตรฐานแล้ว | คาดหวังว่า library/gateway รองรับทุกตัว | IETF datatracker: rev 09 ยังเป็น Internet-Draft (ตรวจ 2026-12-23); error code 400/422/409 ตรวจกับเนื้อหา draft | ⚠️ draft |
| R5.2 | key ไม่ผูก user / insert ไม่ atomic | response รั่วข้าม user / สร้างซ้ำเมื่อ request ชนกัน | วิเคราะห์ race: ต้อง unique constraint (user, key) | ✅ |
| R5.3 | ใช้ 409 แทน 412 เมื่อ ETag ไม่ตรง | client แยกกรณีไม่ได้ | RFC 9110 §13.1.1, §15.5.13 | ✅ |
| R5.4 | header `RateLimit-*` เป็นมาตรฐาน | hardcode รูปแบบที่เปลี่ยน | `draft-ietf-httpapi-ratelimit-headers` ยังเป็น draft | ⚠️ draft |
| R5.5 | ใส่ `Deprecation` เป็น HTTP-date | client parse ไม่ได้ | RFC 9745 (`@epoch`), RFC 8594 (HTTP-date); epoch คำนวณด้วย Node | ✅ |
| R5.6 | เพิ่ม enum = ไม่ breaking เสมอ | client พัง | ขึ้นกับ client → ต้องประกาศใน spec | ✅ ระบุแล้ว |
| R5.7 | ใช้ OWASP list ผิดฉบับ | review ไม่ครบ | OWASP API Security Top 10 ฉบับ 2023 | ⚠️ ตรวจ owasp.org ว่ามีฉบับใหม่กว่าหรือยัง |
| R5.8 | contract test ครอบคลุม authorization | ปล่อย BOLA | Schemathesis ทดสอบ schema/crash ไม่ได้รู้ความเป็นเจ้าของข้อมูล | ✅ |
| R5.9 | คำสั่ง Schemathesis ผิดเวอร์ชัน | รันไม่ได้ | `--help` ของ 4.36.5 แสดง `-u, --url` | ✅ |

**ความครบถ้วน**

- ครอบคลุม: idempotency, optimistic concurrency, rate limit, versioning/deprecation, OWASP API Top 10 (2023), contract test, checklist
- ไม่ครอบคลุม: observability (log/trace/metric), caching header ละเอียด, งาน async (202), การเซ็น webhook, multi-tenant, กฎหมายข้อมูลส่วนบุคคล (เช่น PDPA — ต้องพิจารณาข้อมูลใน log และ token แยกต่างหาก)

**No-sycophancy check**

- ผ่าน checklist ครบ **≠ ปลอดภัย 100%** ยังต้องมี threat modeling, code review ฝั่ง implementation และ penetration test
- ตัวเลขในตัวอย่าง (100 req/min, 24 ชั่วโมง, 15 นาที) เป็นค่าสมมติเพื่อการสอน ต้องกำหนดจากโหลดและความเสี่ยงจริงของระบบ

---

## ภาคผนวก ก — Spec ฉบับเต็ม (Library API)

ผลตรวจ (2026-12-23): Redocly CLI 2.98.0 → **valid, 0 error** (1 warning: `no-server-example.com` เพราะใช้โดเมนตัวอย่าง) · Spectral 6.17.1 `spectral:oas` → **0 error** (6 warning: operation ไม่มี `description`) · Prism 5.14.2 mock → ทดสอบ request ตามบทที่ 4–5

วิธีใช้: copy ทั้งบล็อกไปบันทึกเป็น `library.yaml` แล้วรันคำสั่งในตัวอย่าง 4.5

```yaml
openapi: 3.1.0
info:
  title: Library API
  version: 1.0.0
  summary: API ห้องสมุดสำหรับฝึกเขียน spec
  description: |
    ตัวอย่างประกอบ API-specs-playbook.md บทที่ 4–5
    - เวลาใช้ RFC 3339 (UTC) ทั้งหมด
    - error ทุกตัวใช้ RFC 9457 (application/problem+json)
  contact:
    name: API Team
    email: api-team@example.com
  license:
    name: MIT
    identifier: MIT
servers:
  - url: https://api.example.com/v1
    description: production
security:
  - bearerAuth: []
tags:
  - name: books
    description: หนังสือในคลัง
  - name: loans
    description: การยืมหนังสือ
paths:
  /books:
    get:
      tags: [books]
      operationId: listBooks
      summary: แสดงรายการหนังสือ (cursor pagination)
      security: []
      parameters:
        - $ref: '#/components/parameters/Limit'
        - $ref: '#/components/parameters/Cursor'
        - name: author
          in: query
          description: กรองตามชื่อผู้แต่ง (ตรงทั้งคำ)
          schema:
            type: string
            maxLength: 100
      responses:
        '200':
          description: หน้าหนึ่งของรายการหนังสือ
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/BookPage'
        '400':
          $ref: '#/components/responses/BadRequest'
        '429':
          $ref: '#/components/responses/TooManyRequests'
    post:
      tags: [books]
      operationId: createBook
      summary: เพิ่มหนังสือ (role librarian เท่านั้น)
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/BookCreate'
            examples:
              cleanCode:
                value:
                  isbn: '9780132350884'
                  title: Clean Code
                  author: Robert C. Martin
                  publishedYear: 2008
      responses:
        '201':
          description: สร้างแล้ว
          headers:
            Location:
              $ref: '#/components/headers/Location'
            ETag:
              $ref: '#/components/headers/ETag'
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
        '409':
          $ref: '#/components/responses/Conflict'
        '415':
          $ref: '#/components/responses/UnsupportedMediaType'
        '422':
          $ref: '#/components/responses/UnprocessableContent'
        '429':
          $ref: '#/components/responses/TooManyRequests'
  /books/{bookId}:
    parameters:
      - $ref: '#/components/parameters/BookId'
    get:
      tags: [books]
      operationId: getBook
      summary: ดูหนังสือ 1 เล่ม
      security: []
      responses:
        '200':
          description: พบหนังสือ
          headers:
            ETag:
              $ref: '#/components/headers/ETag'
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '404':
          $ref: '#/components/responses/NotFound'
        '429':
          $ref: '#/components/responses/TooManyRequests'
    patch:
      tags: [books]
      operationId: updateBook
      summary: แก้บางฟิลด์ (JSON Merge Patch + optimistic locking)
      parameters:
        - $ref: '#/components/parameters/IfMatch'
      requestBody:
        required: true
        content:
          application/merge-patch+json:
            schema:
              $ref: '#/components/schemas/BookPatch'
      responses:
        '200':
          description: แก้แล้ว
          headers:
            ETag:
              $ref: '#/components/headers/ETag'
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Book'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
        '404':
          $ref: '#/components/responses/NotFound'
        '412':
          $ref: '#/components/responses/PreconditionFailed'
        '415':
          $ref: '#/components/responses/UnsupportedMediaType'
        '422':
          $ref: '#/components/responses/UnprocessableContent'
        '428':
          $ref: '#/components/responses/PreconditionRequired'
    delete:
      tags: [books]
      operationId: deleteBook
      summary: ลบหนังสือ (ลบซ้ำได้ผลเหมือนเดิม)
      responses:
        '204':
          description: ลบแล้ว หรือไม่มีอยู่แล้ว
        '401':
          $ref: '#/components/responses/Unauthorized'
        '403':
          $ref: '#/components/responses/Forbidden'
  /loans:
    post:
      tags: [loans]
      operationId: createLoan
      summary: ยืมหนังสือ (ต้องส่ง Idempotency-Key)
      parameters:
        - $ref: '#/components/parameters/IdempotencyKey'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LoanCreate'
      responses:
        '201':
          description: ยืมสำเร็จ (ส่ง key เดิม + body เดิมซ้ำ จะได้ผลเดิม ไม่สร้างซ้ำ)
          headers:
            Location:
              $ref: '#/components/headers/Location'
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Loan'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '409':
          $ref: '#/components/responses/Conflict'
        '422':
          $ref: '#/components/responses/UnprocessableContent'
        '429':
          $ref: '#/components/responses/TooManyRequests'
  /loans/{loanId}:
    parameters:
      - name: loanId
        in: path
        required: true
        schema:
          type: string
          pattern: '^ln_[A-Za-z0-9]{12}$'
    get:
      tags: [loans]
      operationId: getLoan
      summary: ดูการยืม (เห็นได้เฉพาะของตัวเอง)
      description: >
        ถ้า loan ไม่ใช่ของผู้เรียก (sub ใน token) ให้ตอบ 404 เหมือนไม่มีอยู่
        เพื่อไม่ให้เดา id ของคนอื่นได้ (กัน BOLA / OWASP API1:2023)
      responses:
        '200':
          description: พบการยืม
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Loan'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '404':
          $ref: '#/components/responses/NotFound'
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: >
        Access token แบบ JWT (RS256) อายุ 15 นาที.
        Server ต้องตรวจ signature, alg (allowlist), iss, aud, exp ทุก request.
  parameters:
    BookId:
      name: bookId
      in: path
      required: true
      schema:
        type: string
        pattern: '^bk_[A-Za-z0-9]{12}$'
      example: bk_7Hq2LmX9pA3c
    Limit:
      name: limit
      in: query
      description: จำนวนต่อหน้า
      schema:
        type: integer
        minimum: 1
        maximum: 100
        default: 20
    Cursor:
      name: cursor
      in: query
      description: ค่า nextCursor จากหน้าก่อน (opaque ห้าม client แกะ)
      schema:
        type: string
        maxLength: 200
    IfMatch:
      name: If-Match
      in: header
      required: true
      description: ETag ล่าสุดที่ client ถืออยู่
      schema:
        type: string
      example: '"v7"'
    IdempotencyKey:
      name: Idempotency-Key
      in: header
      required: true
      description: ค่าสุ่มไม่ซ้ำต่อ 1 ความตั้งใจ (แนะนำ UUID v4) server เก็บอย่างน้อย 24 ชั่วโมง
      schema:
        type: string
        minLength: 16
        maxLength: 64
      example: 8e03978e-40d5-43e8-bc93-6894a57f9324
  headers:
    Location:
      description: URL ของ resource ที่เพิ่งสร้าง
      schema:
        type: string
        format: uri-reference
      example: /v1/books/bk_7Hq2LmX9pA3c
    ETag:
      description: เวอร์ชันของ representation (ใช้กับ If-Match)
      schema:
        type: string
      example: '"v7"'
    RetryAfter:
      description: วินาทีที่ต้องรอก่อนลองใหม่
      schema:
        type: integer
        minimum: 0
      example: 30
    WWWAuthenticate:
      description: บอกวิธี authenticate ตาม RFC 6750
      schema:
        type: string
      example: Bearer error="invalid_token", error_description="The access token expired"
  schemas:
    Book:
      type: object
      required: [id, isbn, title, author, available, createdAt]
      properties:
        id:
          type: string
          readOnly: true
          examples: [bk_7Hq2LmX9pA3c]
        isbn:
          type: string
          pattern: '^97[89][0-9]{10}$'
          examples: ['9780132350884']
        title:
          type: string
          minLength: 1
          maxLength: 300
          examples: [Clean Code]
        author:
          type: string
          minLength: 1
          maxLength: 200
          examples: [Robert C. Martin]
        publishedYear:
          type: [integer, 'null']
          minimum: 1450
          maximum: 2100
          examples: [2008]
        available:
          type: boolean
          readOnly: true
        createdAt:
          type: string
          format: date-time
          readOnly: true
          examples: ['2026-12-23T08:30:00Z']
    BookCreate:
      type: object
      additionalProperties: false
      required: [isbn, title, author]
      properties:
        isbn:
          $ref: '#/components/schemas/Book/properties/isbn'
        title:
          $ref: '#/components/schemas/Book/properties/title'
        author:
          $ref: '#/components/schemas/Book/properties/author'
        publishedYear:
          $ref: '#/components/schemas/Book/properties/publishedYear'
    BookPatch:
      type: object
      additionalProperties: false
      minProperties: 1
      properties:
        title:
          $ref: '#/components/schemas/Book/properties/title'
        author:
          $ref: '#/components/schemas/Book/properties/author'
        publishedYear:
          $ref: '#/components/schemas/Book/properties/publishedYear'
    BookPage:
      type: object
      required: [data, nextCursor]
      properties:
        data:
          type: array
          maxItems: 100
          items:
            $ref: '#/components/schemas/Book'
        nextCursor:
          type: [string, 'null']
          description: null = หน้าสุดท้าย
          examples: [eyJpZCI6ImJrXzdIcTJMbVg5cEEzYyJ9]
    LoanCreate:
      type: object
      additionalProperties: false
      required: [bookId]
      properties:
        bookId:
          type: string
          pattern: '^bk_[A-Za-z0-9]{12}$'
    Loan:
      type: object
      required: [id, bookId, memberId, status, dueAt]
      properties:
        id:
          type: string
          readOnly: true
          examples: [ln_Q8wE4rT6yU2i]
        bookId:
          type: string
          examples: [bk_7Hq2LmX9pA3c]
        memberId:
          type: string
          readOnly: true
          description: มาจาก sub ใน token เสมอ ห้ามรับจาก body
          examples: [user_123]
        status:
          type: string
          enum: [active, returned, overdue]
        dueAt:
          type: string
          format: date-time
          examples: ['2027-01-06T08:30:00Z']
    Problem:
      type: object
      description: RFC 9457 Problem Details
      properties:
        type:
          type: string
          format: uri-reference
          default: about:blank
        title:
          type: string
        status:
          type: integer
          minimum: 100
          maximum: 599
        detail:
          type: string
        instance:
          type: string
          format: uri-reference
        errors:
          type: array
          description: extension member สำหรับ validation error รายฟิลด์
          items:
            type: object
            required: [pointer, detail]
            properties:
              pointer:
                type: string
                description: JSON Pointer (RFC 6901) แบบ URI fragment เช่น "#/isbn"
              detail:
                type: string
  responses:
    BadRequest:
      description: request ผิดรูปแบบ (JSON พัง, query/header ผิด)
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    Unauthorized:
      description: ไม่มี token / token ไม่ valid / หมดอายุ
      headers:
        WWW-Authenticate:
          $ref: '#/components/headers/WWWAuthenticate'
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    Forbidden:
      description: รู้ว่าเป็นใคร แต่ไม่มีสิทธิ์
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    NotFound:
      description: ไม่พบ (หรือไม่มีสิทธิ์เห็น)
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    Conflict:
      description: ขัดกับสถานะปัจจุบัน (ISBN ซ้ำ, หนังสือถูกยืมอยู่, request เดิมยังประมวลผลไม่เสร็จ)
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    PreconditionFailed:
      description: If-Match ไม่ตรง ETag ปัจจุบัน (มีคนแก้ก่อน)
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    PreconditionRequired:
      description: ไม่ได้ส่ง If-Match
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    UnsupportedMediaType:
      description: Content-Type ไม่รองรับ
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
    UnprocessableContent:
      description: JSON ถูกรูปแบบ แต่ค่าผิดกฎ (validation) หรือ Idempotency-Key ซ้ำแต่ body ต่าง
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
          examples:
            invalidIsbn:
              value:
                type: https://api.example.com/problems/validation
                title: Validation failed
                status: 422
                errors:
                  - pointer: "#/isbn"
                    detail: must match ^97[89][0-9]{10}$
    TooManyRequests:
      description: เกิน rate limit
      headers:
        Retry-After:
          $ref: '#/components/headers/RetryAfter'
      content:
        application/problem+json:
          schema:
            $ref: '#/components/schemas/Problem'
```

---

## ภาคผนวก ข — Glossary ศัพท์

| ศัพท์ | ความหมายสั้น |
|---|---|
| API | สัญญาว่าโปรแกรมหนึ่งเรียกใช้อีกโปรแกรมได้อย่างไร |
| Endpoint | method + path หนึ่งชุด เช่น `GET /books` |
| Resource | "สิ่ง" ที่ API จัดการ เช่น book, loan |
| Representation | รูปแบบข้อมูลของ resource ที่ส่งไปมา เช่น JSON |
| Method / Verb | การกระทำของ HTTP: GET, POST, PUT, PATCH, DELETE |
| Status code | ตัวเลข 3 หลักบอกผลลัพธ์ เช่น 200, 404 |
| Header | ข้อมูลกำกับ request/response เช่น `Content-Type` |
| Body / Payload | เนื้อข้อมูลหลักของ request/response |
| Path parameter | ค่าที่อยู่ใน path เช่น `{bookId}` |
| Query parameter | ค่าหลัง `?` เช่น `?limit=20` |
| Safe | method ที่ไม่ขอให้เปลี่ยนสถานะ server |
| Idempotent | ทำซ้ำกี่ครั้งผลต่อ server เท่ากับทำครั้งเดียว |
| Stateless | ทุก request มีข้อมูลครบในตัว ไม่พึ่ง request ก่อนหน้า |
| REST | architectural style ของ Roy Fielding |
| JSON Schema | ภาษาบรรยายโครงสร้าง JSON ที่ OAS 3.1 ใช้ |
| OpenAPI (OAS) | มาตรฐานเขียน spec ของ HTTP API |
| Spec-first | เขียนและ review spec ก่อนเขียนโค้ด |
| Lint | ตรวจเอกสาร spec ตามกฎอัตโนมัติ |
| Mock server | server ปลอมที่ตอบตาม spec |
| Contract test | ทดสอบว่า server จริงตอบตรง spec |
| Authentication (AuthN) | ยืนยันว่าเป็นใคร |
| Authorization (AuthZ) | ตรวจว่ามีสิทธิ์ทำสิ่งนั้นไหม |
| Bearer token | token ที่ใครถือก็ใช้ได้ ส่งใน `Authorization: Bearer ...` |
| JWT | รูปแบบ token `header.payload.signature` (RFC 7519) |
| JWS / JWE | JWT แบบเซ็น / แบบเข้ารหัส |
| Claim | ข้อมูลหนึ่งรายการใน payload เช่น `sub`, `exp` |
| HMAC (HS256) | การเซ็นด้วย secret ร่วม |
| Asymmetric key (RS256/ES256) | เซ็นด้วย private key ตรวจด้วย public key |
| JWKS | ชุด public key ในรูปแบบ JSON ที่ server เผยแพร่ |
| `kid` | id ของ key ใน header ใช้เลือก key จาก JWKS |
| Access token | token อายุสั้นสำหรับเรียก API |
| Refresh token | token อายุยาวกว่าสำหรับขอ access token ใหม่ |
| Rotation | ออก refresh token ใหม่ทุกครั้งที่ใช้ ของเก่าใช้ไม่ได้ |
| Scope | ขอบเขตสิทธิ์ใน token เช่น `books:read` |
| OAuth 2.0 | framework การมอบสิทธิ์ให้แอปเข้าถึงข้อมูลแทน user |
| OIDC | ชั้น identity บน OAuth 2.0 (login) |
| PKCE | กลไกกันการขโมย authorization code |
| CORS | กฎของ browser ว่าเว็บ origin ไหนเรียก API ได้ — ไม่ใช่ security ฝั่ง server |
| ETag | ป้ายเวอร์ชันของ representation |
| If-Match | header "แก้ได้เฉพาะถ้ายังเป็นเวอร์ชันนี้" |
| Idempotency-Key | header ให้ server จำว่า request นี้เคยทำแล้ว (draft) |
| Rate limit | เพดานจำนวน request ต่อช่วงเวลา |
| Pagination / Cursor | การแบ่งหน้า / ตัวชี้ตำแหน่งหน้าถัดไป |
| Problem Details | รูปแบบ error มาตรฐาน RFC 9457 |
| BOLA | เข้าถึง object ของคนอื่นได้เพราะไม่ตรวจความเป็นเจ้าของ (API1:2023) |
| Mass assignment | client ส่ง field ที่ไม่ควรแก้ได้แล้ว server รับไปใช้ (API3:2023) |
| Breaking change | การเปลี่ยนที่ทำให้ client เดิมพัง |
| Deprecation / Sunset | ประกาศเลิกใช้ / วันที่จะปิดจริง |

---

## ภาคผนวก ค — แหล่งอ้างอิง

**HTTP & REST**
- RFC 9110 HTTP Semantics — https://www.rfc-editor.org/rfc/rfc9110
- RFC 3986 URI — https://www.rfc-editor.org/rfc/rfc3986
- RFC 5789 PATCH — https://www.rfc-editor.org/rfc/rfc5789
- RFC 6585 Additional Status Codes (428, 429) — https://www.rfc-editor.org/rfc/rfc6585
- RFC 7396 JSON Merge Patch — https://www.rfc-editor.org/rfc/rfc7396
- RFC 6902 JSON Patch — https://www.rfc-editor.org/rfc/rfc6902
- RFC 6901 JSON Pointer — https://www.rfc-editor.org/rfc/rfc6901
- RFC 8288 Web Linking — https://www.rfc-editor.org/rfc/rfc8288
- RFC 9457 Problem Details — https://www.rfc-editor.org/rfc/rfc9457
- RFC 9745 Deprecation header — https://www.rfc-editor.org/rfc/rfc9745
- RFC 8594 Sunset header — https://www.rfc-editor.org/rfc/rfc8594
- Roy Fielding, Architectural Styles and the Design of Network-based Software Architectures (2000) — https://ics.uci.edu/~fielding/pubs/dissertation/top.htm

**Auth & JWT**
- RFC 7519 JWT — https://www.rfc-editor.org/rfc/rfc7519
- RFC 7515 JWS · RFC 7516 JWE · RFC 7517 JWK · RFC 7518 JWA
- RFC 8725 JWT Best Current Practices — https://www.rfc-editor.org/rfc/rfc8725
- RFC 9068 JWT Profile for OAuth 2.0 Access Tokens — https://www.rfc-editor.org/rfc/rfc9068
- RFC 6749 OAuth 2.0 · RFC 6750 Bearer Token Usage — https://www.rfc-editor.org/rfc/rfc6750
- RFC 9700 OAuth 2.0 Security Best Current Practice — https://www.rfc-editor.org/rfc/rfc9700

**Spec & Security**
- OpenAPI Specification — https://spec.openapis.org/oas/
- OWASP API Security Top 10 (2023) — https://owasp.org/API-Security/editions/2023/en/0x11-t10/

**Internet-Drafts (ยังไม่ใช่มาตรฐาน — ตรวจสถานะก่อนใช้)**
- Idempotency-Key — https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- RateLimit headers — https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/

---

## ภาคผนวก ง — บันทึกการตรวจ (Verification log)

ตรวจเมื่อ 2026-12-23 บน Node.js 22.24.0

| สิ่งที่ตรวจ | เครื่องมือ | ผล |
|---|---|---|
| สร้างและ decode JWT ตัวอย่าง 3.2 | jose 6.3.1 | token และ payload ตรงกับที่แสดงในไฟล์ |
| validate 6 กรณี (ถูก, aud ผิด, หมดอายุ, แก้ payload, alg none, alg นอก allowlist) | jose 6.3.1 `jwtVerify` | ผลตรงตารางในตัวอย่าง 3.3 |
| `minimal.yaml` ก่อน/หลังแก้ | Redocly CLI 2.98.0 | ก่อน: 2 error 2 warning · หลัง: valid 1 warning |
| `library.yaml` (ภาคผนวก ก) | Redocly CLI 2.98.0, Spectral 6.17.1 | 0 error ทั้งสองตัว |
| `nullable: true` ใน 3.1 | Redocly / Spectral | Redocly: error · Spectral: ไม่ฟ้อง |
| mock behavior 8 request | Prism 5.14.2 | ผลตามตาราง 4.5 และหมายเหตุเรื่อง 422 |
| curl ตัวอย่าง 1.5 | httpbin.org | ผลตามที่อธิบาย |
| decode cursor ตัวอย่าง 2.4 | Node `Buffer` | `{"id":"bk_7Hq2LmX9pA3c"}` |
| epoch ของ `Deprecation` ตัวอย่าง 5.4 | Node `Date.UTC` | 1798761600 = 2027-01-01T00:00:00Z |
| RFC 9745 รูปแบบ header และกฎ Sunset | rfc-editor.org | `@epoch`, Sunset MUST NOT ก่อน Deprecation |
| RFC 9700 §2.1.2, §2.4, §4.14 | rfc-editor.org | ตรงตามที่อ้าง |
| RFC 9457 รูปแบบ `pointer` | rfc-editor.org | ตัวอย่างใน RFC ใช้ `"#/age"` |
| Idempotency-Key draft | datatracker.ietf.org | rev 09, หมดอายุ 2027-05-25, error 400/422/409 |
| เวอร์ชัน OAS ล่าสุด | spec.openapis.org | 3.1.2 และ 3.2.1 |
| flag ของ Schemathesis | schemathesis 4.36.5 `--help` | `-u, --url` |

สิ่งที่ **ไม่ได้** ตรวจด้วยการรันจริง: ข้อความใน RFC ส่วนที่ไม่ได้ระบุในตารางข้างบนอ้างจากเนื้อหา RFC โดยตรง (ไม่ได้มีการทดสอบอัตโนมัติ) — ถ้าจะใช้ตัดสินเรื่องสำคัญ ให้เปิด RFC ตาม section ที่อ้างอีกครั้ง
