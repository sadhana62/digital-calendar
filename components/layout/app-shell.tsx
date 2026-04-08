import { cn } from "@/lib/utils";

export function AppShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <main
      className={cn(
        "editorial-shell px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-8",
        className
      )}
    >
      <div className="mx-auto w-full max-w-[1800px]">{children}</div>
    </main>
  );
}
