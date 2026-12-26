import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Persona } from '../types';
import { PersonaIcon } from './PersonaIcon';
import { X } from 'lucide-react';

interface PersonaInspectorModalProps {
  persona: Persona | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PersonaInspectorModal: React.FC<PersonaInspectorModalProps> = ({
  persona,
  isOpen,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {isOpen && persona && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[85dvh] overflow-y-auto clip-cut bg-[#0a0a10] border border-white/15 p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-4 mb-6 pr-8 pb-5 border-b border-white/[0.08]">
              <PersonaIcon
                name={persona.iconName}
                size={44}
                color={persona.accentColor}
                glow
                className="shrink-0"
              />
              <div>
                <h2 className="font-display text-xl font-bold uppercase tracking-[0.08em] text-white">
                  {persona.name}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: persona.accentColor }}>
                  {persona.tagline}
                </p>
              </div>
            </div>

            <div className="space-y-5 text-sm text-zinc-300">
              <p className="leading-relaxed">{persona.description}</p>

              <div className="pt-4 border-t border-white/[0.07]">
                <p className="font-display text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-3">
                  How it responds
                </p>
                <ul className="space-y-2">
                  {persona.interactionRules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-zinc-200">
                      <span className="font-mono text-xs text-zinc-500 mt-0.5">{idx + 1}.</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
