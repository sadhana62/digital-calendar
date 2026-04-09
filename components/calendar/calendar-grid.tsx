"use client";

import * as React from "react";
import { format, isAfter, isBefore, isSameDay, isSameMonth, isToday } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MousePointerClick, SmilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
  holidayLookup: Map<string, string>;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onDayClick: (day: Date) => void;
  onEventMove: (eventId: string, nextDate: string) => void;
};

export function CalendarGrid({
  monthCursor,
  direction,
  range,
  savedRanges,
  events,
  holidayDates,
  holidayLookup,
  onPrevMonth,
  onNextMonth,
  onToday,
  onDayClick,
  onEventMove,
}: CalendarGridProps) {
  const normalized = normalizeRange(range);
  const cells = buildMonthCells(monthCursor);
  const cellHeightClass = "h-[4.3rem] sm:h-[6rem]";

  return (
    <section className="editorial-card paper-panel p-4 sm:p-5 xl:h-[620px] xl:overflow-y-auto">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <p className="meta-label">Calendar</p>
          <h3 className="serif-display mt-1 text-xl font-semibold sm:text-2xl">
            {format(monthCursor, "MMMM yyyy")}
          </h3>
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <Button size="icon-sm" variant="outline" className="rounded-full shadow-none" onClick={onPrevMonth}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full px-3 text-xs sm:px-4 sm:text-sm shadow-none"
            onClick={onToday}
          >
            Today
          </Button>
          <Button size="icon-sm" variant="outline" className="rounded-full shadow-none" onClick={onNextMonth}>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={format(monthCursor, "yyyy-MM")}
          initial={{
            opacity: 0,
            x: direction > 0 ? -64 : 64,
          }}
          animate={{ opacity: 1, x: 0 }}
          exit={{
            opacity: 0,
            x: direction > 0 ? 64 : -64,
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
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
              const dayEvents = events.filter((event) => event.date === dayKey);
              const eventCount = dayEvents.length;
              const hasEvent = eventCount > 0;
              const heat = Math.min(eventCount, 5);
              const hasHoliday = holidayDates.has(dayKey);
              const holidayName = holidayLookup.get(dayKey);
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
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    const eventId = event.dataTransfer.getData("text/calendar-event-id");
                    if (eventId) {
                      onEventMove(eventId, dayKey);
                    }
                  }}
                  className={cn(
                    "calendar-cell group m-[1px] min-w-0 flex flex-col items-start justify-between overflow-hidden px-1.5 py-1.5 text-left sm:m-[3px] sm:px-2.5 sm:py-2 rounded-xl transition-all duration-200",
                    cellHeightClass,
                    isOutside && "calendar-outside",
                    (isStart || isEnd || isSingle || isWithin || inSavedRange) &&
                      "overflow-visible",
                    isWithin && !isStart && !isEnd && "bg-[color:var(--season-range)]/60 rounded-sm sm:rounded-md",
                    isStart && !isSingle && "bg-[color:var(--season-range)]/60 rounded-r-sm sm:rounded-r-md",
                    isEnd && !isSingle && "bg-[color:var(--season-range)]/60 rounded-l-sm sm:rounded-l-md",
                    isSingle && "bg-[color:var(--season-range)]/60"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <div className="relative">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-medium ring-1 ring-transparent transition-all duration-200 sm:h-9 sm:w-9 sm:text-sm",
                          !(isStart || isEnd || isSingle) &&
                            "group-hover:bg-background/78 group-hover:ring-foreground/16 group-focus-visible:bg-background/82 group-focus-visible:ring-foreground/28",
                          (isStart || isEnd || isSingle) &&
                            "bg-[color:var(--season-primary)] text-[color:var(--background)] shadow-md -translate-y-0.5",
                          isWithin && !isStart && !isEnd && !isSingle &&
                            "text-foreground font-semibold",
                          inSavedRange &&
                            !isWithin &&
                            !isStart &&
                            !isEnd &&
                            !isSingle &&
                            "bg-background",
                          isToday(day) &&
                            !isWithin &&
                            !isStart &&
                            !isEnd &&
                            !isSingle &&
                            "bg-primary/12 text-primary ring-primary/30"
                        )}
                      >
                        {format(day, "d")}
                      </span>
                      {hasHoliday && holidayName ? (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-background/95 text-[color:var(--season-primary)]"
                                onClick={(event) => event.stopPropagation()}
                              >
                                <SmilePlus className="h-2.5 w-2.5" />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" sideOffset={8}>
                              {holidayName}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : null}
                    </div>
                    {eventCount > 1 && !isOutside ? (
                      <span className="hidden rounded-full bg-background/70 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
                        {eventCount}x
                      </span>
                    ) : null}
                  </div>
                  {dayEvents[0] && !isOutside ? (
                    <span
                      draggable
                      onClick={(event) => event.stopPropagation()}
                      onDragStart={(event) => {
                        event.stopPropagation();
                        event.dataTransfer.setData("text/calendar-event-id", dayEvents[0].id);
                      }}
                      className="hidden max-w-full truncate rounded-md border border-border/60 bg-background/85 px-1.5 py-0.5 text-[10px] text-foreground/90 sm:inline"
                      title="Drag to another date to reschedule"
                    >
                      {dayEvents[0].title}
                    </span>
                  ) : (
                    <span className="hidden text-[10px] text-muted-foreground/70 sm:inline">&nbsp;</span>
                  )}
                  <div className="flex w-full items-center justify-end gap-1">
                    <div className="flex items-center gap-1">
                      {isToday(day) && !isWithin && !isStart && !isEnd && !isSingle ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
                      ) : null}
                      {hasEvent ? (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: "var(--season-primary)" }}
                        />
                      ) : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 rounded-2xl bg-background/45 px-4 py-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-background/75 p-2 text-muted-foreground">
            <MousePointerClick className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground/90">Select a date range</p>
            <p className="text-xs leading-5 text-muted-foreground">
              Click once for the start, click again for the end, then choose any new day to begin a fresh range.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
