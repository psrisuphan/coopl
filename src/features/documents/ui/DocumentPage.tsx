import { useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { Button } from "@/shared/ui/Button";
import { FieldGroup } from "@/shared/ui/FieldGroup";
import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { useDocumentForm } from "../controllers/useDocumentForm";
import { fieldPage } from "../domain/formLayout";
import type { Field, FormId, Student } from "../domain/types";
import styles from "./DocumentPage.module.css";
import { DocumentPreview, type PageTarget } from "./DocumentPreview";
import { DownloadPanel } from "./DownloadPanel";
import { FormSection } from "./FormSection";
import { InkPicker } from "./InkPicker";

const INK_LABEL = "สีตัวอักษรในเอกสาร";

interface DocumentPageProps {
  formId: FormId;
  /** Fills in the name and student id. */
  student?: Student;
}

export function DocumentPage({ formId, student }: DocumentPageProps) {
  const editor = useDocumentForm(formId, student);
  const [previewTarget, setPreviewTarget] = useState<PageTarget>({ page: 0 });
  const title = `${editor.document.code} · ${editor.document.title}`;

  function showPageOf(field: Field) {
    const page = fieldPage(field);
    if (page !== undefined) setPreviewTarget({ page });
  }

  return (
    <PageBody>
      <PageTitle>{title}</PageTitle>
      <Link to={ROUTES.documents}>ระบบทำเอกสาร</Link>
      <header className={styles.header}>
        <h1>{title}</h1>
        <Button variant="quiet" onClick={editor.clear}>
          ล้างข้อมูล
        </Button>
      </header>

      <div className={styles.columns}>
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          {editor.form.sections.map((section) => (
            <FormSection
              key={section.title}
              section={section}
              editor={editor}
              onFocusField={showPageOf}
            />
          ))}
          <FieldGroup title={INK_LABEL}>
            <InkPicker label={INK_LABEL} value={editor.ink} onChange={editor.setInk} />
          </FieldGroup>
        </form>

        <aside className={styles.preview} aria-label="ตัวอย่างเอกสาร">
          <DocumentPreview editor={editor} target={previewTarget} />
          <DownloadPanel
            fileName={editor.fileName}
            onFileNameChange={editor.setFileName}
            status={editor.downloadStatus}
            onDownload={editor.download}
          />
        </aside>
      </div>
    </PageBody>
  );
}
