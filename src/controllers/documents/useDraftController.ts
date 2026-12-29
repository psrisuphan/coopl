import { useEffect, useState, type SetStateAction } from "react";
import { documentFormService } from "@/containers/documents";
import type { PdfFormId } from "@/models/documents/FormId";
import type { FormValues } from "@/models/documents/FormValues";
import type { InkName } from "@/models/documents/InkName";
import { useStorageChange } from "@/shared/hooks/useStorageChange";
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

  const [revision, setRevision] = useState(0);

  function resetFromDevice() {
    const device = documentFormService.readDeviceDraft(id, ownerId);
    if (device === undefined || (!device && !persistent)) return;
    if (device && persistent && ink === device.ink
      && JSON.stringify(values) === JSON.stringify(device.values)) return;
    setState(device
      ? { ...device, persistent: true, status: "restored" }
      : { values: {}, ink: DEFAULT_INK, persistent: false, status: "empty" });
    setError("");
    setRevision(old => old + 1);
  }

  useStorageChange(key => {
    if (key !== null && key !== documentFormService.draftKey(id, ownerId)) return;
    // Keep unsaved edits on tab return, and keep tab-only drafts independent.
    if (error && key === null) return;
    if (persistent || status === "empty") resetFromDevice();
  });

  useEffect(() => {
    if (status !== "edited") return;
    const saved = documentFormService.saveDraft(id, { values, ink }, ownerId, persistent);
    if (saved === "removed") return resetFromDevice();
    setError(saved ? "" : "บันทึกร่างไม่ได้ ยังดาวน์โหลดได้");
  }, [id, ownerId, values, ink, status, persistent]);

  function setValues(update: SetStateAction<FormValues>) {
    setState(old => ({
      ...old, status: "edited",
      values: typeof update === "function" ? update(old.values) : update,
    }));
  }

  function clear(next: FormValues = {}) {
    const removed = documentFormService.removeDraft(id, ownerId, persistent);
    setError(removed ? "" : "ลบร่างไม่สำเร็จ");
    if (removed) setState({ values: next, ink: DEFAULT_INK, persistent: false, status: "empty" });
    return removed;
  }

  return {
    values, setValues, ink, clear, revision,
    setInk(next: InkName) {
      setState(old => ({ ...old, ink: next, status: "edited" }));
    },
    controls: {
      persistent, restored: status === "restored", error, canDelete: status !== "empty" || Boolean(error),
      toggle() {
        if (!persistent && documentFormService.readDeviceDraft(id, ownerId)
          && !window.confirm("แทนที่ร่างที่บันทึกจากอีกแท็บด้วยร่างนี้?")) return;
        const saved = documentFormService.saveDraft(id, { values, ink }, ownerId, !persistent, true);
        if (saved === "removed") return resetFromDevice();
        setError(saved ? "" : "เปลี่ยนที่เก็บร่างไม่ได้");
        if (saved) setState({ ...state, persistent: !persistent, status: "moved" });
      },
    },
  };
}
