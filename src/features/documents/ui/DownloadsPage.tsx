import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import heroArt from "../assets/hero-downloads.svg";
import { listBlankDocuments } from "../controllers/documentLists";
import styles from "./DownloadsPage.module.css";

export function DownloadsPage() {
  return (
    <>
      <PageHero
        title="เอกสารเปล่า"
        description="ดาวน์โหลดแบบฟอร์ม CPE-PT ไปพิมพ์หรือแก้ไขเอง"
        art={heroArt}
        tone="green"
      />
      <PageBody>
        <ul className={styles.list} data-tone="green">
          {listBlankDocuments().map(({ id, code, title, previewUrl, files }) => (
            <li key={id} className={styles.document}>
              <h2 className={styles.title}>
                <span className={styles.code}>{code}</span> {title}
              </h2>
              <div className={styles.files}>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.preview}
                  aria-label={`เปิดดู ${code} ในแท็บใหม่`}
                >
                  เปิดดู
                </a>
                {files.map(({ url, name, format }) => (
                  <a
                    key={url}
                    href={url}
                    download={name}
                    className={styles.file}
                    aria-label={`ดาวน์โหลด ${code} แบบ ${format}`}
                  >
                    {format}
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </PageBody>
    </>
  );
}
