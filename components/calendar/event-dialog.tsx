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
  const [type, setType] = React.useState<EventType>("studio");

  React.useEffect(() => {
    if (open) {
      setDate(defaultDate);
    }
  }, [defaultDate, open]);

  function handleSave() {
    if (!title.trim() || !date) {
      return;
    }

    onSubmit({ title: title.trim(), date, type });
    setTitle("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-border/60 bg-popover/95 p-0 backdrop-blur-sm">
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
              placeholder="Studio review after dusk"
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
          <div className="grid gap-2">
            <label className="meta-label">Type</label>
            <select
              value={type}
              onChange={(event) => setType(event.target.value as EventType)}
              className="h-10 rounded-xl border border-border/70 bg-background/60 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <option value="studio">Studio</option>
              <option value="ritual">Ritual</option>
              <option value="review">Review</option>
              <option value="personal">Personal</option>
            </select>
          </div>
          <p className="text-xs text-muted-foreground">
            {date ? `Event date: ${format(new Date(date), "EEEE, MMM dd")}` : "Choose a date"}
          </p>
        </div>
        <DialogFooter className="rounded-b-2xl border-border/60 bg-muted/40">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save event</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
