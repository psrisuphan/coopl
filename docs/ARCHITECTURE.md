# โครงสร้างโค้ด

สิ่งสำคัญที่สุดคือ **maintainability**: โค้ดเรียบง่าย คนอ่านออก แต่ละไฟล์มีหน้าที่เดียว

## Layer

```text
ui → controllers → services → repositories → domain → data
```

| Layer | หน้าที่ | ห้าม |
|---|---|---|
| `ui` | แสดงผลและรับ event | คำนวณกฎ หรือโหลดข้อมูลเอง |
| `controllers` | ถือ state ของหน้าและ handler | รู้รายละเอียดของไฟล์, ฐานข้อมูล หรือ PDF |
| `services` | เรียงขั้นตอนของงานหนึ่งงาน | ใช้ React |
| `repositories` | อ่าน/เขียนข้อมูล | มีกฎธุรกิจ |
| `domain` | กฎและ type เป็น pure function | import layer อื่น นอกจาก `data` |
| `data` | ข้อมูลที่ export มา ห้ามแก้ด้วยมือ | |

import ได้เฉพาะ layer ที่อยู่ต่ำกว่า และ `tests/architecture.test.ts` ตรวจให้อัตโนมัติ

| โฟลเดอร์ | เก็บอะไร |
|---|---|
| `src/app/` | router, layout และหน้าไม่พบ เป็นที่เดียวที่รู้จักทุก feature |
| `src/features/` | `documents`, `portal` ห้าม import ข้าม feature |
| `src/shared/` | ของที่ใช้ร่วมกัน (`config`, `styles`, `ui`, `lib`, `assets`) |

## กฎอยู่ที่เดียว

| เรื่อง | ประกาศที่ |
|---|---|
| ขนาดฟอนต์, การย่อ, การตัดบรรทัด | `domain/textFitting.ts` |
| ตำแหน่งข้อความบนหน้า | `domain/formLayout.ts` |
| สีปากกา | `domain/inks.ts` |
| ชื่อไฟล์ | `domain/fileName.ts` |
| รายชื่อเอกสารและไฟล์เปล่า | `data/documents.json` |
| ฟอร์มที่กรอกได้ | `FORM_IDS` ใน `domain/types.ts` |
| path ของทุกหน้า | `shared/config/routes.ts` |
| ลิงก์ไปแอปเดิม | `shared/config/legacyApp.ts` (ลบหลัง cutover) |
| พิกัดช่องของฟอร์ม | `data/forms/<id>/form.json` |
| สีและระยะของหน้าเว็บ | `shared/styles/tokens.css` |

ตัวอย่างบนจอและ PDF วาดจากผลของ `layoutForm()` ชุดเดียวกัน จึงไม่ต้องแก้ตำแหน่งสองที่

## เพิ่มฟอร์ม

1. เพิ่มฟอร์มใน `FORM_IDS` ของ `scripts/export_web_data.py` ใน repo `coopL-daily` แล้วรันสคริปต์
2. เพิ่มชื่อใน `FORM_IDS` (`domain/types.ts`) และไฟล์ของฟอร์มใน `repositories/formRepository.ts`
3. เพิ่ม golden test ของฟอร์มนั้น

## แนวทาง

- ใช้ค่าสีและระยะจาก token เสมอ
- ตั้งชื่อค่าคงที่ที่มีความหมาย แทนการใส่ตัวเลขลอย ๆ
- comment บอกเหตุผล ไม่ใช่เล่าซ้ำว่าโค้ดทำอะไร
- ยังไม่สร้าง abstraction จนกว่าจะมีคนใช้จริง
