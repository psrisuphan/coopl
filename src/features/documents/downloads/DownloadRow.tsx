import type { DownloadableDocument } from "@/models/documents/DownloadableDocument";
import { Icon } from "@/shared/components/Icon/Icon";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DownloadRow.module.css";

interface DownloadRowProps {
  document: DownloadableDocument;
  onToggle: () => void;
}

/** One document: click its name to view it, or download a blank file. */
export function DownloadRow({ document, onToggle }: DownloadRowProps) {
  const { code, title, files, previewUrl, isOpen } = document;
  const { t } = useLanguage();

  return (
    <li className={styles.row}>
      <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={onToggle}>
        <Icon name="expand_more" />
        <span>
          <small>{code}</small>
          {title}
        </span>
      </button>
      <div className={styles.files}>
        {files.map(({ url, name, format }) => (
          <a
            key={url}
            href={url}
            download={name}
            data-format={format}
            aria-label={t("docs.downloads.downloadAria", { code, format })}
          >
            <Icon name="download" />
            {format}
          </a>
        ))}
      </div>
      {isOpen && (
        <div className={styles.preview}>
          <iframe src={previewUrl} title={`${code} ${title}`} />
          <a href={previewUrl} target="_blank" rel="noreferrer">
            <Icon name="open_in_new" /> {t("docs.downloads.openNewTab")}
          </a>
        </div>
      )}
    </li>
  );
}
