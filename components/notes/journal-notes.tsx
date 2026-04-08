"use client";

import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { DateRange, StickyTone } from "@/types/calendar";
import { normalizeRange } from "@/lib/calendar-utils";

type SavedNoteItem = {
  id: string;
  text: string;
  updatedAt: string;
  tone: StickyTone;
};

type JournalNotesProps = {
  monthLabel: string;
  range: DateRange;
  value: string;
  onChange: (value: string) => void;
  tone: StickyTone;
  onToneChange: (tone: StickyTone) => void;
  savedNotes: SavedNoteItem[];
  onEditSavedNote: (id: string) => void;
  onDeleteSavedNote: (id: string) => void;
  onSaveNote: () => void;
  isEditing: boolean;
  savedAt: Date | null;
};

const toneClasses: Record<StickyTone, string> = {
  linen:
    "bg-[linear-gradient(160deg,#fff9d9_0%,#f7eab6_100%)] dark:bg-[linear-gradient(160deg,#6a5c3f_0%,#5a4f38_100%)]",
  sage:
    "bg-[linear-gradient(160deg,#edf7e8_0%,#d8efcf_100%)] dark:bg-[linear-gradient(160deg,#4a6450_0%,#405947_100%)]",
  sky:
    "bg-[linear-gradient(160deg,#e8f5ff_0%,#d2e8ff_100%)] dark:bg-[linear-gradient(160deg,#45617a_0%,#3a546a_100%)]",
  peach:
    "bg-[linear-gradient(160deg,#ffeede_0%,#ffd8be_100%)] dark:bg-[linear-gradient(160deg,#735142_0%,#614639_100%)]",
  lilac:
    "bg-[linear-gradient(160deg,#f5ecff_0%,#e8d7ff_100%)] dark:bg-[linear-gradient(160deg,#615078_0%,#524469_100%)]",
};

const tones: StickyTone[] = ["linen", "sage", "sky", "peach", "lilac"];

export function JournalNotes({
  monthLabel,
  range,
  value,
  onChange,
  tone,
  onToneChange,
  savedNotes,
  onEditSavedNote,
  onDeleteSavedNote,
  onSaveNote,
  isEditing,
  savedAt,
}: JournalNotesProps) {
  const normalized = normalizeRange(range);
  const hasStart = Boolean(normalized.start);
  const isRange =
    Boolean(normalized.start && normalized.end) &&
    normalized.start?.getTime() !== normalized.end?.getTime();

  const heading = !hasStart
    ? "Monthly Notes"
    : isRange
      ? `Notes - ${format(normalized.start!, "MMM dd")} to ${format(
          normalized.end!,
          "MMM dd"
        )}`
      : `Notes - ${format(normalized.start!, "MMM dd")}`;

  return (
    <section className="editorial-card paper-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="max-w-xl">
          <p className="meta-label">Sticky Wall</p>
          <h3 className="serif-display mt-1 text-2xl font-semibold">{heading}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {monthLabel} - write, save, and pin notes to the wall.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {savedAt ? `Last saved ${format(savedAt, "HH:mm")}` : "No saved note yet"}
        </p>
      </div>

      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Write a note, then click Save Sticky Note..."
        className="mt-4 min-h-40 rounded-2xl border-border/60 bg-background/70 px-4 py-3 leading-7 sm:min-h-44"
      />

      <div className="mt-3 grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-muted-foreground">Tone</p>
          {tones.map((item) => (
            <button
              key={item}
              type="button"
              aria-label={`Set sticky tone ${item}`}
              onClick={() => onToneChange(item)}
              className={`rounded-full border px-3 py-1 text-xs capitalize ${tone === item ? "border-foreground/60 bg-secondary text-foreground" : "border-border/60 text-muted-foreground"} ${toneClasses[item]}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onSaveNote} className="rounded-xl">
            {isEditing ? "Update Sticky Note" : "Save Sticky Note"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Saving pins the note and clears the editor.
          </p>
        </div>
      </div>

      {savedNotes.length ? (
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {savedNotes.map((note) => (
            <article
              key={note.id}
              className={`rounded-xl border border-border/60 p-3 text-left shadow-sm ${toneClasses[note.tone]}`}
            >
              <p className="text-xs text-foreground/70">
                {format(new Date(note.updatedAt), "dd MMM, HH:mm")}
              </p>
              <p className="mt-1 line-clamp-3 text-sm text-foreground/90">{note.text}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 rounded-lg px-2 text-xs"
                  onClick={() => onEditSavedNote(note.id)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 rounded-lg px-2 text-xs text-destructive"
                  onClick={() => onDeleteSavedNote(note.id)}
                >
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border/60 bg-background/45 px-3 py-2 text-sm text-muted-foreground">
          No sticky notes yet for this context.
        </p>
      )}
    </section>
  );
}
