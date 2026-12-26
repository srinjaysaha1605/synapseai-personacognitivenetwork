import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GiRobotGolem } from 'react-icons/gi';

interface LandingHeroProps {
  onChooseMode: () => void;
  onOpenGuide: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onChooseMode,
  onOpenGuide,
}) => {
  return (
    <section className="relative min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 sm:px-10 pt-20 pb-12 overflow-hidden bg-[#040407] cyber-grid-bg">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(168,85,247,0.18),transparent_52%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#040407] to-transparent"
      />

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mb-7 relative flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="absolute w-24 h-24 rounded-full bg-purple-600/20 blur-2xl"
          />
          <span
            className="relative text-purple-300 inline-flex"
            style={{ filter: 'drop-shadow(0 0 18px rgba(168,85,247,0.55))' }}
          >
            <GiRobotGolem size={64} />
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[clamp(2.2rem,5.8vw,4.5rem)] font-bold uppercase tracking-[0.06em] text-white leading-[1.06]"
          style={{ textShadow: '0 0 40px rgba(168,85,247,0.22)' }}
        >
          Sharper thinking on demand
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 text-sm sm:text-base text-zinc-400 max-w-lg leading-relaxed tracking-wide"
        >
          Scroll through specialized thinking modes. Challenge ideas, ask better questions, check facts, or map your next move.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-wrap items-center justify-center gap-5"
        >
          <button
            type="button"
            onClick={onChooseMode}
            className="group px-8 py-3.5 clip-cut bg-white hover:bg-purple-200 text-black font-display text-xs sm:text-[13px] font-bold tracking-[0.2em] uppercase transition-all duration-150 cursor-pointer inline-flex items-center gap-3 whitespace-nowrap shadow-[0_0_28px_rgba(255,255,255,0.16)]"
          >
            <span>Choose Mode</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="text-xs font-display tracking-[0.18em] uppercase text-zinc-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Guide
          </button>
        </motion.div>
      </div>
    </section>
  );
};
