# เอกสาร API ของ console

## `queue-api.openapi.yaml`

OpenAPI 3.1 ของ **สัญญาฝั่ง client** ที่ console เรียกในโหมด LIVE ถอดจากโค้ดใน
`console/app.js` ของที่เก็บนี้ ไม่ใช่จากโค้ด server เขียนตาม `../API-specs-playbook.md`

- เป็น "สิ่งที่ console คาดหวัง" ต้องเทียบกับโค้ด server ก่อนถือเป็นสัญญาจริง
- โหมด DEMO ไม่เรียก API — spec นี้ครอบคลุมเฉพาะโหมด LIVE
- ช่องว่างเทียบ checklist ข้อ 5.6 ของ playbook อยู่ท้ายไฟล์ spec (`x-review-gaps`)

### ตรวจและเปิด mock

```bash
# lint
npx @redocly/cli lint docs/queue-api.openapi.yaml
npx @stoplight/spectral-cli lint docs/queue-api.openapi.yaml

# mock server แล้วยิงทดสอบ
npx @stoplight/prism-cli mock docs/queue-api.openapi.yaml -p 4011
curl -i -H 'Authorization: Bearer x' http://127.0.0.1:4011/api/jobs
```

### ผลตรวจ (2026-12-23)

- Redocly CLI 2.98.0 → 0 error (1 warning: ใช้โดเมนตัวอย่างใน `servers`)
- Spectral 6.17.1 `spectral:oas` → 0 error (warning: operation ไม่มี description, contact)
- Prism 5.14.2 mock → 401 เมื่อไม่มี auth, 422 เมื่อขาด Idempotency-Key, ปฏิเสธ field เกิน
