"use client";

import { format, isAfter, isBefore, isSameDay, isSameMonth, isToday } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CalendarEvent, DateRange, SavedRange } from "@/types/calendar";
import {
  WEEKDAY_LABELS,
  buildMonthCells,
  normalizeRange,
  toDateKey,
} from "@/lib/calendar-utils";
import { cn } from "@/lib/utils";

type CalendarGridProps = {
  monthCursor: Date;
  direction: 1 | -1;
  range: DateRange;
  savedRanges: SavedRange[];
  events: CalendarEvent[];
  holidayDates: Set<string>;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onDayClick: (day: Date) => void;
};

export function CalendarGrid({
  monthCursor,
  direction,
  range,
  savedRanges,
  events,
  holidayDates,
  onPrevMonth,
  onNextMonth,
  onToday,
  onDayClick,
}: CalendarGridProps) {
  const normalized = normalizeRange(range);
  const cells = buildMonthCells(monthCursor);

  return (
    <section className="editorial-card paper-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <p className="meta-label">Calendar</p>
          <h3 className="serif-display mt-1 text-xl font-semibold sm:text-2xl">
            {format(monthCursor, "MMMM yyyy")}
          </h3>
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button size="icon-sm" variant="outline" className="rounded-full" onClick={onPrevMonth}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full px-3 text-xs sm:px-4 sm:text-sm"
            onClick={onToday}
          >
            Today
          </Button>
          <Button size="icon-sm" variant="outline" className="rounded-full" onClick={onNextMonth}>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={format(monthCursor, "yyyy-MM")}
          initial={{
            opacity: 0,
            y: direction > 0 ? 28 : -28,
            rotateX: direction > 0 ? -8 : 8,
            scale: 0.992,
          }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          exit={{
            opacity: 0,
            y: direction > 0 ? -24 : 24,
            rotateX: direction > 0 ? 6 : -6,
            scale: 0.992,
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: direction > 0 ? "50% 0%" : "50% 100%" }}
        >
          <div className="mt-4 grid grid-cols-7 gap-1 text-center sm:gap-2">
            {WEEKDAY_LABELS.map((label) => (
              <div key={label} className="meta-label py-1">
                <span className="sm:hidden">{label.slice(0, 1)}</span>
                <span className="hidden sm:inline">{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-0">
            {cells.map((day) => {
              const dayKey = toDateKey(day);
              const isOutside = !isSameMonth(day, monthCursor);
              const isStart = normalized.start ? isSameDay(day, normalized.start) : false;
              const isEnd = normalized.end ? isSameDay(day, normalized.end) : false;
              const isWithin =
                normalized.start &&
                normalized.end &&
                day > normalized.start &&
                day < normalized.end;
              const isSingle = isStart && isEnd;
              const hasEvent = events.some((event) => event.date === dayKey);
              const hasHoliday = holidayDates.has(dayKey);
              const inSavedRange = savedRanges.some((saved) => {
                const parsed = normalizeRange(saved);
                if (!parsed.start || !parsed.end) {
                  return false;
                }
                return (
                  isSameDay(day, parsed.start) ||
                  isSameDay(day, parsed.end) ||
                  (isAfter(day, parsed.start) && isBefore(day, parsed.end))
                );
              });

              return (
                <button
                  key={dayKey}
                  type="button"
                  onClick={() => onDayClick(day)}
                  className={cn(
                    "calendar-cell m-[1px] h-[4.3rem] min-w-0 flex-col items-start justify-between overflow-hidden border border-transparent px-1.5 py-1.5 text-left sm:m-[3px] sm:h-[6rem] sm:px-2.5 sm:py-2",
                    isOutside && "calendar-outside",
                    isToday(day) && "calendar-today-ring",
                    inSavedRange && "bg-range/40",
                    isWithin && "range-fill m-0 rounded-none border-y border-border/20",
                    isStart &&
                      !isSingle &&
                      "range-fill m-0 rounded-r-sm rounded-l-2xl border-y border-l border-border/30",
                    isEnd &&
                      !isSingle &&
                      "range-fill m-0 rounded-l-sm rounded-r-2xl border-y border-r border-border/30",
                    isSingle && "range-fill rounded-2xl",
                    (isStart || isEnd || isSingle) &&
                      "border-foreground/10 shadow-[0_8px_16px_rgba(0,0,0,0.06)]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-medium sm:h-8 sm:w-8 sm:text-sm",
                      (isStart || isEnd || isSingle) && "bg-primary text-primary-foreground"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="hidden text-[10px] text-muted-foreground sm:inline sm:text-xs">
                      {isStart && !isSingle
                        ? "Start"
                        : isEnd && !isSingle
                          ? "End"
                          : isWithin
                            ? "Range"
                            : isToday(day)
                              ? "Today"
                              : ""}
                    </span>
                    <div className="flex items-center gap-1">
                      {hasHoliday ? <span className="h-1.5 w-1.5 rounded-full bg-primary" /> : null}
                      {hasEvent ? <span className="event-dot h-1.5 w-1.5 rounded-full" /> : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap gap-2">
        <Badge variant="outline" className="rounded-full border-border/60 bg-background/50 px-3 py-1 text-[11px]">
          Start - In Range - End
        </Badge>
        <Badge variant="outline" className="rounded-full border-border/60 bg-background/50 px-3 py-1 text-[11px]">
          Click start, click end, click again to restart
        </Badge>
      </div>
    </section>
  );
}
