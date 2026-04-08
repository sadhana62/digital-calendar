"use client";

import { Archive, CalendarPlus2, Clock3, Grid3X3, Layers, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { CalendarView } from "@/types/calendar";

type LeftSidebarProps = {
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onAddEvent: () => void;
};

const views: { value: CalendarView; label: string; icon: typeof Grid3X3 }[] = [
  { value: "month", label: "Month", icon: Grid3X3 },
  { value: "week", label: "Week", icon: Layers },
  { value: "day", label: "Day", icon: Clock3 },
  { value: "year", label: "Year", icon: Archive },
];

export function LeftSidebar({ view, onViewChange, onAddEvent }: LeftSidebarProps) {
  return (
    <aside className="editorial-card paper-panel h-fit p-4 sm:p-5 xl:sticky xl:top-6">
      <p className="meta-label">Mode</p>
      <h2 className="serif-display mt-2 text-2xl font-semibold">Curated Time</h2>

      <ToggleGroup
        type="single"
        value={view}
        onValueChange={(value) => {
          if (value) {
            onViewChange(value as CalendarView);
          }
        }}
        orientation="vertical"
        spacing={1}
        className="mt-5 w-full"
      >
        {views.map((item) => {
          const Icon = item.icon;
          return (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              aria-label={`Switch to ${item.label} view`}
              className="w-full justify-start rounded-xl px-3 py-2"
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>

      <Button
        onClick={onAddEvent}
        className="mt-5 w-full rounded-xl py-5 text-sm"
      >
        <CalendarPlus2 className="h-4 w-4" />
        Add Event
      </Button>

      <div className="mt-5 space-y-2 rounded-2xl border border-border/70 bg-background/55 p-3">
        <p className="meta-label">Archive Controls</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ListChecks className="h-4 w-4" />
          Pin only meaningful entries
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Archive className="h-4 w-4" />
          Monthly snapshots auto-saved
        </div>
      </div>
    </aside>
  );
}
