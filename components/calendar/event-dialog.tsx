"use client";

import * as React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EventType } from "@/types/calendar";

function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

type EventDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate: string;
  onSubmit: (payload: { title: string; date: string; type: EventType }) => void;
};

export function EventDialog({
  open,
  onOpenChange,
  defaultDate,
  onSubmit,
}: EventDialogProps) {
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState(defaultDate);

  React.useEffect(() => {
    if (open) {
      setDate(defaultDate);
    }
  }, [defaultDate, open]);

  function handleSave(e?: React.FormEvent) {
    if (e) {
      e.preventDefault();
    }
    if (!title.trim() || !date) {
      return;
    }

    onSubmit({ title: title.trim(), date, type: "studio" as EventType });
    setTitle("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-border/60 bg-popover/95 p-0 backdrop-blur-sm">
        <form onSubmit={handleSave}>
        <DialogHeader className="p-5 pb-2">
          <DialogTitle className="serif-display text-2xl">Add Event</DialogTitle>
          <DialogDescription>
            Mark a meaningful moment in your visual archive.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 px-5 pb-5">
          <div className="grid gap-2">
            <label className="meta-label">Title</label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="holiday, tour etc"
              className="h-10 rounded-xl border-border/70 bg-background/60"
            />
          </div>
          <div className="grid gap-2">
            <label className="meta-label">Date</label>
            <Input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-10 rounded-xl border-border/70 bg-background/60"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {date ? `Event date: ${format(new Date(date), "EEEE, MMM dd")}` : "Choose a date"}
          </p>
        </div>
        <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:space-x-0 rounded-b-2xl border-t border-border/60 bg-muted/40 p-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="shadow-none">
            Cancel
          </Button>
          <Button type="submit" className="shadow-none">Save event</Button>
        </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
