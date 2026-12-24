import { INKS, type InkName } from "../domain/inks";
import type { FormLayout, Size } from "../domain/types";
import styles from "./PagePreview.module.css";

interface PagePreviewProps {
  /** Counted from 0, as in the layout. */
  pageIndex: number;
  size: Size;
  image: string | undefined;
  layout: FormLayout;
  ink: InkName;
}

/** The blank page with everything the user entered, drawn in PDF points. */
export function PagePreview(props: PagePreviewProps) {
  const { pageIndex, size, image, layout, ink: documentInk } = props;
  const pictures = layout.pictures.filter((picture) => picture.page === pageIndex);
  const texts = layout.texts.filter((text) => text.page === pageIndex);

  return (
    <svg
      className={styles.page}
      viewBox={`0 0 ${size.width} ${size.height}`}
      style={{ maxWidth: `calc(var(--page-height) * ${size.width / size.height})` }}
      role="img"
      aria-label={`ตัวอย่างหน้า ${pageIndex + 1}`}
    >
      <image href={image} width={size.width} height={size.height} />
      {pictures.map(({ url, x, y, width, height }) => (
        <image key={url} href={url} x={x} y={y} width={width} height={height} />
      ))}
      <g className={styles.text}>
        {texts.map(({ text, x, baseline, fontSize, ink }) => (
          <text
            key={`${x},${baseline}`}
            x={x}
            y={baseline}
            fontSize={fontSize}
            fill={INKS[ink ?? documentInk].color}
          >
            {text}
          </text>
        ))}
      </g>
    </svg>
  );
}
