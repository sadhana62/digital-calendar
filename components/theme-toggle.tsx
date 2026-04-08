"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/components/providers/mounted";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted ? resolvedTheme !== "light" : true;

  return (
    <div className="inline-flex rounded-full border border-border/70 bg-card/75 p-1 backdrop-blur-sm">
      <Button
        variant="ghost"
        size="icon-sm"
        className={`rounded-full transition-colors ${!isDark ? "bg-secondary text-foreground hover:bg-secondary/85" : "text-muted-foreground hover:text-foreground"}`}
        onClick={() => setTheme("light")}
        aria-label="Switch to light theme"
      >
        <Sun className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={`rounded-full transition-colors ${isDark ? "bg-secondary text-foreground hover:bg-secondary/85" : "text-muted-foreground hover:text-foreground"}`}
        onClick={() => setTheme("dark")}
        aria-label="Switch to dark theme"
      >
        <Moon className="h-4 w-4" />
      </Button>
    </div>
  );
}
