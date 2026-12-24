# coopl

เว็บกรอกเอกสารสหกิจศึกษา CPE-PT ทำงานในเบราว์เซอร์ทั้งหมด ไม่มี server และไม่ส่งข้อมูลที่กรอกออกจากเครื่อง

สถานะ: กรอกได้เฉพาะ CPE-PT-01 เอกสารอื่นและบันทึกรายวันยังลิงก์ไปแอปเดิม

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

โครงสร้างและแนวทางการเขียนโค้ดอยู่ที่ [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
