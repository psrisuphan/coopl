import { useProfileFormController } from "@/controllers/account/useProfileFormController";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { PolicyDialog } from "./PolicyDialog";
import styles from "./ProfileForm.module.css";

interface ProfileFormProps {
  account: SignedInAccount;
  onSaved?: () => void;
}

export function ProfileForm({ account, onSaved = () => {} }: ProfileFormProps) {
  const form = useProfileFormController(account, onSaved);
  const { field, maxLengths } = form;

  return (
    <div className={styles.form}>
      <section className={styles.period}>
        <h3>ช่วงระยะฝึกงาน *</h3>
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

      <section className={styles.details}>
        <h3>ข้อมูลส่วนตัว (ไม่บังคับ)</h3>
        <FieldRow>
          <TextField
            label="คำนำหน้าชื่อ"
            placeholder="เช่น นาย / นางสาว"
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

      {form.hasFailed && <Notice tone="error">บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง</Notice>}
      <Button icon="check" disabled={!form.canSave} onClick={form.save}>
        {form.submitLabel}
      </Button>

      {form.isReadingPolicy && (
        <PolicyDialog
          onClose={form.closePolicy}
          onAccept={form.hasAgreed ? undefined : form.acceptPolicy}
        />
      )}
    </div>
  );
}
