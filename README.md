# coopl

เว็บกรอกเอกสารสหกิจศึกษา CPE-PT สร้าง PDF ในเบราว์เซอร์ ข้อมูลที่กรอกในแบบฟอร์มไม่ถูกส่งออกจากเครื่อง

เข้าสู่ระบบด้วย Google ได้ (ไม่บังคับ) เพื่อให้เว็บช่วยกรอกชื่อและรหัสนิสิต โปรไฟล์เก็บใน Supabase

สถานะ: กรอกได้ทุกแบบฟอร์ม (CPE-PT-01 และ 03–09) ส่วนบันทึกรายวันซึ่งเป็น CPE-PT-02 ยังลิงก์ไปแอปเดิม

## เริ่มใช้งาน

```bash
npm install
npm run dev
```

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run dev` | เปิดเว็บระหว่างพัฒนา |
| `npm test` | ตรวจกฎ, PDF และทิศทาง import |
| `npm run build` | ตรวจ type แล้วสร้างไฟล์ใน `dist/` |

## Deploy

`.github/workflows/site.yml` ทดสอบทุก PR และเผยแพร่ `main` ไป GitHub Pages ต้องตั้ง **Settings → Pages → Source** เป็น **GitHub Actions** หนึ่งครั้ง

ถ้ายังไม่ได้ตั้งค่า Supabase เว็บจะทำงานตามปกติโดยไม่มีปุ่มเข้าสู่ระบบ ขั้นตอนอยู่ที่ [docs/SETUP_LOGIN.md](docs/SETUP_LOGIN.md)

โครงสร้างและแนวทางการเขียนโค้ดอยู่ที่ [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
