import type { PreviewPage } from "@/models/documents/PreviewPage";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./PagePreview.module.css";

/** The blank page with everything the user entered, drawn in PDF points. */
export function PagePreview({ page }: { page: PreviewPage }) {
  const { t } = useLanguage();
  const { number, size, image, pictures, texts } = page;

  return (
    <svg
      className={styles.page}
      viewBox={`0 0 ${size.width} ${size.height}`}
      style={{ maxWidth: `calc(var(--page-height) * ${size.width / size.height})` }}
      role="img"
      aria-label={t("docs.form.pageAria", { page: number })}
    >
      <image href={image} width={size.width} height={size.height} />
      {pictures.map(({ url, x, y, width, height }) => (
        <image key={url} href={url} x={x} y={y} width={width} height={height} />
      ))}
      <g className={styles.text}>
        {texts.map(({ text, x, baseline, fontSize, color }) => (
          <text key={`${x},${baseline}`} x={x} y={baseline} fontSize={fontSize} fill={color}>
            {text}
          </text>
        ))}
      </g>
    </svg>
  );
}
