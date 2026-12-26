import React from 'react';
import { AppView } from '../types';
import {
  Home,
  LayoutGrid,
  BookOpen,
  History,
} from 'lucide-react';

interface TopNavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenGuide: () => void;
  onOpenHistory: () => void;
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
  sessionCount,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 px-5 sm:px-8 flex items-center justify-between bg-gradient-to-b from-[#040407]/90 via-[#040407]/45 to-transparent pointer-events-none">
      {/* Left Zone: Robotic Wordmark + App Icon (hidden on small screens to avoid overlap) */}
      <div className="hidden sm:flex items-center pointer-events-auto">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 font-display text-sm sm:text-[15px] font-bold tracking-[0.22em] uppercase text-white/95 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/app-icon.jpg"
            alt="Synapse icon"
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-md object-cover mix-blend-lighten"
          />
          <span>SYNAPSE</span>
        </button>
      </div>

      {/* Center Zone: Centered outline icon guide */}
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto absolute left-1/2 -translate-x-1/2 flex items-center gap-0.5 sm:gap-2"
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
    </header>
  );
};
