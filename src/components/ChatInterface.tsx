import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage, Persona, PersonaID, AppSettings } from '../types';
import { PersonaIcon } from './PersonaIcon';
import {
  Send,
  Square,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  LayoutGrid,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';

interface ChatInterfaceProps {
  activePersona: Persona;
  allPersonas: Persona[];
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingContent: string;
  onSendMessage: (text: string) => void;
  onRetryPrompt: (prompt: string, errorMsgId: string) => void;
  onStopStreaming: () => void;
  onSelectPersona: (id: PersonaID) => void;
  onClearThread: () => void;
  onRegenerate: () => void;
  onOpenModes: () => void;
  onOpenGuide: () => void;
  onOpenCustomizer: () => void;
  settings: AppSettings;
}

interface CommandItem {
  cmd: string;
  alias: string;
  label: string;
  desc: string;
  type: 'persona' | 'action';
  personaId?: PersonaID;
  actionType?: 'clear' | 'guide' | 'custom' | 'modes';
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  activePersona,
  allPersonas,
  messages,
  isStreaming,
  streamingContent,
  onSendMessage,
  onRetryPrompt,
  onStopStreaming,
  onSelectPersona,
  onClearThread,
  onRegenerate,
  onOpenModes,
  onOpenGuide,
  onOpenCustomizer,
  settings,
}) => {
  const [inputText, setInputText] = useState('');
  const [showCommandMenu, setShowCommandMenu] = useState(false);
  const [selectedCmdIndex, setSelectedCmdIndex] = useState(0);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [thinkingIndex, setThinkingIndex] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const commandItems: CommandItem[] = [
    ...allPersonas.map((p) => ({
      cmd: `/${p.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      alias: `/${p.id}`,
      label: p.name,
      desc: p.tagline,
      type: 'persona' as const,
      personaId: p.id,
    })),
    {
      cmd: '/modes',
      alias: '/browse',
      label: 'Browse modes',
      desc: 'Open mode carousel',
      type: 'action',
      actionType: 'modes',
    },
    {
      cmd: '/create',
      alias: '/new',
      label: 'New mode',
      desc: 'Build a custom mode',
      type: 'action',
      actionType: 'custom',
    },
    {
      cmd: '/guide',
      alias: '/help',
      label: 'Guide',
      desc: 'How Synapse works',
      type: 'action',
      actionType: 'guide',
    },
    {
      cmd: '/clear',
      alias: '/reset',
      label: 'Clear chat',
      desc: 'Start this thread over',
      type: 'action',
      actionType: 'clear',
    },
  ];

  const filterQuery = inputText.startsWith('/')
    ? inputText.slice(1).split(' ')[0].toLowerCase()
    : '';

  const filteredCommands = commandItems.filter(
    (item) =>
      item.cmd.toLowerCase().includes(filterQuery) ||
      item.alias.toLowerCase().includes(filterQuery) ||
      item.label.toLowerCase().includes(filterQuery)
  );

  useEffect(() => {
    if (inputText.startsWith('/')) {
      setShowCommandMenu(true);
      setSelectedCmdIndex(0);
    } else {
      setShowCommandMenu(false);
    }
  }, [inputText]);

  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      setThinkingIndex((prev) => (prev + 1) % activePersona.thinkingPhrases.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [isStreaming, activePersona]);

  useEffect(() => {
    if (settings.autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingContent, settings.autoScroll, notice]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [inputText]);

  const showTransientNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2600);
  };

  const executeCommand = (item: CommandItem, remainingArgs = '') => {
    setShowCommandMenu(false);
    setInputText('');

    if (item.type === 'persona' && item.personaId) {
      const target = allPersonas.find((p) => p.id === item.personaId) || activePersona;
      onSelectPersona(item.personaId);
      showTransientNotice(`Mode switched to ${target.name}`);
      if (remainingArgs.trim()) {
        onSendMessage(remainingArgs.trim());
      }
      return;
    }

    if (item.actionType === 'clear') {
      onClearThread();
      showTransientNotice('Chat cleared');
    } else if (item.actionType === 'custom') {
      onOpenCustomizer();
    } else if (item.actionType === 'guide') {
      onOpenGuide();
    } else if (item.actionType === 'modes') {
      onOpenModes();
    }
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isStreaming) return;

    if (trimmed.startsWith('/')) {
      const parts = trimmed.split(' ');
      const cmdStr = parts[0].toLowerCase();
      const argsStr = parts.slice(1).join(' ');
      const match = commandItems.find(
        (c) => c.cmd.toLowerCase() === cmdStr || c.alias.toLowerCase() === cmdStr
      );
      if (match) {
        executeCommand(match, argsStr);
        return;
      }
    }

    onSendMessage(trimmed);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDownInput = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showCommandMenu && filteredCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedCmdIndex((prev) => (prev + 1) % filteredCommands.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedCmdIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const parts = inputText.split(' ');
        const argsStr = parts.slice(1).join(' ');
        executeCommand(filteredCommands[selectedCmdIndex], argsStr);
        return;
      }
      if (e.key === 'Escape') {
        setShowCommandMenu(false);
        return;
      }
    }

    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  return (
    <div className="relative min-h-[100dvh] h-[100dvh] w-full flex flex-col bg-[#040407] cyber-grid-bg text-zinc-100 overflow-hidden">
      {/* Dynamic ambient aura matching active mode color */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse 70% 40% at 50% 0%, rgba(${activePersona.accentRgb}, 0.16), transparent 72%)`,
        }}
      />

      {/* Minimal Iconic Mode Header (no SVG banner images) */}
      <div className="relative z-10 w-full shrink-0 border-b border-white/[0.08] bg-[#040407]/55 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-20 pb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <PersonaIcon
              name={activePersona.iconName}
              size={40}
              color={activePersona.accentColor}
              glow
              className="shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-bold uppercase tracking-[0.1em] text-white truncate">
                {activePersona.name}
              </h1>
              <p
                className="text-xs tracking-[0.06em] uppercase truncate mt-0.5"
                style={{ color: activePersona.accentColor }}
              >
                {activePersona.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenModes}
              aria-label="Switch mode"
              title="Switch mode"
              className="w-9 h-9 clip-cut-sm border border-white/10 bg-white/[0.03] hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.6} />
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearThread}
                aria-label="Clear chat"
                title="Clear chat"
                className="w-9 h-9 clip-cut-sm border border-white/10 bg-white/[0.03] hover:bg-rose-950/50 hover:border-rose-400/40 text-zinc-300 hover:text-rose-300 transition-colors cursor-pointer flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Transient Notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="relative z-20 max-w-4xl w-full mx-auto px-5 sm:px-8 pt-3"
          >
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-300">
              {notice}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open Reading Stream */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
          {messages.length === 0 ? (
            <div className="py-10 sm:py-16 flex flex-col items-start">
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                {activePersona.description}
              </p>

              <div className="mt-8 w-full">
                <p className="font-display text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-3.5">
                  Start with
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {activePersona.samplePrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSendMessage(prompt)}
                      className="group w-full text-left px-4 py-3.5 clip-cut-sm bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/25 text-sm text-zinc-200 hover:text-white transition-all duration-150 cursor-pointer flex items-center justify-between gap-4"
                    >
                      <span className="leading-snug">{prompt}</span>
                      <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              const isError = msg.role === 'error';

              if (isError) {
                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="clip-cut-sm bg-rose-950/25 border border-rose-500/30 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-rose-100 leading-relaxed">
                        {msg.content}
                      </p>
                    </div>
                    {msg.meta?.retryPrompt && (
                      <button
                        type="button"
                        onClick={() => onRetryPrompt(msg.meta!.retryPrompt!, msg.id)}
                        className="px-4 py-1.5 clip-cut-sm bg-white/10 hover:bg-white/20 text-xs font-display uppercase tracking-widest text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Retry
                      </button>
                    )}
                  </motion.div>
                );
              }

              if (isUser) {
                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-end"
                  >
                    <div className="max-w-[85%] sm:max-w-[78%] clip-cut-sm bg-white/[0.08] border border-white/[0.08] px-4 py-3 text-[15px] text-zinc-50 leading-relaxed">
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                    <span className="mt-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-500 px-1">
                      {settings.userDisplayName || 'You'} ·{' '}
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </motion.div>
                );
              }

              const isLastMessage = index === messages.length - 1;
              return (
                <motion.article
                  key={msg.id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="group pb-6 border-b border-white/[0.07] last:border-b-0"
                >
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <PersonaIcon
                        name={activePersona.iconName}
                        size={16}
                        color={activePersona.accentColor}
                      />
                      <span
                        className="font-display text-[11px] font-semibold uppercase tracking-[0.14em]"
                        style={{ color: activePersona.accentColor }}
                      >
                        {activePersona.name}
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        aria-label="Copy reply"
                        title="Copy reply"
                        className="p-1.5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {copiedMsgId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {isLastMessage && (
                        <button
                          type="button"
                          onClick={onRegenerate}
                          aria-label="Regenerate reply"
                          title="Regenerate reply"
                          className="p-1.5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="whitespace-pre-wrap break-words text-[15px] sm:text-[16px] leading-[1.72] text-zinc-100/95">
                    {msg.content}
                  </p>
                </motion.article>
              );
            })
          )}

          {/* Active streaming output */}
          {isStreaming && (
            <motion.article
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="pb-4"
            >
              <div className="flex items-center gap-2 text-xs mb-2.5">
                <PersonaIcon
                  name={activePersona.iconName}
                  size={16}
                  color={activePersona.accentColor}
                />
                <span
                  className="font-display text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: activePersona.accentColor }}
                >
                  {activePersona.name}
                </span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {streamingContent ? 'Writing...' : activePersona.thinkingPhrases[thinkingIndex]}
                </span>
              </div>

              {streamingContent ? (
                <p className="whitespace-pre-wrap break-words text-[15px] sm:text-[16px] leading-[1.72] text-zinc-100/95">
                  {streamingContent}
                  <span
                    aria-hidden="true"
                    className="inline-block w-[3px] h-4 ml-1 align-middle animate-pulse"
                    style={{ backgroundColor: activePersona.accentColor }}
                  />
                </p>
              ) : (
                <div className="flex items-center gap-2 py-2">
                  <div
                    className="h-[2px] w-20 animate-pulse"
                    style={{ backgroundColor: activePersona.accentColor }}
                  />
                </div>
              )}
            </motion.article>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Minimal Chamfered Floating Composer */}
      <div className="relative z-20 shrink-0 bg-gradient-to-t from-[#040407] via-[#040407]/95 to-transparent pt-3 pb-5 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence>
            {showCommandMenu && filteredCommands.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.14 }}
                className="mb-2.5 clip-cut-sm bg-[#0b0b12]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl max-h-56 overflow-y-auto"
              >
                {filteredCommands.map((item, idx) => {
                  const isSelected = idx === selectedCmdIndex;
                  return (
                    <button
                      key={item.cmd}
                      type="button"
                      onClick={() => {
                        const parts = inputText.split(' ');
                        const argsStr = parts.slice(1).join(' ');
                        executeCommand(item, argsStr);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white text-black'
                          : 'text-zinc-200 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-xs shrink-0 ${
                            isSelected ? 'text-black font-semibold' : 'text-zinc-300'
                          }`}
                        >
                          {item.cmd}
                        </span>
                        <span
                          className={`text-xs truncate ${
                            isSelected ? 'text-zinc-700' : 'text-zinc-400'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] truncate hidden sm:inline ${
                          isSelected ? 'text-zinc-600' : 'text-zinc-500'
                        }`}
                      >
                        {item.desc}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-end gap-2 clip-cut bg-[#0b0b12] border border-white/15 focus-within:border-white/35 transition-colors px-3 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.55)]">
            <button
              type="button"
              onClick={() => setInputText((prev) => (prev.startsWith('/') ? '' : '/'))}
              aria-label="Quick commands"
              title="Type / for quick commands"
              className="w-9 h-9 text-zinc-400 hover:text-white hover:bg-white/[0.08] font-mono text-sm transition-colors cursor-pointer shrink-0 flex items-center justify-center"
            >
              /
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDownInput}
              placeholder={`Ask ${activePersona.name}...`}
              className="flex-1 bg-transparent border-0 text-[15px] text-white placeholder:text-zinc-500 focus:outline-none resize-none py-1.5 px-1 max-h-40 leading-relaxed"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                aria-label="Stop response"
                title="Stop response"
                className="w-9 h-9 clip-cut-sm bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                disabled={!inputText.trim()}
                aria-label="Send message"
                title="Send message"
                className={`w-9 h-9 clip-cut-sm transition-all cursor-pointer shrink-0 flex items-center justify-center ${
                  inputText.trim()
                    ? 'text-black hover:brightness-110'
                    : 'bg-white/[0.06] text-zinc-600 cursor-not-allowed'
                }`}
                style={
                  inputText.trim()
                    ? { backgroundColor: activePersona.accentColor }
                    : undefined
                }
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
