import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Field } from "@/models/documents/Field";
import type { WorkPlanRow } from "@/models/documents/WorkPlanRow";

interface Drag {
  from: number;
  to: number | undefined;
}

const EDGE = 56;

/** Only the grip captures the pointer. Inputs and the rest of the page scroll normally. */
export function useWorkPlanController(
  plan: WorkPlanRow[] | undefined,
  move: (from: number, to: number) => void,
) {
  const [drag, setDrag] = useState<Drag>();
  const gesture = useRef<AbortController | null>(null);
  useEffect(() => () => gesture.current?.abort(), []);

  function commit(rows: HTMLElement[], from: number, to: number) {
    if (from === to || !rows[to]) return;
    move(from, to);
    // Keep keyboard focus with the task and show the destination page in the preview.
    const direction = to < from ? "up" : "down";
    const row = rows[to];
    const button = row.querySelector<HTMLButtonElement>(`[data-move="${direction}"]:enabled`)
      ?? row.querySelector<HTMLButtonElement>("[data-move]:enabled");
    button?.focus({ preventScroll: true });
    row.scrollIntoView({ block: "nearest" });
  }

  function start(event: ReactPointerEvent<HTMLElement>, from: number) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const grip: HTMLElement = event.currentTarget;
    const rows = planRows(grip);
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
      if (frame !== undefined) commit(rows, from, destination());
    }, { signal });
    grip.addEventListener("lostpointercapture", cancel, { signal });
    window.addEventListener("blur", cancel, { signal });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cancel();
    }, { signal });
  }

  return function controls(topic: Field | undefined) {
    if (!plan || !topic) return;
    const index = plan.findIndex((row) => row.topicKey === topic.key);
    if (index < 0) return;
    return {
      topic,
      index,
      last: index === plan.length - 1,
      dragging: drag?.from === index,
      drop: drag?.to === index && drag.from !== index
        ? (drag.from < index ? "after" : "before") : undefined,
      start: (event: ReactPointerEvent<HTMLElement>) => start(event, index),
      step: (button: HTMLButtonElement, delta: number) => {
        if (!gesture.current) commit(planRows(button), index, index + delta);
      },
    };
  };
}

function planRows(control: HTMLElement) {
  return Array.from(control.closest("form")!.querySelectorAll<HTMLElement>("[data-plan-row]"));
}
