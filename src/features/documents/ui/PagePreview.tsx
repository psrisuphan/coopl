import { INKS, type InkName } from "../domain/inks";
import type { PageSize, PlacedText } from "../domain/types";
import styles from "./PagePreview.module.css";

interface PagePreviewProps {
  pageNumber: number;
  size: PageSize;
  image: string | undefined;
  texts: PlacedText[];
  ink: InkName;
}

/** The blank page with the typed text on top, drawn in PDF points. */
export function PagePreview({ pageNumber, size, image, texts, ink }: PagePreviewProps) {
  return (
    <svg
      className={styles.page}
      viewBox={`0 0 ${size.width} ${size.height}`}
      role="img"
      aria-label={`ตัวอย่างหน้า ${pageNumber}`}
    >
      <image href={image} width={size.width} height={size.height} />
      <g className={styles.text} fill={INKS[ink].color}>
        {texts.map(({ text, x, baseline, fontSize }) => (
          <text key={`${x},${baseline}`} x={x} y={baseline} fontSize={fontSize}>
            {text}
          </text>
        ))}
      </g>
    </svg>
  );
}
