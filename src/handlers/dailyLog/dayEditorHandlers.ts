import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { Entry } from "@/models/dailyLog/Entry";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";

export type EditorPhase = "editing" | "confirming-delete" | "working" | "failed";

interface Dependencies {
  log: DailyLog;
  entry: Entry;
  setPhase: (phase: EditorPhase) => void;
  /** Called after saving or deleting, with a message for the user. */
  onDone: (message: string) => void;
  language?: Language;
}

/** What the buttons of the day editor do. */
export function createDayEditorHandlers({ log, entry, setPhase, onDone, language = "th" }: Dependencies) {
  async function run(action: () => Promise<void>, message: string) {
    setPhase("working");
    try {
      await action();
      onDone(message);
    } catch (error) {
      console.error(error);
      setPhase("failed"); // the editor stays open, so nothing typed is lost
    }
  }

  return {
    save: () => run(() => log.save(entry), translate(language, "log.editor.saved")),
    askToDelete: () => setPhase("confirming-delete"),
    cancelDelete: () => setPhase("editing"),
    confirmDelete: () => run(() => log.remove(entry.day), translate(language, "log.editor.deleted")),
  };
}
