"use client";

import * as React from "react";
import { addMonths, format, isBefore, isSameDay, startOfMonth } from "date-fns";
import { Dot, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { EditorialHero } from "@/components/gallery/editorial-hero";
import { JournalNotes } from "@/components/notes/journal-notes";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { EventDialog } from "@/components/calendar/event-dialog";
import { Button } from "@/components/ui/button";
import { EDITORIAL_MONTHS } from "@/data/editorial-content";
import { HOLIDAYS } from "@/data/holidays";
import {
  normalizeRange,
  parseDateSafe,
  rangeKey,
  toDateKey,
  toMonthKey,
} from "@/lib/calendar-utils";
import type {
  CalendarEvent,
  DateRange,
  EventType,
  SavedRange,
  StickyNote,
  StickyTone,
} from "@/types/calendar";

type PersistedState = {
  monthCursor: string;
  range: DateRange;
  monthRanges: Record<string, SavedRange[]>;
  noteBuckets: Record<string, StickyNote[]>;
  events: CalendarEvent[];
  monthNotes?: Record<string, string>;
  dayNotes?: Record<string, string>;
  rangeNotes?: Record<string, string>;
  monthNoteTones?: Record<string, StickyTone>;
  dayNoteTones?: Record<string, StickyTone>;
  rangeNoteTones?: Record<string, StickyTone>;
};

const STORAGE_KEY = "curated-time-app-v3";

const DEMO_EVENTS: CalendarEvent[] = [
  { id: "e1", title: "Gallery layout review", date: "2026-10-10", type: "review" },
  { id: "e2", title: "Studio writing block", date: "2026-10-12", type: "studio" },
  { id: "e3", title: "Rain ritual walk", date: "2026-10-15", type: "ritual" },
];

function resolveDate(initialDate?: string) {
  const parsed = parseDateSafe(initialDate);
  return parsed ?? new Date();
}

function selectionLabel(range: DateRange) {
  const normalized = normalizeRange(range);
  if (!normalized.start) {
    return "No interval selected";
  }

  if (isSameDay(normalized.start, normalized.end!)) {
    return format(normalized.start, "MMM dd, yyyy");
  }

  return `${format(normalized.start, "MMM dd")} -> ${format(normalized.end!, "MMM dd, yyyy")}`;
}

export function CuratedTimeApp({ initialDate }: { initialDate?: string }) {
  const today = React.useMemo(() => resolveDate(initialDate), [initialDate]);
  const [monthCursor, setMonthCursor] = React.useState(() => startOfMonth(today));
  const [monthDirection, setMonthDirection] = React.useState<1 | -1>(1);
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const [monthRanges, setMonthRanges] = React.useState<Record<string, SavedRange[]>>({});
  const [noteBuckets, setNoteBuckets] = React.useState<Record<string, StickyNote[]>>({});
  const [draftNote, setDraftNote] = React.useState("");
  const [draftTone, setDraftTone] = React.useState<StickyTone>("linen");
  const [editingNoteId, setEditingNoteId] = React.useState<string | null>(null);
  const [events, setEvents] = React.useState<CalendarEvent[]>(DEMO_EVENTS);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as PersistedState;
      const resolvedToday = resolveDate(initialDate);
      // Always open on the current month for clarity, while restoring user data.
      setMonthCursor(startOfMonth(resolvedToday));
      setRange(parsed.range ?? { start: null, end: null });
      setMonthRanges(parsed.monthRanges ?? {});
      if (parsed.noteBuckets) {
        setNoteBuckets(parsed.noteBuckets);
      } else {
        const migrated: Record<string, StickyNote[]> = {};
        const monthNotes = parsed.monthNotes ?? {};
        const dayNotes = parsed.dayNotes ?? {};
        const rangeNotes = parsed.rangeNotes ?? {};
        const monthTones = parsed.monthNoteTones ?? {};
        const dayTones = parsed.dayNoteTones ?? {};
        const rangeTones = parsed.rangeNoteTones ?? {};

        const pushLegacy = (
          key: string,
          text: string,
          tone: StickyTone = "linen"
        ) => {
          const trimmed = text.trim();
          if (!trimmed) {
            return;
          }
          migrated[key] = [
            {
              id: `${key}-legacy`,
              text: trimmed,
              tone,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ];
        };

        Object.entries(monthNotes).forEach(([key, value]) =>
          pushLegacy(key, value, monthTones[key] ?? "linen")
        );
        Object.entries(dayNotes).forEach(([key, value]) =>
          pushLegacy(key, value, dayTones[key] ?? "sage")
        );
        Object.entries(rangeNotes).forEach(([key, value]) =>
          pushLegacy(key, value, rangeTones[key] ?? "sky")
        );
        setNoteBuckets(migrated);
      }
      setEvents(parsed.events?.length ? parsed.events : DEMO_EVENTS);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, [initialDate]);

  React.useEffect(() => {
    const payload: PersistedState = {
      monthCursor: monthCursor.toISOString(),
      range,
      monthRanges,
      noteBuckets,
      events,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [events, monthCursor, monthRanges, noteBuckets, range]);

  const monthData = EDITORIAL_MONTHS[monthCursor.getMonth()];
  const monthKey = toMonthKey(monthCursor);
  const normalized = normalizeRange(range);
  const savedRangesForMonth = monthRanges[monthKey] ?? [];
  const monthEvents = React.useMemo(
    () => events.filter((event) => event.date.startsWith(`${monthKey}-`)),
    [events, monthKey]
  );
  const monthHolidays = React.useMemo(
    () => HOLIDAYS.filter((holiday) => holiday.date.startsWith(`${monthKey}-`)),
    [monthKey]
  );
  const holidayDates = React.useMemo(
    () => new Set(monthHolidays.map((holiday) => holiday.date)),
    [monthHolidays]
  );

  const noteMode = !normalized.start
    ? "month"
    : isSameDay(normalized.start, normalized.end!)
      ? "day"
      : "range";

  const noteKey =
    noteMode === "month"
      ? monthKey
      : noteMode === "day"
        ? toDateKey(normalized.start!)
        : rangeKey(range)!;

  const savedNotes = noteBuckets[noteKey] ?? [];

  React.useEffect(() => {
    setDraftNote("");
    setEditingNoteId(null);
    setDraftTone(noteMode === "month" ? "linen" : noteMode === "day" ? "sage" : "sky");
  }, [noteKey, noteMode]);

  function updateNote(value: string) {
    setDraftNote(value);
  }

  function updateNoteTone(tone: StickyTone) {
    setDraftTone(tone);
  }

  function saveStickyNote() {
    const text = draftNote.trim();
    if (!text) {
      return;
    }

    const nowIso = new Date().toISOString();
    setNoteBuckets((prev) => {
      const existing = prev[noteKey] ?? [];
      if (editingNoteId) {
        return {
          ...prev,
          [noteKey]: existing.map((item) =>
            item.id === editingNoteId
              ? { ...item, text, tone: draftTone, updatedAt: nowIso }
              : item
          ),
        };
      }

      return {
        ...prev,
        [noteKey]: [
          {
            id: `${noteKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text,
            tone: draftTone,
            createdAt: nowIso,
            updatedAt: nowIso,
          },
          ...existing,
        ],
      };
    });

    setDraftNote("");
    setEditingNoteId(null);
    setSavedAt(new Date());
  }

  function editSavedStickyNote(id: string) {
    const note = (noteBuckets[noteKey] ?? []).find((item) => item.id === id);
    if (!note) {
      return;
    }
    setDraftNote(note.text);
    setDraftTone(note.tone);
    setEditingNoteId(note.id);
  }

  function deleteSavedStickyNote(id: string) {
    setNoteBuckets((prev) => {
      const existing = prev[noteKey] ?? [];
      return { ...prev, [noteKey]: existing.filter((item) => item.id !== id) };
    });
    if (editingNoteId === id) {
      setDraftNote("");
      setEditingNoteId(null);
    }
    setSavedAt(new Date());
  }

  function handleDayClick(day: Date) {
    const key = toDateKey(day);
    const start = parseDateSafe(range.start);
    const end = parseDateSafe(range.end);

    if (!start || end) {
      setRange({ start: key, end: null });
      return;
    }

    const nextRange: DateRange = isBefore(day, start)
      ? { start: key, end: toDateKey(start) }
      : { start: range.start, end: key };

    const normalizedNext = normalizeRange(nextRange);
    if (normalizedNext.start && normalizedNext.end) {
      const rangeStart = toDateKey(normalizedNext.start);
      const rangeEnd = toDateKey(normalizedNext.end);

      setMonthRanges((prev) => {
        const existing = prev[monthKey] ?? [];
        const duplicate = existing.some(
          (item) => item.start === rangeStart && item.end === rangeEnd
        );

        if (duplicate) {
          return prev;
        }

        return {
          ...prev,
          [monthKey]: [
            ...existing,
            {
              id: `${monthKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              start: rangeStart,
              end: rangeEnd,
              createdAt: new Date().toISOString(),
            },
          ],
        };
      });
    }

    setRange(nextRange);
  }

  function loadSavedRange(saved: SavedRange) {
    setRange({ start: saved.start, end: saved.end });
  }

  function removeSavedRange(id: string) {
    setMonthRanges((prev) => {
      const existing = prev[monthKey] ?? [];
      const next = existing.filter((item) => item.id !== id);
      return { ...prev, [monthKey]: next };
    });
  }

  function addEvent(payload: { title: string; date: string; type: EventType }) {
    setEvents((prev) => [
      ...prev,
      {
        id: `${payload.date}-${Math.random().toString(36).slice(2, 8)}`,
        title: payload.title,
        date: payload.date,
        type: payload.type,
      },
    ]);
  }

  const seasonalStyle = {
    "--season-surface": monthData.palette.surface,
    "--season-range": monthData.palette.range,
    "--season-ink": monthData.palette.ink,
  } as React.CSSProperties;

  return (
    <div className="space-y-6" style={seasonalStyle}>
      <header className="editorial-card paper-panel flex flex-wrap items-end justify-between gap-4 p-4 sm:p-6">
        <div className="max-w-2xl">
          <p className="meta-label">A Curated Issue of Time</p>
          <h1 className="serif-display mt-2 text-2xl leading-tight font-semibold sm:text-5xl">
            Time kept like a quiet gallery.
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            Visual planning, memory archiving, and notes arranged with editorial calm.
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button
            variant="outline"
            className="rounded-full border-border/60 bg-background/60 text-xs sm:text-sm"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Event
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)]">
        <main className="grid min-w-0 gap-5">
          <EditorialHero month={monthData} direction={monthDirection} />
          <JournalNotes
            monthLabel={monthData.issue}
            range={range}
            value={draftNote}
            onChange={updateNote}
            tone={draftTone}
            onToneChange={updateNoteTone}
            savedNotes={savedNotes}
            onEditSavedNote={editSavedStickyNote}
            onDeleteSavedNote={deleteSavedStickyNote}
            onSaveNote={saveStickyNote}
            isEditing={Boolean(editingNoteId)}
            savedAt={savedAt}
          />
        </main>

        <aside className="grid h-fit gap-5 xl:sticky xl:top-6">
          <CalendarGrid
            monthCursor={monthCursor}
            direction={monthDirection}
            range={range}
            savedRanges={savedRangesForMonth}
            events={events}
            holidayDates={holidayDates}
            onPrevMonth={() => {
              setMonthDirection(-1);
              setMonthCursor((prev) => startOfMonth(addMonths(prev, -1)));
            }}
            onNextMonth={() => {
              setMonthDirection(1);
              setMonthCursor((prev) => startOfMonth(addMonths(prev, 1)));
            }}
            onToday={() => {
              setMonthDirection(1);
              setMonthCursor(startOfMonth(today));
              const key = toDateKey(today);
              setRange({ start: key, end: key });
            }}
            onDayClick={handleDayClick}
          />

          <section className="editorial-card paper-panel p-4 sm:p-5">
            <p className="meta-label">Selection Memory</p>
            <h3 className="serif-display mt-1 text-2xl font-semibold leading-tight">
              {selectionLabel(range)}
            </h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              {monthEvents.length
                ? `${monthEvents.length} memory markers in this month.`
                : "No memory markers yet for this month."}
            </p>
            <p className="text-sm leading-7 text-muted-foreground">
              {savedRangesForMonth.length
                ? `${savedRangesForMonth.length} saved range${savedRangesForMonth.length > 1 ? "s" : ""} this month.`
                : "No saved ranges yet. Pick start and end dates to save one."}
            </p>

            <div className="mt-4 space-y-2">
              {savedRangesForMonth.length ? (
                <div className="space-y-2">
                  {savedRangesForMonth.map((saved) => (
                    <div
                      key={saved.id}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 px-3 py-2.5"
                    >
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => loadSavedRange(saved)}
                      >
                        <p className="truncate text-sm font-medium">
                          {saved.start === saved.end
                            ? format(new Date(saved.start), "MMM dd")
                            : `${format(new Date(saved.start), "MMM dd")} -> ${format(
                                new Date(saved.end),
                                "MMM dd"
                              )}`}
                        </p>
                        <p className="text-xs text-muted-foreground">Saved range</p>
                      </button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 shrink-0 rounded-lg px-2 text-xs"
                        onClick={() => removeSavedRange(saved.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}

              {monthEvents.length ? (
                monthEvents.slice(0, 6).map((event) => (
                  <div
                    key={event.id}
                    className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(event.date), "MMM dd")} - {event.type}
                      </p>
                    </div>
                    <Dot className="h-5 w-5 text-muted-foreground" />
                  </div>
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-border/60 bg-background/45 p-3 text-sm text-muted-foreground">
                  Add an event to anchor a meaningful memory in this month.
                </p>
              )}
            </div>
          </section>

          <section className="editorial-card paper-panel p-4 sm:p-5">
            <p className="meta-label">Holidays</p>
            <h3 className="serif-display mt-1 text-xl font-semibold sm:text-2xl">
              This Month
            </h3>
            <div className="mt-3 space-y-2">
              {monthHolidays.length ? (
                monthHolidays.map((holiday) => (
                  <div
                    key={holiday.date}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 px-3 py-2.5"
                  >
                    <p className="text-sm font-medium">{holiday.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(holiday.date), "MMM dd")}
                    </p>
                  </div>
                ))
              ) : (
                <p className="rounded-xl border border-dashed border-border/60 bg-background/45 p-3 text-sm text-muted-foreground">
                  No listed holidays for this month.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>

      <EventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultDate={range.start ?? toDateKey(today)}
        onSubmit={addEvent}
      />
    </div>
  );
}
