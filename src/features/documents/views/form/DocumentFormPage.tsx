import { useDocumentFormController } from "@/controllers/documents/useDocumentFormController";
import { usePreviewController } from "@/controllers/documents/usePreviewController";
import type { FormId } from "@/models/documents/FormId";
import type { Student } from "@/models/documents/Student";
import { BackLink } from "@/shared/components/BackLink/BackLink";
import { Button } from "@/shared/components/Button/Button";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { ROUTES } from "@/shared/config/routes";
import styles from "./DocumentFormPage.module.css";
import { DocumentPreview } from "./DocumentPreview";
import { DownloadPanel } from "./DownloadPanel";
import { FormSection } from "./FormSection";
import { InkPicker } from "./InkPicker";

const INK_LABEL = "สีตัวอักษรในเอกสาร";

interface DocumentFormPageProps {
  formId: FormId;
  /** Fills in the name and student id. */
  student?: Student;
}

export function DocumentFormPage({ formId, student }: DocumentFormPageProps) {
  const editor = useDocumentFormController(formId, student);
  const { pagesRef, showPageOf } = usePreviewController();

  return (
    <PageBody>
      <PageTitle>{editor.title}</PageTitle>
      <header className={styles.header}>
        <BackLink to={ROUTES.documents}>หน้าหลัก</BackLink>
        <Button variant="quiet" icon="ink_eraser" onClick={editor.clear}>
          ล้างข้อมูล
        </Button>
        <h1>{editor.title}</h1>
      </header>
      <div className={styles.columns}>
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          {editor.sections.map(({ title, rows }) => (
            <FormSection
              key={title}
              title={title}
              rows={rows}
              editor={editor}
              onFocusField={showPageOf}
            />
          ))}
          <section className={styles.ink}>
            <h2>{INK_LABEL}</h2>
            <InkPicker label={INK_LABEL} value={editor.ink} onChange={editor.setInk} />
          </section>
        </form>
        <aside className={styles.preview} aria-label="ตัวอย่างเอกสาร">
          <DocumentPreview pages={editor.previewPages} pagesRef={pagesRef} />
          <DownloadPanel editor={editor} />
        </aside>
      </div>
    </PageBody>
  );
}
