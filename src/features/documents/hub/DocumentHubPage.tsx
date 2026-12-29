import { Link } from "react-router";
import { useDocumentHubController } from "@/controllers/documents/useDocumentHubController";
import { SelectField } from "@/shared/components/Field/SelectField";
import { TextField } from "@/shared/components/Field/TextField";
import { Icon } from "@/shared/components/Icon/Icon";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import heroArt from "../assets/hero-documents.svg";
import { documentArt } from "../shared/documentArt";
import styles from "./DocumentHubPage.module.css";

export function DocumentHubPage({ ownerId }: { ownerId?: string }) {
  const { groups, options, submitted, count, syncFailed, refreshAccount, saving } = useDocumentHubController(ownerId);

  return (
    <>
      <PageHero title="แบบฟอร์ม" tone="green" art={heroArt} />
      <PageBody>
        <div className={styles.summary}>
          <strong aria-live="polite">ส่งแล้ว {submitted} / {count}</strong>
          <progress aria-label="ส่งแล้ว" value={submitted} max={count} />
          {syncFailed ? (
            <button className={styles.retry} onClick={refreshAccount}>ซิงก์ไม่ได้ · ลองอีกครั้ง</button>
          ) : (
            <small role="status">{saving ? "กำลังบันทึก…" : ownerId ? "ซิงก์กับบัญชี" : "ติดตามเฉพาะเครื่องนี้"}</small>
          )}
        </div>
        {groups.map(({ stage, rows }) => (
          <section key={stage} className={styles.group}>
            <h2>{stage}</h2>
            {rows.map(row => (
              <article key={row.id} className={styles.row} aria-label={row.code} data-status={row.status}>
                <Link to={row.to}>
                  <img src={documentArt(row.id)} alt="" />
                  <div>
                    <small>{row.code}</small>
                    <h3>{row.title}</h3>
                    {row.id === "pt02" && <small>สร้างจากบันทึก</small>}
                  </div>
                  <Icon name="arrow_forward" />
                </Link>
                <div className={styles.controls}>
                  <SelectField label="สถานะ" value={row.status} options={options} onChange={row.changeStatus} />
                  <TextField type="date" label="กำหนดส่ง" value={row.deadline} onChange={row.changeDeadline} />
                  {row.hint && <strong data-overdue={row.overdue}>{row.hint}</strong>}
                  {row.failed && <span role="alert">
                    บันทึกไม่ได้ <button className={styles.retry} onClick={row.retry}>ลองอีกครั้ง</button>
                  </span>}
                </div>
              </article>
            ))}
          </section>
        ))}
      </PageBody>
    </>
  );
}
