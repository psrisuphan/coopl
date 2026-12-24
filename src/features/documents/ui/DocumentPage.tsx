import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { Button } from "@/shared/ui/Button";
import { PageBody } from "@/shared/ui/PageBody";
import { PageTitle } from "@/shared/ui/PageTitle";
import { useDocumentForm } from "../controllers/useDocumentForm";
import type { FormId } from "../domain/types";
import styles from "./DocumentPage.module.css";
import { DownloadPanel } from "./DownloadPanel";
import { FormSection } from "./FormSection";
import { InkPicker } from "./InkPicker";
import { PagePreview } from "./PagePreview";

interface DocumentPageProps {
  formId: FormId;
}

export function DocumentPage({ formId }: DocumentPageProps) {
  const editor = useDocumentForm(formId);
  const { document, form, layout } = editor;
  const title = `${document.code} · ${document.title}`;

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
          {form.sections.map((section) => (
            <FormSection
              key={section.title}
              section={section}
              values={editor.values}
              problems={layout.problems}
              onChange={editor.changeValue}
            />
          ))}
          <InkPicker value={editor.ink} onChange={editor.setInk} />
        </form>

        <aside className={styles.preview} aria-label="ตัวอย่างเอกสาร">
          {form.pages.map((size, index) => (
            <PagePreview
              key={index}
              pageNumber={index + 1}
              size={size}
              image={editor.pageImages[index]}
              texts={layout.texts.filter((text) => text.page === index)}
              ink={editor.ink}
            />
          ))}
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
