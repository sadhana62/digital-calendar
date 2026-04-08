"use client";

import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import type { EditorialMonth } from "@/types/calendar";

type MoodboardStripProps = {
  month: EditorialMonth;
  selectedDates: Date[];
  rangeCaption: string;
};

export function MoodboardStrip({
  month,
  selectedDates,
  rangeCaption,
}: MoodboardStripProps) {
  const hasRange = selectedDates.length > 0;
  const rangeLabel = hasRange
    ? selectedDates.length === 1
      ? format(selectedDates[0], "MMM dd, yyyy")
      : `${format(selectedDates[0], "MMM dd")} - ${format(
          selectedDates[selectedDates.length - 1],
          "MMM dd"
        )}`
    : "Select a day range to reveal a visual story";

  return (
    <section className="editorial-card paper-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="meta-label">Visual Memory Layer</p>
          <h3 className="serif-display mt-1 text-2xl font-semibold">Moodboard</h3>
        </div>
        <Badge variant="outline" className="rounded-full border-border/60 bg-background/45 px-3 py-1">
          {rangeLabel}
        </Badge>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {month.moodboard.slice(0, 3).map((item) => (
          <article
            key={item.id}
            className={`group relative min-h-[140px] overflow-hidden rounded-2xl border border-border/55 bg-gradient-to-br ${item.gradient} p-4 transition-transform duration-300 hover:-translate-y-0.5`}
          >
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.45)_100%)]" />
            <div className="relative z-10 mt-12 text-white">
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-white/80">{item.subtitle}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-2xl border border-border/60 bg-background/50 p-4">
          <p className="meta-label">Selected Range Story</p>
          <p className="mt-2 text-base leading-7 text-foreground">
            {hasRange ? rangeCaption : "A small interval for making, reflecting, and quiet progress."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {month.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="rounded-full bg-secondary/70 px-3 py-1">
                {tag}
              </Badge>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-border/60 bg-background/50 p-4">
          <p className="meta-label">Personal Artifacts</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {month.artifacts.slice(0, 4).map((artifact) => (
              <span
                key={artifact}
                className="rounded-full border border-border/60 bg-paper/70 px-3 py-1 text-xs text-muted-foreground"
              >
                {artifact}
              </span>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
