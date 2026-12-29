import {
  useEffect, useEffectEvent, useLayoutEffect, useRef, useState,
  type Dispatch, type PointerEvent as ReactPointerEvent, type SetStateAction,
} from "react";
import type { Field } from "@/models/documents/Field";
import type { FormValues } from "@/models/documents/FormValues";
import type { WorkPlanRow } from "@/models/documents/WorkPlanRow";
import {
  deleteWorkPlanRow, freeWorkPlanRow, insertSeparator, isSeparator, moveWorkPlanRow,
  removeSeparator, workPlanSize,
} from "@/rules/documents/workPlan";
import { useConfirm } from "@/shared/components/ConfirmDialog/confirmContext";
import { useLanguage } from "@/shared/i18n/languageContext";

interface Drag {
  from: number;
  to: number | undefined;
}

const EDGE = 56;

/** Only the grip captures the pointer. Inputs and the rest of the page scroll normally. */
export function useWorkPlanController(
  plan: WorkPlanRow[] | undefined,
  values: FormValues,
  setValues: Dispatch<SetStateAction<FormValues>>,
  draftRevision: number,
) {
  const { t } = useLanguage();
  const confirm = useConfirm();
  const [drag, setDrag] = useState<Drag>();
  const gesture = useRef<AbortController | null>(null);
  useEffect(() => () => gesture.current?.abort(), []);

  const [size, setSize] = useState(() => workPlanSize(plan ?? [], values));
  const [menu, setMenu] = useState<number>();
  const listRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<{ index: number; selector: string }>();

  const restoreRows = useEffectEvent(() => {
    gesture.current?.abort();
    setDrag(undefined);
    setMenu(undefined);
    setSize(workPlanSize(plan ?? [], values));
  });
  useLayoutEffect(() => {
    if (draftRevision) restoreRows();
  }, [draftRevision]);

  // Focus after React has inserted the row or moved its open controls.
  useLayoutEffect(() => {
    if (!focus) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-plan-row="${focus.index}"]`);
    const target = row?.querySelector<HTMLElement>(focus.selector) ?? row?.querySelector("button");
    target?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest" });
  }, [focus]);

  function commit(from: number, to: number, keyboard = false) {
    if (!plan || from === to || to < 0 || to >= size) return;
    setValues((current) => moveWorkPlanRow(plan, current, from, to));
    setMenu(keyboard ? to : undefined);
    const direction = to < from ? "up" : "down";
    setFocus({ index: to, selector: keyboard ? `[data-move="${direction}"]:enabled` : "button" });
  }

  function start(event: ReactPointerEvent<HTMLElement>, from: number) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const grip: HTMLElement = event.currentTarget;
    const rows = Array.from(listRef.current!.querySelectorAll<HTMLElement>("[data-plan-row]"));
    const pointer = event.pointerId;
    const controller = new AbortController();
    gesture.current = controller;
    const { signal } = controller;
    let x = event.clientX;
    let y = event.clientY;
    let to: number | undefined = from;
    let frame: number | undefined;

    function destination() {
      return rows.findIndex((row) => {
        const rect = row.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y < rect.bottom;
      });
    }

    function track() {
      const index = destination();
      const target = index < 0 ? undefined : index;
      if (target !== to) {
        to = target;
        setDrag({ from, to });
      }
      const speed = y < EDGE ? y - EDGE : Math.max(0, y - window.innerHeight + EDGE);
      // Stop at the first or last slot so holding near an edge cannot overshoot.
      if (speed && to !== undefined && (speed < 0 ? to > 0 : to < rows.length - 1)) {
        window.scrollBy(0, speed / 3);
      }
      frame = requestAnimationFrame(track);
    }

    function cancel() {
      controller.abort();
      setDrag(undefined);
    }

    signal.addEventListener("abort", () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      gesture.current = null;
      if (grip.hasPointerCapture(pointer)) grip.releasePointerCapture(pointer);
    });
    grip.setPointerCapture(pointer);
    grip.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointer) return;
      x = e.clientX;
      y = e.clientY;
      if (frame === undefined && Math.abs(y - event.clientY) >= 5) {
        setDrag({ from, to });
        track();
      }
    }, { signal });
    grip.addEventListener("pointerup", (e) => {
      if (e.pointerId !== pointer) return;
      x = e.clientX;
      y = e.clientY;
      cancel();
      if (frame !== undefined) commit(from, destination());
    }, { signal });
    grip.addEventListener("lostpointercapture", cancel, { signal });
    window.addEventListener("blur", cancel, { signal });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cancel();
    }, { signal });
  }

  function edit(index: number, count: number) {
    setSize(count);
    setMenu(undefined);
    setFocus({ index, selector: "input" });
  }

  function insert(index: number) {
    if (!plan) return;
    const free = freeWorkPlanRow(plan, values, index);
    if (free < 0) return;
    setValues((current) => insertSeparator(plan, current, index));
    edit(index, Math.max(size, free + 1));
  }

  function controls(topic: Field | undefined) {
    if (!plan || !topic) return;
    const index = plan.findIndex((row) => row.topicKey === topic.key);
    const row = plan[index];
    if (!row) return;
    const separator = isSeparator(row, values);
    const free = freeWorkPlanRow(plan, values, index);
    const hasContent = separator ? !!values[row.topicKey] : free !== index;
    return {
      topic, separator, index,
      open: menu === index,
      toggle: () => setMenu(menu === index ? undefined : index),
      canInsert: free >= 0,
      insert: () => insert(index),
      convert: () => {
        setValues((current) => removeSeparator(plan, current, index));
        edit(index, size);
      },
      remove: async () => {
        const question = separator
          ? t("docs.form.plan.confirmRemoveSeparator")
          : t("docs.form.plan.confirmRemoveTask");
        const label = separator
          ? t("docs.form.plan.removeSeparator")
          : t("docs.form.plan.removeTask");
        if (hasContent && !(await confirm({ message: question, confirmLabel: label }))) return;
        const count = Math.max(1, size - 1);
        setValues((current) => deleteWorkPlanRow(plan, current, index));
        edit(Math.min(index, count - 1), count);
      },
      dragging: drag?.from === index,
      drop: drag?.to === index && drag.from !== index
        ? (drag.from < index ? "after" : "before") : undefined,
      start: (event: ReactPointerEvent<HTMLElement>) => start(event, index),
      step: (delta: number) => {
        if (!gesture.current) commit(index, index + delta, true);
      },
    };
  }

  return {
    listRef, size, controls,
    limit: plan?.length ?? 0,
    addTask: () => {
      if (plan && size < plan.length) edit(size, size + 1);
    },
    addSeparator: () => {
      if (plan) insert(freeWorkPlanRow(plan, values, size - 1) === size - 1 ? size - 1 : size);
    },
    reset: () => {
      setSize(1);
      setMenu(undefined);
    },
  };
}
