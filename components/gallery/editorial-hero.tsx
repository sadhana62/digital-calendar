"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EDITORIAL_MONTHS } from "@/data/editorial-content";
import { warmHeroImage } from "@/lib/hero-image-cache";
import type { EditorialMonth } from "@/types/calendar";

type EditorialHeroProps = {
  month: EditorialMonth;
  direction: 1 | -1;
};

type HeroFrame = {
  month: number;
  issue: string;
  src: string | null;
};

export function EditorialHero({ month, direction }: EditorialHeroProps) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const [currentFrame, setCurrentFrame] = React.useState<HeroFrame>({
    month: month.month,
    issue: month.issue,
    src: month.heroImage ?? null,
  });
  const [previousFrame, setPreviousFrame] = React.useState<HeroFrame | null>(null);

  React.useEffect(() => {
    EDITORIAL_MONTHS.forEach((entry) => {
      if (!entry.heroImage) {
        return;
      }
      void warmHeroImage(entry.heroImage);
    });
  }, []);

  React.useEffect(() => {
    setImageFailed(false);

    if (currentFrame.month === month.month && currentFrame.src === (month.heroImage ?? null)) {
      return;
    }

    if (!month.heroImage) {
      setPreviousFrame(currentFrame.src ? currentFrame : null);
      setCurrentFrame({
        month: month.month,
        issue: month.issue,
        src: null,
      });
      return;
    }

    const nextSrc = month.heroImage;
    let cancelled = false;

    const commitNextImage = () => {
      if (cancelled) {
        return;
      }
      setPreviousFrame(currentFrame.src ? currentFrame : null);
      setCurrentFrame({
        month: month.month,
        issue: month.issue,
        src: nextSrc,
      });
    };

    void warmHeroImage(nextSrc)
      .then(() => {
        commitNextImage();
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        setImageFailed(true);
        setPreviousFrame(currentFrame.src ? currentFrame : null);
        setCurrentFrame({
          month: month.month,
          issue: month.issue,
          src: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [currentFrame, month.heroImage, month.issue, month.month]);

  React.useEffect(() => {
    if (!previousFrame) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setPreviousFrame((frame) =>
        frame?.month === currentFrame.month && frame?.src === currentFrame.src ? null : null
      );
    }, 520);

    return () => window.clearTimeout(timeoutId);
  }, [currentFrame, previousFrame]);

  return (
    <section className="editorial-card flex flex-col min-h-[300px] overflow-hidden sm:min-h-[450px] xl:h-[620px]">
      <div className="relative flex-1 w-full overflow-hidden bg-neutral-950">
        <AnimatePresence initial={false}>
          {previousFrame?.src ? (
            <motion.div
              key={`previous-${previousFrame.month}-${previousFrame.src}`}
              initial={{ opacity: 1, scale: 1, x: 0 }}
              animate={{
                opacity: 0,
                scale: 1.035,
                x: direction > 0 ? 36 : -36,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${previousFrame.src}")` }}
              aria-hidden="true"
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {currentFrame.src && !imageFailed ? (
            <motion.div
              key={`current-${currentFrame.month}-${currentFrame.src}`}
              initial={{
                opacity: 0,
                scale: 1.03,
                x: direction > 0 ? -28 : 28,
              }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${currentFrame.src}")` }}
              role="img"
              aria-label={`${currentFrame.issue} cover`}
            />
          ) : null}
        </AnimatePresence>

        {!currentFrame.src && !imageFailed ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          />
        ) : null}
      </div>
    </section>
  );
}
