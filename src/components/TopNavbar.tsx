import React from 'react';
import { AppView } from '../types';
import {
  Home,
  LayoutGrid,
  BookOpen,
  History,
  Play,
} from 'lucide-react';

interface TopNavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenGuide: () => void;
  onOpenHistory: () => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
  sessionCount: number;
}

interface NavIconButtonProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const NavIconButton: React.FC<NavIconButtonProps> = ({
  label,
  active = false,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-pressed={active}
    className={`group relative flex items-center justify-center w-9 h-9 transition-all duration-150 cursor-pointer shrink-0 ${
      active ? 'text-white' : 'text-zinc-400 hover:text-white'
    }`}
  >
    <span className="transition-transform duration-150 group-hover:scale-110">
      {children}
    </span>
    {active && (
      <span
        aria-hidden="true"
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-3.5 h-[1.5px] bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
      />
    )}
    <span
      role="tooltip"
      className="pointer-events-none absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-zinc-950/95 border border-white/15 text-[10px] font-display tracking-widest uppercase text-zinc-100 whitespace-nowrap opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 shadow-xl z-50 clip-cut-sm"
    >
      {label}
    </span>
  </button>
);

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeView,
  onNavigate,
  onOpenGuide,
  onOpenHistory,
  onPrimaryAction,
  primaryActionLabel,
  sessionCount,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 px-5 sm:px-8 flex items-center justify-between bg-gradient-to-b from-[#040407]/90 via-[#040407]/45 to-transparent pointer-events-none">
      {/* Left Zone: Robotic Wordmark */}
      <div className="flex items-center pointer-events-auto">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-sm sm:text-[15px] font-bold tracking-[0.22em] uppercase text-white/95 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          SYNAPSE
        </button>
      </div>

      {/* Center Zone: Reference-inspired transparent outline icon guide */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex items-center gap-0.5 sm:gap-2"
      >
        <NavIconButton
          label="Home"
          active={activeView === 'landing'}
          onClick={() => onNavigate('landing')}
        >
          <Home className="w-[17px] h-[17px]" strokeWidth={1.6} />
        </NavIconButton>

        <span aria-hidden="true" className="h-3.5 w-px bg-white/20 mx-0.5 sm:mx-1.5" />

        <NavIconButton
          label="Modes"
          active={activeView === 'modes'}
          onClick={() => onNavigate('modes')}
        >
          <LayoutGrid className="w-[17px] h-[17px]" strokeWidth={1.6} />
        </NavIconButton>

        <span aria-hidden="true" className="h-3.5 w-px bg-white/20 mx-0.5 sm:mx-1.5" />

        <NavIconButton label="Guide" onClick={onOpenGuide}>
          <BookOpen className="w-[17px] h-[17px]" strokeWidth={1.6} />
        </NavIconButton>

        <span aria-hidden="true" className="h-3.5 w-px bg-white/20 mx-0.5 sm:mx-1.5" />

        <NavIconButton
          label={sessionCount > 0 ? `History (${sessionCount})` : 'History'}
          onClick={onOpenHistory}
        >
          <History className="w-[17px] h-[17px]" strokeWidth={1.6} />
        </NavIconButton>
      </nav>

      {/* Right Zone (Focus Mode target): Streamlined to only the signature violet diamond action */}
      <div className="pointer-events-auto flex items-center">
        <button
          type="button"
          onClick={onPrimaryAction}
          aria-label={primaryActionLabel}
          className="group relative flex items-center justify-center w-9 h-9 cursor-pointer shrink-0"
        >
          <span
            aria-hidden="true"
            className="absolute w-7 h-7 rotate-45 rounded-[3px] border border-purple-400/95 bg-purple-500/20 shadow-[0_0_16px_rgba(168,85,247,0.6)] transition-all duration-150 group-hover:scale-110 group-hover:bg-purple-500/35 group-hover:border-purple-200 group-hover:shadow-[0_0_26px_rgba(168,85,247,0.9)]"
          />
          <Play
            className="relative w-3 h-3 text-purple-100 fill-purple-200 translate-x-[0.5px] transition-transform duration-150 group-hover:scale-110"
            strokeWidth={1.8}
          />
          <span
            role="tooltip"
            className="pointer-events-none absolute top-full mt-2.5 right-0 px-2.5 py-1 bg-zinc-950/95 border border-white/15 text-[10px] font-display tracking-widest uppercase text-zinc-100 whitespace-nowrap opacity-0 translate-y-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 shadow-xl z-50 clip-cut-sm"
          >
            {primaryActionLabel}
          </span>
        </button>
      </div>
    </header>
  );
};
