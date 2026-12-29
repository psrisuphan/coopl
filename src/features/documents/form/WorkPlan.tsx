import { useLanguage } from "@/shared/i18n/languageContext";
import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import type { Field } from "@/models/documents/Field";
import { TextField } from "@/shared/components/Field/TextField";
import { Icon } from "@/shared/components/Icon/Icon";
import { FormField } from "./FormField";
import styles from "./WorkPlan.module.css";

type RowControls = NonNullable<DocumentEditor["sections"][number]["controls"]>;

function Actions({ row, size, named }: { row: RowControls; size: number; named: boolean }) {
  const { t } = useLanguage();
  return (
    <div className={styles.actions}>
      {size > 1 && (
        <>
          <button type="button" data-move="up" disabled={!row.index} onClick={() => row.step(-1)}>
            {t("docs.form.plan.moveUp")}
          </button>
          <button type="button" data-move="down" disabled={row.index === size - 1} onClick={() => row.step(1)}>
            {t("docs.form.plan.moveDown")}
          </button>
        </>
      )}
      {row.canInsert && (
        <button type="button" onClick={row.insert}>
          <Icon name="add_row" /> {t("docs.form.plan.insertAbove")}
        </button>
      )}
      {row.separator && named && (
        <button type="button" onClick={row.convert}>
          <Icon name="format_list_numbered" /> {t("docs.form.plan.convert")}
        </button>
      )}
      <button type="button" className={styles.remove} onClick={row.remove}>
        <Icon name="delete" /> {row.separator ? t("docs.form.plan.removeSeparator") : t("docs.form.plan.removeTask")}
      </button>
    </div>
  );
}

interface WorkPlanProps {
  editor: DocumentEditor;
  onFocusField: (field: Field) => void;
}

export function WorkPlan({ editor, onFocusField }: WorkPlanProps) {
  const { t } = useLanguage();
  const plan = editor.workPlan;
  const full = plan.size === plan.limit;
  return (
    <section className={styles.plan} aria-label={t("docs.form.plan.aria")}>
      <header className={styles.header}>
        <h2>{t("docs.form.plan.title")}</h2>
        <span>{t("docs.form.plan.rows", { size: plan.size, limit: plan.limit })}</span>
      </header>
      <div ref={plan.listRef}>
        {editor.sections.map(({ title, rows, controls: row }) => {
          if (!row) return null;
          const text = editor.valueOf(row.topic.key);
          return (
            <section
              key={row.index}
              className={styles.slot}
              data-plan-row={row.index}
              data-dragging={row.dragging || undefined}
              data-drop={row.drop}
              aria-label={title}
              onFocus={() => onFocusField(row.topic)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && row.open) row.toggle();
              }}
            >
              <div className={styles.card} data-separator={row.separator || undefined}>
                <div className={styles.heading}>
                  {plan.size > 1 && (
                    <span className={styles.grip} title={t("docs.form.plan.grip")} onPointerDown={row.start}>
                      <span aria-hidden="true" />
                    </span>
                  )}
                  <h3>{title}</h3>
                  <button type="button" aria-expanded={row.open} onClick={row.toggle}>
                    {t("docs.form.plan.manage")} <Icon name="expand_more" />
                  </button>
                </div>
                {row.open && <Actions row={row} named={!!text} size={plan.size} />}
                <div className={styles.topic}>
                  <TextField
                    label={row.separator ? row.topic.label : title}
                    placeholder={row.separator ? t("docs.form.plan.separatorPlaceholder") : t("docs.form.plan.topicPlaceholder")}
                    value={text}
                    maxLength={row.topic.maxChars}
                    error={editor.errorOf(row.topic.key)}
                    onChange={(value) => editor.changeValue(row.topic.key, value)}
                  />
                </div>
                {!row.separator && (
                  <div className={styles.weeks}>
                    {rows.flat().filter((field) => field !== row.topic).map((field) => (
                      <FormField key={field.key} field={field} editor={editor} />
                    ))}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {full ? <p className={styles.limit}>{t("docs.form.plan.full", { limit: plan.limit })}</p> : (
        <div className={styles.add}>
          <button type="button" onClick={plan.addTask}>{t("docs.form.plan.addTask")}</button>
          <button type="button" onClick={plan.addSeparator}><Icon name="add_row" /> {t("docs.form.plan.addSeparator")}</button>
        </div>
      )}
    </section>
  );
}
