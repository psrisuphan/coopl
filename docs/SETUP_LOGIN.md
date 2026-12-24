# ตั้งค่าการเข้าสู่ระบบ

ทำกับ **project ทดสอบให้ผ่านก่อน** แล้วค่อยทำซ้ำกับ project จริง ขั้นตอนเหมือนกัน ต่างแค่ที่ใส่ค่าในข้อ 4

Supabase แบบฟรีมี project ที่ใช้งานอยู่ได้ 2 อัน ต้องมีที่ว่าง 1 อันสำหรับ project ทดสอบ

ค่าที่ห้ามใส่ในเว็บหรือส่งให้ใคร: Google client secret, รหัสผ่านฐานข้อมูล และ Supabase secret key

## 1. ฐานข้อมูล

ใน Supabase → **SQL Editor** รันไฟล์จาก `migrations/` ของ repo `coopL-daily`

- project ทดสอบ (ใหม่): รัน 001 ถึง 005 ตามลำดับ
- project จริง: backup ก่อน แล้วรันเฉพาะ `005_supabase_auth.sql` แอป Streamlit ยังใช้งานได้ตามเดิม

## 2. Google Cloud

Console → **APIs & Services → Credentials** → เปิด OAuth client เดิม → เพิ่มใน **Authorized redirect URIs**:

```text
https://<project-ref>.supabase.co/auth/v1/callback
```

ใช้ Google Cloud project เดิม และอย่าลบ URI ของ Streamlit จนกว่าจะเลิกใช้แอปเดิม

## 3. Supabase Auth

1. **Authentication → Sign In / Providers → Google**: เปิดใช้ แล้วใส่ client ID และ client secret
2. ปิด provider **Email** เพราะเว็บนี้รับเฉพาะ Google
3. **Authentication → URL Configuration**
   - Site URL: `https://psrisuphan.github.io/coopl/`
   - Redirect URLs: `https://psrisuphan.github.io/coopl/` และ `http://localhost:5173/`

## 4. บอกเว็บว่าใช้ project ไหน

คัดลอก **Project URL** และ **Publishable key** (ขึ้นต้น `sb_publishable_`) จากหน้า API Keys ทั้งสองค่าเปิดเผยได้

- **ทดสอบในเครื่อง:** คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ค่าของ project ทดสอบ จากนั้นเปิด dev server ใหม่
- **เว็บจริง:** GitHub → **Settings → Secrets and variables → Actions → Variables** เพิ่ม `SUPABASE_URL` และ `SUPABASE_PUBLISHABLE_KEY` ของ project จริง แล้วรัน workflow **Site** อีกครั้ง

## 5. ตรวจว่าผูกบัญชีเดิมได้

ใน project ทดสอบ ให้เข้าสู่ระบบหนึ่งครั้ง แล้วรันใน SQL Editor:

```sql
select provider_id = identity_data ->> 'sub' as same_id
from auth.identities
where provider = 'google';
```

ต้องได้ `true` เพราะแอปเดิมจำผู้ใช้ด้วยค่า `sub` ของ Google **ถ้าไม่ใช่ `true` ห้ามเปิดใช้กับ project จริง** เพราะระบบจะหาแถวเดิมไม่เจอและสร้างแถวใหม่ไม่ได้ (อีเมลซ้ำ) ผู้ใช้เดิมจึงเข้าสู่ระบบไม่ได้

## ถ้าขึ้น "เข้าสู่ระบบไม่สำเร็จ"

เปิด console ของเบราว์เซอร์ บรรทัด `Sign-in failed` บอกสาเหตุ ที่พบบ่อยคือ client secret ผิด หรือ redirect URI ในข้อ 2 ไม่ตรง

## ความปลอดภัยของ session

ทุกเว็บใต้ `psrisuphan.github.io` อ่าน session ของกันและกันได้ ก่อนเปิด GitHub Pages ให้ repo อื่น ต้องแน่ใจว่าโค้ดในนั้นเชื่อถือได้

## ลองให้ครบก่อนใช้กับ project จริง

- เข้าสู่ระบบ, ตั้งค่าโปรไฟล์, ออกจากระบบ แล้วเข้าใหม่ ข้อมูลยังอยู่
- เปิด PT-03 แล้วชื่อกับรหัสนิสิตถูกกรอกให้
- กดยกเลิกที่หน้า Google แล้วกลับมาหน้าหลักได้
- เข้าด้วยบัญชี Google ที่สอง ต้องไม่เห็นข้อมูลของบัญชีแรก
