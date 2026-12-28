import { useEffect, useState, type SetStateAction } from "react";
import { documentFormService } from "@/containers/documents";
import type { PdfFormId } from "@/models/documents/FormId";
import type { FormValues } from "@/models/documents/FormValues";
import type { InkName } from "@/models/documents/InkName";
import { DEFAULT_INK } from "@/rules/documents/inks";

type DraftState = "empty" | "restored" | "edited" | "moved";

/** The route remounts the editor for every change of form or owner. */
export function useDraftController(id: PdfFormId, ownerId?: string) {
  const [state, setState] = useState(() => {
    const draft = documentFormService.loadDraft(id, ownerId);
    const found = draft.persistent || Object.keys(draft.values).length > 0 || draft.ink !== DEFAULT_INK;
    return { ...draft, status: (found ? "restored" : "empty") as DraftState };
  });
  const [error, setError] = useState("");
  const { values, ink, persistent, status } = state;

  useEffect(() => {
    if (status !== "edited") return;
    const saved = documentFormService.saveDraft(id, { values, ink }, ownerId, persistent);
    setError(saved ? "" : "บันทึกร่างไม่ได้ ยังดาวน์โหลดได้");
  }, [id, ownerId, values, ink, status, persistent]);

  function setValues(update: SetStateAction<FormValues>) {
    setState(old => ({
      ...old, status: "edited",
      values: typeof update === "function" ? update(old.values) : update,
    }));
  }

  function clear(next: FormValues = {}) {
    const removed = documentFormService.removeDraft(id, ownerId);
    setError(removed ? "" : "ลบร่างไม่สำเร็จ");
    setState({ values: next, ink: DEFAULT_INK, persistent: false, status: "empty" });
  }

  return {
    values, setValues, ink, clear,
    setInk(next: InkName) {
      setState(old => ({ ...old, ink: next, status: "edited" }));
    },
    controls: {
      persistent, restored: status === "restored", error, canDelete: status !== "empty" || Boolean(error),
      toggle() {
        const saved = documentFormService.saveDraft(id, { values, ink }, ownerId, !persistent, true);
        setError(saved ? "" : "เปลี่ยนที่เก็บร่างไม่ได้");
        if (saved) setState({ ...state, persistent: !persistent, status: "moved" });
      },
    },
  };
}
