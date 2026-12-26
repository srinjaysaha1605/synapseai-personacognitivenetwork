import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppSettings } from '../types';
import { X, Zap, Brain } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearAllSessions: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearAllSessions,
}) => {
  const [confirmClear, setConfirmClear] = React.useState(false);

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
            className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto clip-cut bg-[#0a0a10] border border-white/15 p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-6 pr-8">
              <h2 className="font-display text-lg font-bold uppercase tracking-[0.14em] text-white">
                Settings
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Adjust speed, display name, and saved chats.
              </p>
            </div>

            <div className="space-y-6 text-sm">
              {/* Response Speed */}
              <div>
                <p className="text-xs text-zinc-400 mb-2.5">Response speed</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ speed: 'quick' })}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      settings.speed === 'quick'
                        ? 'bg-white text-black border-white'
                        : 'bg-[#07070b] border-white/10 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium text-xs">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Quick</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        settings.speed === 'quick' ? 'text-zinc-600' : 'text-zinc-500'
                      }`}
                    >
                      Fastest replies
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ speed: 'balanced' })}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      settings.speed === 'balanced'
                        ? 'bg-white text-black border-white'
                        : 'bg-[#07070b] border-white/10 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium text-xs">
                      <Brain className="w-3.5 h-3.5" />
                      <span>Balanced</span>
                    </div>
                    <p
                      className={`text-[11px] mt-1 ${
                        settings.speed === 'balanced' ? 'text-zinc-600' : 'text-zinc-500'
                      }`}
                    >
                      Slightly more thought
                    </p>
                  </button>
                </div>
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Your name</label>
                <input
                  type="text"
                  value={settings.userDisplayName}
                  onChange={(e) => onUpdateSettings({ userDisplayName: e.target.value })}
                  placeholder="You"
                  className="w-full bg-[#07070b] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                />
              </div>

              {/* Auto-scroll */}
              <label className="flex items-center justify-between py-2 border-y border-white/[0.07] cursor-pointer">
                <div>
                  <div className="text-xs font-medium text-zinc-100">Auto-scroll replies</div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    Follow along automatically as text streams in
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoScroll}
                  onChange={(e) => onUpdateSettings({ autoScroll: e.target.checked })}
                  className="w-4 h-4 accent-purple-500 cursor-pointer"
                />
              </label>

              {/* Clear History */}
              <div>
                <p className="text-xs text-zinc-400 mb-2">Saved history</p>
                {confirmClear ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllSessions();
                        setConfirmClear(false);
                        onClose();
                      }}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      Confirm clear all
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-xs transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="w-full py-2.5 px-4 rounded-xl border border-white/10 hover:border-rose-400/35 hover:bg-rose-950/25 text-zinc-300 hover:text-rose-200 text-xs transition-colors cursor-pointer"
                  >
                    Clear all saved conversations
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-white text-black text-xs font-medium hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
