import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Persona, PreferredLength } from '../types';
import { AVAILABLE_MODE_ICONS, PersonaIcon } from './PersonaIcon';
import { X, Plus, Check } from 'lucide-react';

interface PersonaCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavePersona: (persona: Persona) => void;
}

const ACCENT_PRESETS = [
  { hex: '#a855f7', rgb: '168, 85, 247', label: 'Violet' },
  { hex: '#3b82f6', rgb: '59, 130, 246', label: 'Blue' },
  { hex: '#06b6d4', rgb: '6, 182, 212', label: 'Cyan' },
  { hex: '#10b981', rgb: '16, 185, 129', label: 'Emerald' },
  { hex: '#f59e0b', rgb: '245, 158, 11', label: 'Amber' },
  { hex: '#e11d48', rgb: '225, 29, 72', label: 'Rose' },
];

export const PersonaCustomizerModal: React.FC<PersonaCustomizerModalProps> = ({
  isOpen,
  onClose,
  onSavePersona,
}) => {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [accent, setAccent] = useState(ACCENT_PRESETS[0]);
  const [iconName, setIconName] = useState<string>('GiRobotGolem');
  const [preferredLength, setPreferredLength] = useState<PreferredLength>('concise');
  const [rules, setRules] = useState('Keep answers direct.\nSkip fluff.');

  const resetForm = () => {
    setName('');
    setTagline('');
    setDescription('');
    setAccent(ACCENT_PRESETS[0]);
    setIconName('GiRobotGolem');
    setPreferredLength('concise');
    setRules('Keep answers direct.\nSkip fluff.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanName = name.trim();
    const id = `custom_${Date.now()}`;
    const ruleArray = rules
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);

    const newPersona: Persona = {
      id,
      name: cleanName,
      tagline: tagline.trim() || 'Custom thinking mode',
      description: description.trim() || 'A custom style built around your own rules.',
      accentColor: accent.hex,
      accentRgb: accent.rgb,
      iconName,
      communicationStyle: 'Clear and direct',
      reasoningBehavior: 'Follows your custom instructions.',
      responseStructure: 'Direct answer → Key reasoning → Next step.',
      interactionRules: ruleArray.length > 0 ? ruleArray : ['Keep answers direct and clear'],
      constraints: ['Write in plain English'],
      forbiddenBehaviors: ['Generic AI disclaimers'],
      preferredLength,
      systemInstruction: `You are ${cleanName}, a custom mode in Synapse.
PURPOSE: ${tagline.trim() || 'Clear thinking support'}
LENGTH: ${preferredLength}
RULES:
${ruleArray.map((r) => `- ${r}`).join('\n')}
Write naturally in plain English.`,
      thinkingPhrases: [`Thinking with ${cleanName}...`, 'Shaping response...'],
      samplePrompts: [
        'Help me think through this clearly.',
        'What am I overlooking here?',
        'Give me a concrete next step.',
      ],
      bannerVariant: 'orbits',
      isCustom: true,
    };

    onSavePersona(newPersona);
    resetForm();
    onClose();
  };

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
            className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto clip-cut bg-[#0a0a10] border border-white/15 p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Live Colored Icon Preview */}
            <div className="flex items-center gap-4 mb-6 pr-8 pb-5 border-b border-white/[0.08]">
              <PersonaIcon
                name={iconName}
                size={48}
                color={accent.hex}
                glow
                className="shrink-0"
              />
              <div className="min-w-0">
                <h2 className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.08em] text-white truncate">
                  {name.trim() || 'New Mode'}
                </h2>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {tagline.trim() || 'Pick an icon, color, and guidelines'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 text-sm text-zinc-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-1.5">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Writing Coach"
                    className="w-full bg-[#050508] border border-white/10 px-3.5 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-1.5">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Short 4–5 word summary"
                    className="w-full bg-[#050508] border border-white/10 px-3.5 py-2.5 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-2">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {AVAILABLE_MODE_ICONS.map((icon) => {
                    const active = iconName === icon.name;
                    return (
                      <button
                        key={icon.name}
                        type="button"
                        onClick={() => setIconName(icon.name)}
                        title={icon.label}
                        aria-label={icon.label}
                        className={`h-11 flex items-center justify-center border transition-all cursor-pointer ${
                          active
                            ? 'bg-white/10 border-white/50'
                            : 'bg-[#050508] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <PersonaIcon
                          name={icon.name}
                          size={22}
                          color={active ? accent.hex : '#a1a1aa'}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-2">
                    Color
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {ACCENT_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setAccent(preset)}
                        aria-label={preset.label}
                        className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: preset.hex }}
                      >
                        {accent.hex === preset.hex && <Check className="w-4 h-4 text-white drop-shadow" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-2">
                    Reply Length
                  </label>
                  <select
                    value={preferredLength}
                    onChange={(e) => setPreferredLength(e.target.value as PreferredLength)}
                    className="w-full bg-[#050508] border border-white/10 px-3.5 py-2 text-white text-sm focus:outline-none focus:border-white/30"
                  >
                    <option value="concise">Short</option>
                    <option value="balanced">Balanced</option>
                    <option value="rigorous">Detailed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="When should you use this mode?"
                  className="w-full bg-[#050508] border border-white/10 px-3.5 py-2 text-white text-sm placeholder:text-zinc-600 focus:outline-none focus:border-white/30 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-display uppercase tracking-widest text-zinc-400 mb-1.5">
                  Guidelines (one per line)
                </label>
                <textarea
                  rows={3}
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  className="w-full bg-[#050508] border border-white/10 px-3.5 py-2 text-white text-sm focus:outline-none focus:border-white/30 resize-none"
                />
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-display uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 clip-cut-sm text-black font-display text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                  style={{ backgroundColor: accent.hex }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
