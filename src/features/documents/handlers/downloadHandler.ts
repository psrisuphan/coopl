import { downloadFile } from "@/shared/lib/downloadFile";
import { pdfService } from "../container";
import type { DownloadStatus } from "../models/DownloadStatus";
import type { FormId } from "../models/FormId";
import type { FormLayout } from "../models/FormLayout";
import type { InkName } from "../models/InkName";
import { toPdfFileName } from "../rules/fileName";

interface Dependencies {
  formId: FormId;
  layout: FormLayout;
  ink: InkName;
  fileName: string;
  setStatus: (status: DownloadStatus) => void;
}

/** What the "download PDF" button does. */
export function createDownloadHandler(dependencies: Dependencies) {
  const { formId, layout, ink, fileName, setStatus } = dependencies;

  return async function download() {
    setStatus("working");
    try {
      const pdf = await pdfService.createPdf(formId, layout, ink);
      downloadFile(pdf, toPdfFileName(fileName));
      setStatus("idle");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };
}
