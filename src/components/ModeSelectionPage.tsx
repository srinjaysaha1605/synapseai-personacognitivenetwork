import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Persona, PersonaID } from '../types';
import { PersonaIcon } from './PersonaIcon';
import { ChevronUp, ChevronDown, ArrowRight, Plus } from 'lucide-react';

interface ModeSelectionPageProps {
  personas: Persona[];
  activePersonaId: PersonaID;
  onSelectMode: (id: PersonaID) => void;
  onCreateMode: () => void;
}

export const ModeSelectionPage: React.FC<ModeSelectionPageProps> = ({
  personas,
  activePersonaId,
  onSelectMode,
  onCreateMode,
}) => {
  const initialIndex = Math.max(
    0,
    personas.findIndex((p) => p.id === activePersonaId)
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(1);
  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const count = personas.length;
  const safeIndex = ((activeIndex % count) + count) % count;
  const currentPersona = personas[safeIndex];
  const prevIndex = (safeIndex - 1 + count) % count;
  const nextIndex = (safeIndex + 1) % count;
  const prevPersona = personas[prevIndex];
  const nextPersona = personas[nextIndex];

  const step = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  // Sync keyboard controls for vertical carousel navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'Enter' && currentPersona) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') {
          onSelectMode(currentPersona.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, currentPersona, onSelectMode]);

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const now = Date.now();
    if (now - wheelLockRef.current < 360) return;
    if (Math.abs(e.deltaY) < 18) return;
    wheelLockRef.current = now;
    step(e.deltaY > 0 ? 1 : -1);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartYRef.current === null) return;
    const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;
    touchStartYRef.current = null;
    if (Math.abs(deltaY) < 36) return;
    step(deltaY > 0 ? 1 : -1);
  };

  if (!currentPersona) return null;

  return (
    <section
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[100dvh] w-full bg-[#040407] cyber-grid-bg overflow-hidden flex items-center justify-center select-none"
    >
      {/* Dynamic full-bleed ambient glow matching active mode icon color */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(${currentPersona.accentRgb}, 0.22) 0%, rgba(${currentPersona.accentRgb}, 0.05) 36%, transparent 68%)`,
        }}
      />

      {/* Top/Bottom vertical depth fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-32 bg-gradient-to-b from-[#040407] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#040407] to-transparent z-10"
      />

      {/* Vertical Carousel Stage */}
      <div className="relative z-20 w-full max-w-5xl mx-auto h-full flex flex-col items-center justify-between pt-20 pb-10 px-6 sm:px-14">
        {/* Previous mode peek (top) */}
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={`Previous mode: ${prevPersona.name}`}
          className="group flex flex-col items-center gap-2 opacity-30 hover:opacity-75 transition-all duration-200 cursor-pointer pt-2"
        >
          <ChevronUp className="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:-translate-y-0.5 transition-all" />
          <div className="flex items-center gap-3 scale-90">
            <PersonaIcon
              name={prevPersona.iconName}
              size={28}
              color={prevPersona.accentColor}
            />
            <span className="font-display text-sm sm:text-base tracking-[0.16em] uppercase text-zinc-300">
              {prevPersona.name}
            </span>
          </div>
        </button>

        {/* Active Center Mode Spotlight */}
        <div className="relative w-full max-w-2xl flex items-center justify-center my-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPersona.id}
              custom={direction}
              initial={{ opacity: 0, y: direction > 0 ? 48 : -48, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: direction > 0 ? -48 : 48, scale: 0.94 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex flex-col items-center text-center px-4"
            >
              {/* Index counter */}
              <div className="font-mono text-xs tracking-[0.28em] text-zinc-500 mb-6">
                {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </div>

              {/* Hero Colored react-icon with halo glow */}
              <div className="relative mb-7 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute w-44 h-44 rounded-full border opacity-20 transition-colors duration-300"
                  style={{ borderColor: currentPersona.accentColor }}
                />
                <div
                  aria-hidden="true"
                  className="absolute w-32 h-32 rounded-full opacity-25 blur-2xl"
                  style={{ backgroundColor: currentPersona.accentColor }}
                />
                <PersonaIcon
                  name={currentPersona.iconName}
                  size={108}
                  color={currentPersona.accentColor}
                  glow
                  className="relative transition-transform duration-300 hover:scale-105"
                />
              </div>

              {/* Dynamic Robotic Title */}
              <h1
                className="font-display text-[clamp(2rem,5vw,3.6rem)] font-bold uppercase tracking-[0.08em] leading-[1.06] text-white"
                style={{
                  textShadow: `0 0 32px rgba(${currentPersona.accentRgb}, 0.35)`,
                }}
              >
                {currentPersona.name}
              </h1>

              {/* Concise tagline & description */}
              <p
                className="mt-3 text-sm sm:text-base font-medium tracking-[0.08em] uppercase"
                style={{ color: currentPersona.accentColor }}
              >
                {currentPersona.tagline}
              </p>

              <p className="mt-3.5 text-sm sm:text-[15px] text-zinc-400 max-w-md leading-relaxed">
                {currentPersona.description}
              </p>

              {/* Sharp robotic Enter button */}
              <button
                type="button"
                onClick={() => onSelectMode(currentPersona.id)}
                className="group mt-8 px-8 py-3.5 clip-cut font-display text-xs sm:text-[13px] font-bold tracking-[0.22em] uppercase text-black transition-all duration-150 cursor-pointer inline-flex items-center gap-3 hover:brightness-110 active:scale-[0.98]"
                style={{
                  backgroundColor: currentPersona.accentColor,
                  boxShadow: `0 0 28px rgba(${currentPersona.accentRgb}, 0.45)`,
                }}
              >
                <span>Enter Mode</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Next mode peek (bottom) */}
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={`Next mode: ${nextPersona.name}`}
          className="group flex flex-col items-center gap-2 opacity-30 hover:opacity-75 transition-all duration-200 cursor-pointer pb-2"
        >
          <div className="flex items-center gap-3 scale-90">
            <PersonaIcon
              name={nextPersona.iconName}
              size={28}
              color={nextPersona.accentColor}
            />
            <span className="font-display text-sm sm:text-base tracking-[0.16em] uppercase text-zinc-300">
              {nextPersona.name}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-white group-hover:translate-y-0.5 transition-all" />
        </button>
      </div>

      {/* Right vertical index rail */}
      <div
        aria-label="Mode selector rail"
        className="hidden sm:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        {personas.map((p, idx) => {
          const isActive = idx === safeIndex;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setDirection(idx >= safeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              aria-label={`Jump to ${p.name}`}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`font-mono text-[10px] tracking-widest transition-opacity duration-150 ${
                  isActive
                    ? 'opacity-100 text-white'
                    : 'opacity-0 group-hover:opacity-80 text-zinc-400'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span
                className="block transition-all duration-200"
                style={{
                  width: isActive ? '26px' : '10px',
                  height: '2px',
                  backgroundColor: isActive ? p.accentColor : 'rgba(255,255,255,0.22)',
                  boxShadow: isActive ? `0 0 10px ${p.accentColor}` : 'none',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Quiet bottom-left custom mode button */}
      <button
        type="button"
        onClick={onCreateMode}
        className="fixed bottom-6 left-5 sm:left-8 z-30 inline-flex items-center gap-2 text-[11px] font-display tracking-[0.18em] uppercase text-zinc-500 hover:text-white transition-colors cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>New</span>
      </button>
    </section>
  );
};
