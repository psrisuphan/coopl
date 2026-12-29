import { useLayoutEffect, useRef, useState, type SetStateAction } from "react";
import { documentFormService } from "@/containers/documents";
import type { Draft } from "@/models/documents/Draft";
import type { PdfFormId } from "@/models/documents/FormId";
import type { FormValues } from "@/models/documents/FormValues";
import type { InkName } from "@/models/documents/InkName";
import { useStorageChange } from "@/shared/hooks/useStorageChange";
import { useCloudDraft } from "./useCloudDraft";
import { DEFAULT_INK } from "@/rules/documents/inks";

type DraftState = "empty" | "restored" | "edited" | "moved" | "cloud" | "pending";

/** The route remounts the editor for every change of form or owner. */
export function useDraftController(id: PdfFormId, ownerId?: string, userId = ownerId) {
  const { sync, remote } = useCloudDraft(id, userId);
  const [state, setState] = useState(() => {
    const draft = documentFormService.loadDraft(id, ownerId);
    const found = draft.persistent || Object.keys(draft.values).length > 0 || draft.ink !== DEFAULT_INK;
    return { ...draft, status: (found ? "restored" : "empty") as DraftState };
  });
  const [error, setError] = useState("");
  const { values, ink, persistent, status } = state;

  const [revision, setRevision] = useState(0);

  // Keep a device draft until its first successful upload. Never remove another tab's edits.
  const moving = useRef<Draft | null>(null);
  function discardLocal() {
    const previous = moving.current;
    const device = previous && documentFormService.readDeviceDraft(id, ownerId);
    const unchanged = !!previous && !!device && previous.ink === device.ink
      && JSON.stringify(previous.values) === JSON.stringify(device.values);
    const removed = documentFormService.removeDraft(id, ownerId, persistent || unchanged);
    if (removed) moving.current = null;
    return removed;
  }

  const active = status === "cloud" || status === "pending";
  const conflict = remote?.phase === "conflict";
  const busy = remote?.phase === "saving";

  function openAccountDraft() {
    if (!remote) return;
    if (status !== "empty" && status !== "cloud" && !discardLocal()) {
      setError("ลบร่างในเครื่องไม่ได้");
      return;
    }
    const draft = remote.draft;
    setState(draft
      ? { ...draft, persistent: false, status: "cloud" }
      : { values: {}, ink: DEFAULT_INK, persistent: false, status: "empty" });
    setRevision(old => old + 1);
    setError("");
    if (conflict) sync?.accept();
  }

  useLayoutEffect(() => {
    if (remote?.phase !== "ready") return;
    if ((status === "empty" && remote.draft) || (status === "cloud" && remote.draft?.values !== values)) {
      openAccountDraft();
    } else if (status === "pending" && remote.draft?.values === values && remote.draft.ink === ink) {
      // The tab copy is only needed while the write is outstanding.
      const removed = discardLocal();
      setState(old => ({ ...old, status: "cloud" }));
      setError(removed ? "" : "ลบร่างในแท็บไม่ได้");
    }
  }, [remote]);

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

  useLayoutEffect(() => {
    if (status !== "edited" && status !== "pending") return;
    const saved = documentFormService.saveDraft(id, { values, ink }, ownerId, persistent);
    if (saved === "removed") return resetFromDevice();
    setError(saved ? "" : "บันทึกร่างในเครื่องไม่ได้");
    if (status === "pending" && !conflict) sync?.enqueue({ values, ink });
  }, [id, ownerId, values, ink, status, persistent]);

  function setValues(update: SetStateAction<FormValues>) {
    setState(old => ({
      ...old, status: active ? "pending" : "edited",
      values: typeof update === "function" ? update(old.values) : update,
    }));
  }

  function clear(next: FormValues = {}) {
    if (conflict) {
      setError("เลือกร่างที่ต้องการเก็บก่อนล้างข้อมูล");
      return false;
    }
    if (active && !window.confirm("ลบร่างในบัญชีทุกอุปกรณ์?")) return false;
    const removed = discardLocal();
    if (removed && active) sync?.enqueue(null, true);
    setError(removed ? "" : "ลบร่างไม่สำเร็จ");
    if (removed) setState({ values: next, ink: DEFAULT_INK, persistent: false, status: "empty" });
    return removed;
  }

  function toggleCloud() {
    if (!sync || !remote || busy) return;
    if (active && !conflict) {
      if (!window.confirm("หยุดซิงก์และลบร่างในบัญชีทุกอุปกรณ์? ร่างนี้จะอยู่ในแท็บนี้")) return;
      if (!documentFormService.saveDraft(id, { values, ink }, ownerId, false)) {
        setError("เก็บร่างในแท็บไม่ได้");
        return;
      }
      setState({ ...state, status: "moved" });
      sync.enqueue(null, true);
      return;
    }
    if (remote.draft && !window.confirm("แทนที่ร่างในบัญชีทุกอุปกรณ์ด้วยร่างนี้?")) return;
    if (persistent) moving.current = { values, ink };
    if (conflict) sync.accept();
    setState({ ...state, persistent: false, status: "pending" });
    if (status === "pending") sync.enqueue({ values, ink }, true);
  }

  return {
    values, setValues, ink, clear, revision,
    setInk(next: InkName) {
      setState(old => ({ ...old, ink: next, status: active ? "pending" : "edited" }));
    },
    controls: {
      cloud: remote && sync && {
        active, phase: remote.phase, toggle: toggleCloud, retry: sync.retry,
        choose: conflict || (!active && remote.draft && remote.phase === "ready") ? () => {
          const question = remote.draft ? "แทนที่ร่างในเครื่องด้วยร่างในบัญชี?" : "ทิ้งร่างนี้และคืนค่าเริ่มต้น?";
          if (window.confirm(question)) openAccountDraft();
        } : undefined,
        deleted: !remote.draft,
      },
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
