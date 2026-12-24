import { Button } from "@/shared/ui/Button";
import { FieldGroup } from "@/shared/ui/FieldGroup";
import { FieldRow } from "@/shared/ui/FieldRow";
import { TextField } from "@/shared/ui/TextField";
import { useProfileForm } from "../controllers/useProfileForm";
import { MAX_LENGTHS, type Profile, type ProfileDetails } from "../domain/profile";
import { PrivacyNotice } from "./PrivacyNotice";
import styles from "./ProfileForm.module.css";

interface ProfileFormProps {
  profile: Profile;
  saveProfile: (details: ProfileDetails) => Promise<void>;
}

export function ProfileForm({ profile, saveProfile }: ProfileFormProps) {
  const form = useProfileForm(profile, saveProfile);

  function fieldProps(key: keyof ProfileDetails) {
    return {
      value: form.details[key],
      onChange: (value: string) => form.change(key, value),
    };
  }

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        form.save();
      }}
    >
      <FieldGroup title="ช่วงฝึกงาน">
        <FieldRow>
          <TextField type="date" label="วันที่เริ่ม" {...fieldProps("internshipStart")} />
          <TextField
            type="date"
            label="วันที่สิ้นสุด"
            error={
              form.problem === "end-before-start"
                ? "วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่มฝึกงาน"
                : undefined
            }
            {...fieldProps("internshipEnd")}
          />
        </FieldRow>
      </FieldGroup>

      <FieldGroup title="ข้อมูลส่วนตัว (ไม่บังคับ)">
        <FieldRow>
          <TextField label="คำนำหน้าชื่อ" maxLength={MAX_LENGTHS.prefix} {...fieldProps("prefix")} />
          <TextField label="ชื่อ" maxLength={MAX_LENGTHS.firstName} {...fieldProps("firstName")} />
        </FieldRow>
        <FieldRow>
          <TextField label="นามสกุล" maxLength={MAX_LENGTHS.lastName} {...fieldProps("lastName")} />
          <TextField label="รหัสนิสิต" maxLength={MAX_LENGTHS.studentId} {...fieldProps("studentId")} />
        </FieldRow>
      </FieldGroup>

      <PrivacyNotice />
      {form.isFirstTime && (
        <label className={styles.agreement}>
          <input
            type="checkbox"
            checked={form.hasAgreed}
            onChange={(event) => form.setHasAgreed(event.target.checked)}
          />
          ฉันยอมรับนโยบายการเก็บข้อมูลและข้อกำหนดการใช้งาน
        </label>
      )}

      <Button type="submit" disabled={!form.canSave}>
        {form.status === "saving" ? "กำลังบันทึก…" : "บันทึกข้อมูล"}
      </Button>
      <p role="status">{form.status === "saved" && "บันทึกข้อมูลแล้ว"}</p>
      {form.status === "failed" && (
        <p role="alert" className={styles.error}>
          บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง
        </p>
      )}
    </form>
  );
}
