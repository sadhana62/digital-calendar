export type CalendarView = "month" | "week" | "day" | "year";

export type DateRange = {
  start: string | null;
  end: string | null;
};

export type SavedRange = {
  start: string;
  end: string;
  id: string;
  createdAt: string;
};

export type StickyTone = "linen" | "sage" | "sky" | "peach" | "lilac";

export type StickyNote = {
  id: string;
  text: string;
  tone: StickyTone;
  createdAt: string;
  updatedAt: string;
};

export type EventType = "studio" | "ritual" | "review" | "personal";

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  type: EventType;
};

export type MoodCard = {
  id: string;
  title: string;
  subtitle: string;
  gradient: string;
};

export type EditorialMonth = {
  month: number;
  issue: string;
  title: string;
  description: string;
  heroGradient: string;
  heroTint: string;
  tags: string[];
  moodboard: MoodCard[];
  artifacts: string[];
  rangeCaption: string;
  palette: {
    surface: string;
    range: string;
    ink: string;
  };
};
