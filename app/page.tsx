import { AppShell } from "@/components/layout/app-shell";
import { CuratedTimeApp } from "@/components/calendar/curated-time-app";

export default function Home() {
  const initialDate = new Date().toISOString();

  return (
    <AppShell>
      <CuratedTimeApp initialDate={initialDate} />
    </AppShell>
  );
}
