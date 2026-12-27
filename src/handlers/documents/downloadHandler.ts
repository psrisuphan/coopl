import { pdfService } from "@/containers/documents";
import type { DownloadStatus } from "@/models/documents/DownloadStatus";
import type { PdfFormId } from "@/models/documents/FormId";
import type { FormLayout } from "@/models/documents/FormLayout";
import type { InkName } from "@/models/documents/InkName";
import { toPdfFileName } from "@/rules/documents/fileName";
import { downloadFile } from "@/shared/lib/downloadFile";

interface Dependencies {
  formId: PdfFormId;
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
