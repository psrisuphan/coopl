import { useDocumentFormController } from "@/controllers/documents/useDocumentFormController";
import { usePreviewController } from "@/controllers/documents/usePreviewController";
import type { FormId } from "@/models/documents/FormId";
import type { Student } from "@/models/documents/Student";
import { BackLink } from "@/shared/components/BackLink/BackLink";
import { Button } from "@/shared/components/Button/Button";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageTitle } from "@/shared/components/PageTitle/PageTitle";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DocumentFormPage.module.css";
import { DraftBar } from "./DraftBar";
import { DocumentPreview } from "./DocumentPreview";
import { DownloadPanel } from "./DownloadPanel";
import { FormSection } from "./FormSection";
import { WorkPlan } from "./WorkPlan";
import { InkPicker } from "./InkPicker";

interface DocumentFormPageProps {
  formId: FormId;
  ownerId?: string;
  student?: Student;
}

export function DocumentFormPage({ formId, student, ownerId }: DocumentFormPageProps) {
  const editor = useDocumentFormController(formId, student, ownerId);
  const { pagesRef, showPageOf } = usePreviewController();
  const { t } = useLanguage();

  return (
    <PageBody>
      <PageTitle>{editor.title}</PageTitle>
      <header className={styles.header}>
        <BackLink to={ROUTES.documents}>{t("docs.form.back")}</BackLink>
        {editor.draft.canDelete && (
          <Button variant="quiet" icon="ink_eraser" onClick={() => void editor.clear()}>
            {t("docs.form.clear")}
          </Button>
        )}
        <h1>{editor.title}</h1>
      </header>
      <DraftBar {...editor.draft} onDelete={() => void editor.clear(false)} />
      <div className={styles.columns}>
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          {editor.sections.map(({ title, rows, controls, contact }) => {
            if (controls) {
              return controls.index === 0
                ? <WorkPlan key="plan" editor={editor} onFocusField={showPageOf} />
                : null;
            }
            return (
              <FormSection
                key={title}
                title={title}
                rows={rows}
                editor={editor}
                onFocusField={showPageOf}
                contact={contact}
              />
            );
          })}
          <section className={styles.ink}>
            <h2>{t("docs.form.ink")}</h2>
            <InkPicker label={t("docs.form.ink")} value={editor.ink} onChange={editor.setInk} />
          </section>
        </form>
        <aside className={styles.preview} aria-label={t("docs.form.previewAria")}>
          <DocumentPreview pages={editor.previewPages} pagesRef={pagesRef} />
          <DownloadPanel editor={editor} />
        </aside>
      </div>
    </PageBody>
  );
}
