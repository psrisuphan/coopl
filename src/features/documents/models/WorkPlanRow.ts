import type { Slot } from "./Slot";

/** One topic of the PT-05 work plan and its row of week cells. */
export interface WorkPlanRow {
  topicKey: string;
  startKey: string;
  endKey: string;
  numberSlot: Slot;
  weekSlots: Slot[];
}
