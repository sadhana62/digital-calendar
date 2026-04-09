"use client";

import * as React from "react";
import {
  addMonths,
  compareAsc,
  format,
  isBefore,
  isSameDay,
  startOfMonth,
} from "date-fns";
import { Plus, Mic } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { EditorialHero } from "@/components/gallery/editorial-hero";
import { JournalNotes } from "@/components/notes/journal-notes";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { EventDialog } from "@/components/calendar/event-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EDITORIAL_MONTHS } from "@/data/editorial-content";
import { HOLIDAYS } from "@/data/holidays";
import monthSeedNotes from "@/public/month-seed-notes.json";
import monthSeedRanges from "@/public/month-seed-ranges.json";
import { warmHeroImage } from "@/lib/hero-image-cache";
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

const DEFAULT_MONTH_NOTES = monthSeedNotes as Record<string, StickyNote[]>;
const DEFAULT_MONTH_RANGES = monthSeedRanges as Record<string, SavedRange[]>;

function resolveDate(initialDate?: string) {
  const parsed = parseDateSafe(initialDate);
  return parsed ?? new Date();
}

function triggerHaptic(pattern: number | number[]) {
  if (typeof window === "undefined") {
    return;
  }
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

export function CuratedTimeApp({ initialDate }: { initialDate?: string }) {
  const today = React.useMemo(() => resolveDate(initialDate), [initialDate]);
  const [monthCursor, setMonthCursor] = React.useState(() => startOfMonth(today));
  const [monthDirection, setMonthDirection] = React.useState<1 | -1>(1);
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const [monthRanges, setMonthRanges] =
    React.useState<Record<string, SavedRange[]>>(DEFAULT_MONTH_RANGES);
  const [noteBuckets, setNoteBuckets] =
    React.useState<Record<string, StickyNote[]>>(DEFAULT_MONTH_NOTES);
  const [draftNote, setDraftNote] = React.useState("");
  const [draftTone, setDraftTone] = React.useState<StickyTone>("linen");
  const [editingNoteId, setEditingNoteId] = React.useState<string | null>(null);
  const [events, setEvents] = React.useState<CalendarEvent[]>(DEMO_EVENTS);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);
  const [monthTransitioning, setMonthTransitioning] = React.useState(false);
  const [isFlipped, setIsFlipped] = React.useState(false);
  const [rangeLabel, setRangeLabel] = React.useState("");

  const [isListening, setIsListening] = React.useState(false);
  const [hasSpeechSupport, setHasSpeechSupport] = React.useState(false);
  const recognitionRef = React.useRef<any>(null);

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

    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setHasSpeechSupport(true);
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = false;

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          if (currentTranscript) {
            setDraftNote((prev) =>
              prev ? prev + " " + currentTranscript.trim() : currentTranscript.trim()
            );
          }
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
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
    () =>
      events
        .filter((event) => event.date.startsWith(`${monthKey}-`))
        .sort((left, right) => left.date.localeCompare(right.date)),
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
  const holidayLookup = React.useMemo(
    () => new Map(monthHolidays.map((holiday) => [holiday.date, holiday.name] as const)),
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

  React.useEffect(() => {
    if (!normalized.start || !normalized.end || isSameDay(normalized.start, normalized.end)) {
      setRangeLabel("");
    }
  }, [normalized.end, normalized.start]);

  function updateNote(value: string) {
    setDraftNote(value);
  }

  function updateNoteTone(tone: StickyTone) {
    setDraftTone(tone);
  }

  function toggleListening() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Speech recognition error:", e);
      }
    }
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
    triggerHaptic(15);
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
    triggerHaptic(8);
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
    setRange(nextRange);
  }

  function saveSelectedRange() {
    const normalizedRange = normalizeRange(range);
    if (!normalizedRange.start || !normalizedRange.end) {
      return;
    }

    const trimmedLabel = rangeLabel.trim();
    if (!trimmedLabel) {
      return;
    }

    const rangeStart = toDateKey(normalizedRange.start);
    const rangeEnd = toDateKey(normalizedRange.end);

    setMonthRanges((prev) => {
      const existing = prev[monthKey] ?? [];
      const duplicate = existing.some(
        (item) => item.start === rangeStart && item.end === rangeEnd && item.label === trimmedLabel
      );

      if (duplicate) {
        return prev;
      }

      return {
        ...prev,
        [monthKey]: [
          {
            id: `${monthKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            start: rangeStart,
            end: rangeEnd,
            label: trimmedLabel,
            createdAt: new Date().toISOString(),
          },
          ...existing,
        ],
      };
    });

    setRangeLabel("");
    setSavedAt(new Date());
    triggerHaptic([8, 12, 8]);
  }

  function removeSavedRange(id: string) {
    const toRemove = (monthRanges[monthKey] ?? []).find((item) => item.id === id);
    const normalizedActive = normalizeRange(range);

    if (
      toRemove &&
      normalizedActive.start &&
      normalizedActive.end &&
      toDateKey(normalizedActive.start) === toRemove.start &&
      toDateKey(normalizedActive.end) === toRemove.end
    ) {
      setRange({ start: null, end: null });
    }

    setMonthRanges((prev) => {
      const existing = prev[monthKey] ?? [];
      return { ...prev, [monthKey]: existing.filter((item) => item.id !== id) };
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
    const eventDate = parseDateSafe(payload.date);
    if (eventDate) {
      const nextDirection = compareAsc(startOfMonth(eventDate), startOfMonth(monthCursor)) >= 0 ? 1 : -1;
      void transitionToMonth(eventDate, nextDirection);
    }
    triggerHaptic([10, 20, 10]);
  }

  function moveEventDate(eventId: string, nextDate: string) {
    setEvents((prev) =>
      prev.map((event) => (event.id === eventId ? { ...event, date: nextDate } : event))
    );
    triggerHaptic([8, 12, 8]);
  }

  function removeEvent(eventId: string) {
    setEvents((prev) => prev.filter((event) => event.id !== eventId));
    triggerHaptic([10, 20]);
  }

  const seasonalStyle = {
    "--season-surface": monthData.colors?.accent ?? monthData.palette.surface,
    "--season-range": monthData.colors?.overlay ?? monthData.palette.range,
    "--season-ink": monthData.colors?.primary ?? monthData.palette.ink,
    "--season-primary": monthData.colors?.primary ?? "var(--primary)",
    "--season-secondary": monthData.colors?.secondary ?? "var(--secondary)",
    "--season-accent": monthData.colors?.accent ?? "var(--paper)",
  } as React.CSSProperties;

  async function transitionToMonth(nextMonth: Date, nextDirection: 1 | -1) {
    if (monthTransitioning) {
      return;
    }

    const nextMonthStart = startOfMonth(nextMonth);
    const nextHeroImage = EDITORIAL_MONTHS[nextMonthStart.getMonth()]?.heroImage;

    setMonthTransitioning(true);
    setIsFlipped(false);
    try {
      if (nextHeroImage) {
        await warmHeroImage(nextHeroImage);
      }
      setMonthDirection(nextDirection);
      setMonthCursor(nextMonthStart);
      triggerHaptic(6);
    } finally {
      setMonthTransitioning(false);
    }
  }

  function handlePrevMonth() {
    void transitionToMonth(addMonths(monthCursor, -1), -1);
  }

  function handleNextMonth() {
    void transitionToMonth(addMonths(monthCursor, 1), 1);
  }

  function handleToday() {
    const key = toDateKey(today);
    setRange({ start: key, end: key });
    void transitionToMonth(today, 1).then(() => {
      triggerHaptic([5, 8, 5]);
    });
  }

  const hasCompleteRange =
    Boolean(normalized.start && normalized.end) &&
    !isSameDay(normalized.start!, normalized.end!);

  const calendarGridSection = (
    <CalendarGrid
      monthCursor={monthCursor}
      direction={monthDirection}
      range={range}
      savedRanges={savedRangesForMonth}
      events={events}
      holidayDates={holidayDates}
      holidayLookup={holidayLookup}
      onPrevMonth={handlePrevMonth}
      onNextMonth={handleNextMonth}
      onToday={handleToday}
      onDayClick={handleDayClick}
      onEventMove={moveEventDate}
    />
  );

  const rangeSelectorSection = (
    <section className="editorial-card paper-panel p-4 sm:p-5">
      <p className="meta-label">Selected Ranges</p>
      <h3 className="serif-display mt-1 text-xl font-semibold sm:text-2xl">
        Range Notes
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Save a short reason for each selected range, like `study sprint` or `trip plan`.
      </p>

      {hasCompleteRange ? (
        <div className="mt-4 rounded-2xl border-2 border-[color:var(--season-primary)] bg-[color:var(--season-range)]/20 p-4 shadow-sm ring-4 ring-[color:var(--season-primary)]/10 animate-in fade-in zoom-in-95 duration-300">
          <div className="mb-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 animate-pulse rounded-full bg-[color:var(--season-primary)]" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--season-primary)]">
                Range Selected
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 rounded-md px-2 text-[10px] uppercase tracking-wider text-muted-foreground hover:bg-background/50 hover:text-foreground shadow-none"
              onClick={() => setRange({ start: null, end: null })}
            >
              Clear
            </Button>
          </div>
          <p className="text-base font-medium text-foreground/90">
            {format(normalized.start!, "MMM dd")} to {format(normalized.end!, "MMM dd, yyyy")}
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Input
              autoFocus
              value={rangeLabel}
              onChange={(event) => setRangeLabel(event.target.value)}
              placeholder="Why are you selecting this range?"
              className="h-10 rounded-xl border-[color:var(--season-primary)]/30 bg-background focus-visible:ring-[color:var(--season-primary)]/50"
              onKeyDown={(e) => { if (e.key === "Enter" && rangeLabel.trim()) saveSelectedRange(); }}
            />
            <Button
              onClick={saveSelectedRange}
              className="h-10 rounded-xl bg-[color:var(--season-primary)] px-4 text-[color:var(--background)] shadow-none hover:opacity-90"
              disabled={!rangeLabel.trim()}
            >
              Save reason
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-4 space-y-2">
        {savedRangesForMonth.length ? (
          savedRangesForMonth.map((saved) => (
            <div
              key={saved.id}
              className="rounded-2xl border border-border/60 bg-background/55 px-3 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground/92">
                    {format(new Date(saved.start), "MMM dd")} to {format(new Date(saved.end), "MMM dd")}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {saved.label?.trim() || "No reason added"}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-lg px-2 text-xs shadow-none"
                  onClick={() => removeSavedRange(saved.id)}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-border/60 bg-background/45 p-3 text-sm text-muted-foreground">
            Select a start and end date to add a labeled range.
          </p>
        )}
      </div>
    </section>
  );

  const holidaysSection = (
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
  );

  const eventsSection = (
    <section className="editorial-card paper-panel p-4 sm:p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="meta-label">Events</p>
          <h3 className="serif-display mt-1 text-xl font-semibold sm:text-2xl">
            This Month
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full px-3 text-xs sm:text-sm shadow-none"
          onClick={() => setDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
      <div className="mt-4 space-y-2.5">
        {monthEvents.length ? (
          monthEvents.map((event) => (
            <div
              key={event.id}
              className="rounded-2xl border border-border/60 bg-background/55 px-3 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        background: "var(--season-primary)",
                      }}
                    />
                    <p className="truncate text-sm font-medium text-foreground/92">
                      {event.title}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {format(new Date(event.date), "EEE, MMM dd, yyyy")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 shrink-0 rounded-lg px-2 text-xs hover:bg-destructive/10 hover:text-destructive text-muted-foreground shadow-none"
                  onClick={() => removeEvent(event.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-border/60 bg-background/45 p-3 text-sm text-muted-foreground">
            No events for this month yet. Add one and its date will light up in the calendar.
          </p>
        )}
      </div>
    </section>
  );

  const calendarSidebar = (
    <>
      {calendarGridSection}
      {eventsSection}
      {rangeSelectorSection}
      {holidaysSection}
    </>
  );

  return (
    <div className="space-y-6" style={seasonalStyle}>
      <header className="editorial-card paper-panel flex flex-wrap items-end justify-between gap-4 p-4 sm:p-6">
        <div className="max-w-2xl">
          <p className="meta-label">A Curated Issue of Time</p>
          <h1 className="serif-display mt-2 text-2xl leading-tight font-semibold sm:text-5xl">
            Time kept like a quiet gallery.
          </h1>
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button
            variant="outline"
            className="rounded-full border-border/60 bg-background/60 text-xs sm:text-sm shadow-none"
            onClick={() => setDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Event
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(28rem,1.2fr)] 2xl:grid-cols-[minmax(0,0.8fr)_minmax(32rem,1.2fr)]">
        <main className="grid min-w-0 gap-5">
          <div
            className="relative cursor-pointer [perspective:2000px]"
            onClick={() => setIsFlipped((prev) => !prev)}
          >
            <div
              className="relative w-full transition-transform duration-700 [transform-style:preserve-3d]"
              style={{
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              <div className="w-full backface-hidden">
                <EditorialHero month={monthData} direction={monthDirection} />
              </div>
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-10 text-center backface-hidden rounded-2xl overflow-hidden"
                style={{
                  transform: "rotateY(180deg)",
                  backgroundColor: "color-mix(in oklab, var(--season-surface) 30%, var(--background))",
                  boxShadow: "inset 0 0 0 1px var(--season-range)",
                }}
              >
                <div
                  className="absolute inset-0 opacity-[0.08] dark:opacity-[0.15]"
                  style={{
                    background: `radial-gradient(circle at center, var(--season-primary) 0%, transparent 70%)`,
                  }}
                />
                <h3 className="serif-display text-2xl sm:text-4xl font-semibold mb-3 sm:mb-6 z-10 capitalize" style={{ color: "var(--season-primary)" }}>
                  {monthData.mood}
                </h3>
                <p className="text-base sm:text-xl italic leading-relaxed z-10 max-w-md text-foreground/90">
                  "{monthData.note}"
                </p>
                <p className="mt-4 sm:mt-8 text-xs sm:text-sm font-medium uppercase tracking-widest z-10 opacity-80" style={{ color: "var(--season-secondary)" }}>
                  — {monthData.theme} —
                </p>
              </div>
            </div>
          </div>
          <div className="grid gap-5 xl:hidden">
            {calendarGridSection}
            {eventsSection}
            {rangeSelectorSection}
            {holidaysSection}
          </div>
          {hasSpeechSupport && (
            <div className="flex items-center justify-end px-1 -mb-2">
              <Button
                variant={isListening ? "default" : "outline"}
                size="sm"
                className={`rounded-full transition-all shadow-none ${isListening ? "bg-red-500/90 hover:bg-red-600 text-white border-transparent animate-pulse" : "bg-background/60"}`}
                onClick={toggleListening}
              >
                <Mic className="mr-2 h-4 w-4" />
                {isListening ? "Listening..." : "Dictate Note"}
              </Button>
            </div>
          )}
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

        <aside className="hidden min-w-[28rem] h-fit gap-5 xl:grid xl:sticky xl:top-6 2xl:min-w-[32rem]">
          {calendarSidebar}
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
