import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ConversationSession, Persona } from '../types';
import { PersonaIcon } from './PersonaIcon';
import {
  X,
  Plus,
  Trash2,
  Download,
  Search,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';

interface SidebarSessionsProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ConversationSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
  onOpenSettings: () => void;
  getPersona: (personaId: string) => Persona;
}

export const SidebarSessions: React.FC<SidebarSessionsProps> = ({
  isOpen,
  onClose,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onOpenSettings,
  getPersona,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportSessionMarkdown = (session: ConversationSession) => {
    const persona = getPersona(session.activePersonaId);
    let md = `# ${session.title}\n`;
    md += `**Mode:** ${persona.name}\n`;
    md += `**Date:** ${new Date(session.createdAt).toLocaleString()}\n\n---\n\n`;

    session.messages
      .filter((m) => m.role !== 'error')
      .forEach((msg) => {
        const sender = msg.role === 'user' ? 'You' : persona.name;
        md += `### ${sender}\n\n${msg.content}\n\n`;
      });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSessionJson = (session: ConversationSession) => {
    const persona = getPersona(session.activePersonaId);
    const exportData = {
      id: session.id,
      title: session.title,
      mode: { id: persona.id, name: persona.name },
      createdAt: new Date(session.createdAt).toISOString(),
      updatedAt: new Date(session.updatedAt).toISOString(),
      messages: session.messages
        .filter((m) => m.role !== 'error')
        .map((m) => ({
          role: m.role,
          content: m.content,
          timestamp: new Date(m.timestamp).toISOString(),
        })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 left-0 w-[86vw] max-w-sm bg-[#08080e] border-r border-white/10 p-5 sm:p-6 flex flex-col justify-between shadow-2xl"
          >
            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-4">
                <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">
                  History
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close history"
                  className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onNewSession();
                  onClose();
                }}
                className="w-full py-2.5 px-4 clip-cut-sm bg-white text-black font-display text-xs font-bold uppercase tracking-[0.18em] hover:bg-zinc-200 transition-colors cursor-pointer flex items-center justify-center gap-2 mb-3.5"
              >
                <Plus className="w-4 h-4" />
                <span>New Chat</span>
              </button>

              <div className="relative mb-4">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="w-full bg-[#040407] border border-white/10 pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/25"
                />
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 overscroll-contain">
                {filteredSessions.length === 0 ? (
                  <p className="text-center py-10 text-xs text-zinc-500">
                    {sessions.length === 0 ? 'No saved chats yet.' : 'No matches found.'}
                  </p>
                ) : (
                  filteredSessions.map((session) => {
                    const persona = getPersona(session.activePersonaId);
                    const isActive = session.id === activeSessionId;
                    const msgCount = session.messages.filter((m) => m.role !== 'error').length;

                    return (
                      <div
                        key={session.id}
                        onClick={() => {
                          onSelectSession(session.id);
                          onClose();
                        }}
                        className={`group p-3 border transition-colors cursor-pointer flex items-center justify-between gap-2.5 ${
                          isActive
                            ? 'bg-white/[0.08] border-white/20 text-white'
                            : 'bg-transparent border-transparent hover:bg-white/[0.04] hover:border-white/[0.06] text-zinc-300'
                        }`}
                      >
                        <PersonaIcon
                          name={persona.iconName}
                          size={20}
                          color={persona.accentColor}
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[13px] font-medium text-zinc-100 truncate">
                            {session.title || 'Untitled chat'}
                          </h3>
                          <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                            <span>{persona.name}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono">{msgCount}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              exportSessionMarkdown(session);
                            }}
                            aria-label="Download Markdown"
                            title="Download Markdown"
                            className="p-1.5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              exportSessionJson(session);
                            }}
                            aria-label="Download JSON"
                            title="Download JSON"
                            className="p-1.5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          {confirmDeleteId === session.id ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteSession(session.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-medium transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(session.id);
                              }}
                              aria-label="Delete conversation"
                              title="Delete conversation"
                              className="p-1.5 hover:bg-rose-950/50 text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[11px] text-zinc-500">Saved locally</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                aria-label="Settings"
                title="Settings"
                className="inline-flex items-center gap-1.5 text-[11px] font-display uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
