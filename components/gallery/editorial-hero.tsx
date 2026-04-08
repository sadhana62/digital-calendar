"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { EditorialMonth } from "@/types/calendar";

type EditorialHeroProps = {
  month: EditorialMonth;
  direction: 1 | -1;
};

export function EditorialHero({ month, direction }: EditorialHeroProps) {
  return (
    <section className="editorial-card overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={month.month}
          initial={{
            opacity: 0,
            y: direction > 0 ? 32 : -32,
            rotateX: direction > 0 ? -10 : 10,
            scale: 0.985,
          }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          exit={{
            opacity: 0,
            y: direction > 0 ? -28 : 28,
            rotateX: direction > 0 ? 8 : -8,
            scale: 0.985,
          }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: direction > 0 ? "50% 0%" : "50% 100%" }}
          className={`relative min-h-[300px] bg-gradient-to-br ${month.heroGradient} p-4 sm:min-h-[450px] sm:p-10`}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.6),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.3),transparent_24%),radial-gradient(circle_at_50%_100%,rgba(0,0,0,0.22),transparent_32%)]" />
          <div className={`absolute inset-0 ${month.heroTint}`} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(0,0,0,0.55)_100%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between text-white">
            <p className="text-sm font-medium text-white/85">{month.issue}</p>

            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <h1 className="serif-display text-3xl leading-[1.05] font-semibold sm:text-6xl">
                {month.title}
              </h1>
              <p className="max-w-xl text-sm leading-6 text-white/85 sm:text-lg sm:leading-7">
                {month.description}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
