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
| `src/features/` | `documents`, `dailyLog`, `account`, `portal` ห้าม import ข้าม feature ถ้าต้องใช้ข้อมูลร่วมกันให้ `src/app/` ส่งต่อ เช่น `DocumentRoute` ส่งชื่อนิสิตจากโปรไฟล์ไปให้ฟอร์ม |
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
| กฎของโปรไฟล์ | `account/domain/profile.ts` |
| คอลัมน์ในฐานข้อมูล | `account/repositories/profileRepository.ts` |
| ใครเห็นหรือแก้ข้อมูลอะไรได้ | `migrations/005_supabase_auth.sql` ใน repo `coopL-daily` ไม่ใช่โค้ดในเว็บ |
| วันที่และเดือน (ข้อความ `YYYY-MM-DD` ไม่ใช้ `Date`) | `shared/lib/days.ts`, `shared/lib/thaiDate.ts` |
| วันทำงาน, วันหยุด, จำนวนวันที่บันทึก | `dailyLog/domain/workdays.ts` |
| ความคืบหน้าการฝึกงาน | `dailyLog/domain/internship.ts` |
| พิกัดช่องของฟอร์ม | `data/forms/<id>/form.json` |
| สีและระยะของหน้าเว็บ | `shared/styles/tokens.css` |

ตัวอย่างบนจอและ PDF วาดจากผลของ `layoutForm()` ชุดเดียวกัน จึงไม่ต้องแก้ตำแหน่งสองที่

## ฟอร์มเป็นข้อมูล ไม่ใช่โค้ด

ไม่มีโค้ดแยกรายฟอร์ม ความต่างของแต่ละฟอร์มอยู่ใน `form.json` และกฎแต่ละแบบมีโค้ดชุดเดียว

| ใน `form.json` | ผล | กฎอยู่ที่ |
|---|---|---|
| `centred` | จัดกลางช่อง | `domain/placement.ts` |
| `repeatSlot` | พิมพ์ซ้ำในวงเล็บใต้ลายเซ็น | `domain/formLayout.ts` |
| `options[].markSlot` | กา X หน้าตัวเลือก | `domain/formLayout.ts` |
| `imageArea`, `inkKey` | วางรูปในกรอบ, สีเฉพาะช่อง | `domain/formLayout.ts` |
| `workPlan` | กา X ตามช่วงสัปดาห์ (PT-05) | `domain/workPlan.ts` |
| `scoreTotals` | รวมคะแนนของเจ้าหน้าที่ (PT-07, PT-08) | `domain/scoreTotals.ts` |

## เพิ่มฟอร์ม

1. เพิ่มฟอร์มใน `FORM_IDS` และ `form_rules()` ของ `scripts/export_web_data.py` ใน repo `coopL-daily` แล้วรันสคริปต์
2. เพิ่มชื่อใน `FORM_IDS` ของ `domain/types.ts` หน้าเว็บ, ลิงก์ และ golden test จะรวมฟอร์มนั้นให้เอง

## วันหยุดราชการ

`dailyLog/data/holidays.json` มาจากสคริปต์ export (Python `holidays`) มีถึงปี 2031 test จะล้มเมื่อไม่มีข้อมูลของปีถัดไป ให้เพิ่มปีใน `HOLIDAY_YEARS` แล้วรันสคริปต์ใหม่ ควรรันซ้ำเมื่อรัฐบาลประกาศวันหยุดเพิ่มด้วย

## แนวทาง

- ใช้ค่าสีและระยะจาก token เสมอ
- ตั้งชื่อค่าคงที่ที่มีความหมาย แทนการใส่ตัวเลขลอย ๆ
- comment บอกเหตุผล ไม่ใช่เล่าซ้ำว่าโค้ดทำอะไร
- ยังไม่สร้าง abstraction จนกว่าจะมีคนใช้จริง
