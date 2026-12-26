import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, LayoutGrid, MessageSquare, Command, ArrowRight } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenModes: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({
  isOpen,
  onClose,
  onOpenModes,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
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
            className="relative w-full max-w-xl max-h-[88dvh] overflow-y-auto clip-cut bg-[#0a0a10] border border-white/15 p-6 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide"
              className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pr-10 mb-7">
              <p className="font-display text-[10px] uppercase tracking-[0.22em] text-purple-400 mb-1.5">
                Quick guide
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-bold uppercase tracking-[0.08em] text-white">
                How Synapse works
              </h2>
              <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                Each conversation uses a distinct thinking style so you can test ideas, ask better questions, or turn vague goals into simple plans.
              </p>
            </div>

            <div className="space-y-6">
              {/* 3 Clear Steps */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 pb-4 border-b border-white/[0.07]">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                    <LayoutGrid className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">01. Pick a thinking mode</h3>
                    <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                      Open the Modes page from the top bar to browse styles like Devil&apos;s Advocate, Socratic Guide, or Planner—or build your own.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 pb-4 border-b border-white/[0.07]">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                    <MessageSquare className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">02. Share an idea or question</h3>
                    <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                      Type freely or tap one of the starter prompts. Hover over any reply to copy or regenerate it.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-200 shrink-0 mt-0.5">
                    <Command className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-white">03. Switch styles mid-conversation</h3>
                    <p className="text-sm text-zinc-400 mt-1 leading-relaxed">
                      Type <code className="text-zinc-200 font-mono text-xs">/</code> in the message box anytime to jump between modes, start a new mode, or clear the chat.
                    </p>
                  </div>
                </div>
              </div>

              {/* Shortcuts */}
              <div className="pt-5 border-t border-white/[0.07]">
                <p className="text-xs text-zinc-400 mb-3">Helpful shortcuts</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-zinc-300">
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                    <span>Send message</span>
                    <code className="font-mono text-zinc-400">Enter</code>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                    <span>New line</span>
                    <code className="font-mono text-zinc-400">Shift + Enter</code>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                    <span>Open quick menu</span>
                    <code className="font-mono text-zinc-400">/</code>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                    <span>Clear thread</span>
                    <code className="font-mono text-zinc-400">/clear</code>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenModes();
                }}
                className="px-5 py-2.5 rounded-lg bg-white text-black text-xs font-medium hover:bg-zinc-200 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Browse modes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
