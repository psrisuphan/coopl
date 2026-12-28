import { useProfileFormController } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { PolicyDialog } from "./PolicyDialog";
import styles from "./ProfileForm.module.css";

export function SetupForm({ account }: { account: SignedInAccount }) {
  const form = useProfileFormController(account, () => {});
  return <ProfileForm form={form} />;
}

interface ProfileFormProps {
  form: ReturnType<typeof useProfileFormController>;
  focusSection?: "company" | "schedule";
}

export function ProfileForm({ form, focusSection }: ProfileFormProps) {
  const { field, maxLengths } = form;

  return (
    <fieldset className={styles.form} disabled={form.isSaving} aria-busy={form.isSaving}>
      <section className={styles.period}>
        <h3>ช่วงฝึกงาน *</h3>
        <FieldRow>
          <TextField type="date" label="วันที่เริ่ม" {...field("internshipStart")} />
          <TextField
            type="date"
            label="วันที่สิ้นสุด"
            error={form.periodError}
            {...field("internshipEnd")}
          />
        </FieldRow>
      </section>

      {!form.isFirstTime && (
        <>
          <section className={styles.details}>
            <h3>ข้อมูลส่วนตัว (ไม่บังคับ)</h3>
            <FieldRow>
              <TextField
                label="คำนำหน้าชื่อ"
                placeholder="เช่น นาย นางสาว"
                maxLength={maxLengths.prefix}
                {...field("prefix")}
              />
              <TextField label="ชื่อ" maxLength={maxLengths.firstName} {...field("firstName")} />
            </FieldRow>
            <FieldRow>
              <TextField label="นามสกุล" maxLength={maxLengths.lastName} {...field("lastName")} />
              <TextField
                label="รหัสนิสิต"
                placeholder="เช่น 6512345678"
                maxLength={maxLengths.studentId}
                {...field("studentId")}
              />
            </FieldRow>
          </section>

          <section className={styles.details} data-initial-focus={focusSection === "schedule" || undefined}>
            <h3>วันทำงาน (ไม่บังคับ)</h3>
            <p className={styles.hint}>ใช้ตารางนี้ตลอดช่วงฝึกงาน ไม่นับวันหยุดราชการไทย</p>
            <div className={styles.weekdays} role="group" aria-label="วันทำงาน">
              {form.weekdays.map(({ name, label, checked, toggle }) => (
                <label key={name}>
                  <input type="checkbox" aria-label={name} checked={checked} onChange={toggle} />
                  {label}
                </label>
              ))}
            </div>
            {form.usingDefault && (
              <button type="button" className={styles.confirm} onClick={form.confirmDefault}>
                ยืนยันตารางจันทร์–ศุกร์
              </button>
            )}
            {form.scheduleChanged && !form.scheduleError && (
              <p className={styles.hint} role="status">กดบันทึกข้อมูลเพื่อยืนยันวันทำงาน</p>
            )}
            {form.scheduleError && <p role="alert" className={styles.error}>เลือกวันทำงานอย่างน้อย 1 วัน</p>}
          </section>

          <section className={styles.details} data-initial-focus={focusSection === "company" || undefined}>
            <h3>สถานประกอบการ (ไม่บังคับ)</h3>
            <p className={styles.hint}>ระบบจะช่วยกรอกข้อมูลเหล่านี้ในเอกสาร คุณแก้ไขแยกในแต่ละใบได้</p>
            <TextField label="ชื่อสถานประกอบการ (ไทย)" maxLength={200} {...field("companyTh")} />
            <TextField label="ชื่อสถานประกอบการ (อังกฤษ)" maxLength={200} {...field("companyEn")} />
            <TextField label="ที่อยู่สถานประกอบการ" maxLength={500} {...field("companyAddress")} />
            <FieldRow>
              <TextField label="รหัสไปรษณีย์" maxLength={10} {...field("companyPostcode")} />
              <TextField label="เวลาเข้า–ออกงานปกติ" placeholder="08:30-17:30" maxLength={30} {...field("workingHours")} />
            </FieldRow>
            <FieldRow>
              <TextField label="แผนกที่ฝึกงาน" maxLength={100} {...field("department")} />
              <TextField label="ตำแหน่งของนิสิต" maxLength={100} {...field("jobPosition")} />
            </FieldRow>
            <FieldRow>
              <TextField label="ชื่อพนักงานที่ปรึกษา" maxLength={150} {...field("supervisorName")} />
              <TextField label="ตำแหน่งพนักงานที่ปรึกษา" maxLength={100} {...field("supervisorPosition")} />
            </FieldRow>
          </section>
          <section className={styles.details}>
            <h3>ข้อมูลการศึกษา (ไม่บังคับ)</h3>
            <FieldRow>
              <TextField label="ปีการศึกษา (พ.ศ.)" placeholder="2569" maxLength={4} {...field("academicYear")} />
              <TextField label="ภาคการศึกษา" maxLength={20} {...field("semester")} />
            </FieldRow>
            <TextField label="ชื่ออาจารย์ที่ปรึกษาสหกิจศึกษา" maxLength={150} {...field("advisorName")} />
          </section>
        </>
      )}

      <div className={styles.policy}>
        {form.isFirstTime && (
          <label>
            <input
              type="checkbox"
              checked={form.hasAgreed}
              onChange={(event) => form.setHasAgreed(event.target.checked)}
            />
            ฉันยอมรับ
          </label>
        )}
        <button type="button" onClick={form.openPolicy}>
          นโยบายการเก็บข้อมูลและข้อกำหนดการใช้งาน
        </button>
      </div>

      <div className={form.isFirstTime ? styles.details : styles.actions}>
        {form.hasFailed && <Notice tone="error">บันทึกข้อมูลไม่สำเร็จ กรุณาลองอีกครั้ง</Notice>}
        <Button icon="check" disabled={!form.canSave} onClick={form.save}>
          {form.submitLabel}
        </Button>
      </div>

      {form.isReadingPolicy && (
        <PolicyDialog
          onClose={form.closePolicy}
          onAccept={form.hasAgreed ? undefined : form.acceptPolicy}
        />
      )}
    </fieldset>
  );
}
