import React, { useState, useEffect, useRef } from 'react';
import {
  AppView,
  Persona,
  PersonaID,
  ChatMessage,
  ConversationSession,
  AppSettings,
} from './types';
import { DEFAULT_PERSONAS, getPersonaById } from './data/personas';
import { TopNavbar } from './components/TopNavbar';
import { LandingHero } from './components/LandingHero';
import { ModeSelectionPage } from './components/ModeSelectionPage';
import { ChatInterface } from './components/ChatInterface';
import { GuideModal } from './components/GuideModal';
import { PersonaCustomizerModal } from './components/PersonaCustomizerModal';
import { SettingsModal } from './components/SettingsModal';
import { SidebarSessions } from './components/SidebarSessions';

const STORAGE_KEYS = {
  SESSIONS: 'synapse_ai_sessions_v1',
  ACTIVE_SESSION: 'synapse_ai_active_session_id_v1',
  ACTIVE_PERSONA: 'synapse_ai_active_persona_id_v1',
  CUSTOM_PERSONAS: 'synapse_ai_custom_personas_v1',
  SETTINGS: 'synapse_ai_settings_v2',
};

const DEFAULT_SETTINGS: AppSettings = {
  speed: 'quick',
  autoScroll: true,
  userDisplayName: 'You',
};

const CLIENT_TIMEOUT_MS = 28000;

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          speed: parsed.speed === 'balanced' ? 'balanced' : 'quick',
        };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const [customPersonas, setCustomPersonas] = useState<Persona[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_PERSONAS);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((p: Partial<Persona>) => ({
        ...p,
        iconName: p.iconName || 'GiRobotGolem',
        bannerVariant: p.bannerVariant || 'orbits',
      })) as Persona[];
    } catch {
      return [];
    }
  });

  const allPersonas = [...DEFAULT_PERSONAS, ...customPersonas];

  const [activePersonaId, setActivePersonaId] = useState<PersonaID>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_PERSONA) || DEFAULT_PERSONAS[0].id;
    } catch {
      return DEFAULT_PERSONAS[0].id;
    }
  });

  const activePersona = getPersonaById(activePersonaId, customPersonas);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PERSONA, activePersonaId);
  }, [activePersonaId]);

  const [activeView, setActiveView] = useState<AppView>('landing');

  const [sessions, setSessions] = useState<ConversationSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (activeSessionId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, activeSessionId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    }
  }, [activeSessionId]);

  const currentSession = sessions.find((s) => s.id === activeSessionId);
  const messages = currentSession ? currentSession.messages : [];

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);
  const timedOutByClientRef = useRef(false);

  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const createNewSession = (personaId: PersonaID, initialPrompt?: string): string => {
    const persona = getPersonaById(personaId, customPersonas);
    const newId = `session_${Date.now()}`;
    const newSession: ConversationSession = {
      id: newId,
      title: initialPrompt ? initialPrompt.slice(0, 42) : `${persona.name} chat`,
      activePersonaId: personaId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    setActivePersonaId(personaId);
    return newId;
  };

  const handleSaveCustomPersona = (newPersona: Persona) => {
    const updated = [newPersona, ...customPersonas];
    setCustomPersonas(updated);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PERSONAS, JSON.stringify(updated));
    createNewSession(newPersona.id);
    setActiveView('chat');
  };

  const handleSelectModeFromCarousel = (personaId: PersonaID) => {
    setActivePersonaId(personaId);
    const existingEmpty = sessions.find(
      (s) => s.activePersonaId === personaId && s.messages.length === 0
    );
    if (existingEmpty) {
      setActiveSessionId(existingEmpty.id);
    } else {
      createNewSession(personaId);
    }
    setActiveView('chat');
  };

  const handlePrimaryDiamondAction = () => {
    if (activeView === 'landing') {
      setActiveView('modes');
      return;
    }
    if (activeView === 'modes') {
      if (currentSession) {
        setActiveView('chat');
      } else {
        createNewSession(activePersonaId);
        setActiveView('chat');
      }
      return;
    }
    createNewSession(activePersonaId);
  };

  const appendErrorMessage = (
    sessionId: string,
    personaId: PersonaID,
    errorText: string,
    retryPrompt: string,
    errorCode?: string
  ) => {
    const errorMsg: ChatMessage = {
      id: `msg_err_${Date.now()}`,
      role: 'error',
      content: errorText,
      timestamp: Date.now(),
      personaId,
      meta: { errorCode, retryPrompt },
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, updatedAt: Date.now(), messages: [...s.messages, errorMsg] }
          : s
      )
    );
  };

  const handleSendMessage = async (
    text: string,
    options?: { sessionId?: string; personaId?: PersonaID; baseHistory?: ChatMessage[] }
  ) => {
    const pId = options?.personaId || activePersonaId;
    const persona = getPersonaById(pId, customPersonas);
    let sId = options?.sessionId || activeSessionId;

    if (!sId) {
      sId = createNewSession(pId, text);
    }

    const userMessage: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
      personaId: pId,
    };

    const existingSession = sessions.find((s) => s.id === sId);
    const baseMessages =
      options?.baseHistory ??
      (existingSession ? existingSession.messages.filter((m) => m.role !== 'error') : []);
    const updatedHistory = [...baseMessages, userMessage];

    setSessions((prev) => {
      const exists = prev.some((s) => s.id === sId);
      if (exists) {
        return prev.map((s) =>
          s.id === sId
            ? {
                ...s,
                activePersonaId: pId,
                title:
                  s.messages.filter((m) => m.role !== 'error').length === 0
                    ? text.slice(0, 42)
                    : s.title,
                updatedAt: Date.now(),
                messages: updatedHistory,
              }
            : s
        );
      }

      const newSession: ConversationSession = {
        id: sId,
        title: text.slice(0, 42),
        activePersonaId: pId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: updatedHistory,
      };
      return [newSession, ...prev];
    });

    setIsStreaming(true);
    setStreamingContent('');
    timedOutByClientRef.current = false;

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const timeoutId = window.setTimeout(() => {
      timedOutByClientRef.current = true;
      abortController.abort();
    }, CLIENT_TIMEOUT_MS);

    const startTime = Date.now();
    let accumulatedText = '';
    let modelUsed = 'gemini-helium';
    let encounteredError = false;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          persona: {
            id: persona.id,
            name: persona.name,
            systemInstruction: persona.systemInstruction,
          },
          speed: settings.speed,
        }),
      });

      if (!response.ok) {
        let errorMessage = `Request failed (HTTP ${response.status}). Please try again.`;
        let errorCode = 'http_error';
        try {
          const errJson = await response.json();
          if (errJson?.error?.message) {
            errorMessage = errJson.error.message;
            errorCode = errJson.error.code || errorCode;
          }
        } catch {
          // Keep default error message
        }
        encounteredError = true;
        appendErrorMessage(sId, pId, errorMessage, text, errorCode);
        return;
      }

      if (!response.body) {
        encounteredError = true;
        appendErrorMessage(
          sId,
          pId,
          'No response stream received from the server. Please try again.',
          text,
          'no_stream'
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const events = sseBuffer.split('\n\n');
        sseBuffer = events.pop() || '';

        for (const rawEvent of events) {
          const lines = rawEvent.split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data: ')) continue;
            const dataStr = trimmed.slice(6).trim();
            if (dataStr === '[DONE]') continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'meta') {
                modelUsed = data.modelUsed || modelUsed;
              } else if (data.chunk) {
                accumulatedText += data.chunk;
                setStreamingContent(accumulatedText);
              } else if (data.type === 'error') {
                encounteredError = true;
                appendErrorMessage(
                  sId,
                  pId,
                  data.message || 'The reply was interrupted. Please try again.',
                  text,
                  data.code
                );
              }
            } catch {
              // Skip malformed chunk
            }
          }
        }
      }

      if (!encounteredError && accumulatedText.trim()) {
        const assistantMessage: ChatMessage = {
          id: `msg_assistant_${Date.now()}`,
          role: 'assistant',
          content: accumulatedText,
          timestamp: Date.now(),
          personaId: pId,
          meta: {
            thinkingTimeMs: Date.now() - startTime,
            modelUsed,
            speed: settings.speed,
          },
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === sId
              ? {
                  ...s,
                  updatedAt: Date.now(),
                  messages: [...s.messages, assistantMessage],
                }
              : s
          )
        );
      } else if (!encounteredError && !accumulatedText.trim()) {
        appendErrorMessage(
          sId,
          pId,
          'No reply came back. Please try sending your message again.',
          text,
          'empty_response'
        );
      }
    } catch (error: unknown) {
      const err = error as { name?: string };
      if (err?.name === 'AbortError') {
        if (timedOutByClientRef.current) {
          appendErrorMessage(
            sId,
            pId,
            'This reply took longer than expected and timed out. Try again or keep speed on Quick in Settings.',
            text,
            'timeout'
          );
        } else if (accumulatedText.trim()) {
          const partialMsg: ChatMessage = {
            id: `msg_assistant_${Date.now()}`,
            role: 'assistant',
            content: accumulatedText,
            timestamp: Date.now(),
            personaId: pId,
            meta: { thinkingTimeMs: Date.now() - startTime, modelUsed },
          };
          setSessions((prev) =>
            prev.map((s) =>
              s.id === sId ? { ...s, messages: [...s.messages, partialMsg] } : s
            )
          );
        }
      } else {
        appendErrorMessage(
          sId,
          pId,
          'Unable to connect to the server. Please check your connection and retry.',
          text,
          'network_error'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsStreaming(false);
      setStreamingContent('');
      abortControllerRef.current = null;
    }
  };

  const handleRetryPrompt = (prompt: string, errorMsgId: string) => {
    if (!currentSession || isStreaming) return;
    const withoutError = currentSession.messages.filter((m) => m.id !== errorMsgId);
    const trimmedHistory =
      withoutError.length > 0 && withoutError[withoutError.length - 1].role === 'user'
        ? withoutError.slice(0, -1)
        : withoutError;

    handleSendMessage(prompt, {
      sessionId: currentSession.id,
      personaId: activePersonaId,
      baseHistory: trimmedHistory,
    });
  };

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      timedOutByClientRef.current = false;
      abortControllerRef.current.abort();
    }
  };

  const handleClearThread = () => {
    if (!activeSessionId) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSessionId ? { ...s, messages: [] } : s))
    );
  };

  const handleRegenerate = () => {
    if (!currentSession || currentSession.messages.length === 0 || isStreaming) return;

    const cleanHistory = currentSession.messages.filter((m) => m.role !== 'error');
    if (cleanHistory.length === 0) return;

    if (cleanHistory[cleanHistory.length - 1].role === 'assistant') {
      cleanHistory.pop();
    }

    const lastUser = cleanHistory[cleanHistory.length - 1];
    if (!lastUser || lastUser.role !== 'user') return;

    handleSendMessage(lastUser.content, {
      sessionId: currentSession.id,
      personaId: activePersonaId,
      baseHistory: cleanHistory.slice(0, -1),
    });
  };

  const handleClearAllSessions = () => {
    setSessions([]);
    setActiveSessionId('');
    setActiveView('landing');
  };

  const primaryActionLabel =
    activeView === 'landing'
      ? 'Choose mode'
      : activeView === 'modes'
        ? 'Open chat'
        : 'New chat';

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#040407] text-zinc-100 font-sans selection:bg-purple-500/35 selection:text-white">
      <TopNavbar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenHistory={() => setIsSidebarOpen(true)}
        onPrimaryAction={handlePrimaryDiamondAction}
        primaryActionLabel={primaryActionLabel}
        sessionCount={sessions.length}
      />

      <main className="w-full min-h-[100dvh]">
        {activeView === 'landing' && (
          <LandingHero
            onChooseMode={() => setActiveView('modes')}
            onOpenGuide={() => setIsGuideOpen(true)}
          />
        )}

        {activeView === 'modes' && (
          <ModeSelectionPage
            personas={allPersonas}
            activePersonaId={activePersonaId}
            onSelectMode={handleSelectModeFromCarousel}
            onCreateMode={() => setIsCustomizerOpen(true)}
          />
        )}

        {activeView === 'chat' && (
          <ChatInterface
            activePersona={activePersona}
            allPersonas={allPersonas}
            messages={messages}
            isStreaming={isStreaming}
            streamingContent={streamingContent}
            onSendMessage={(text) => handleSendMessage(text)}
            onRetryPrompt={handleRetryPrompt}
            onStopStreaming={handleStopStreaming}
            onSelectPersona={(id) => {
              setActivePersonaId(id);
              if (activeSessionId) {
                setSessions((prev) =>
                  prev.map((s) =>
                    s.id === activeSessionId ? { ...s, activePersonaId: id } : s
                  )
                );
              }
            }}
            onClearThread={handleClearThread}
            onRegenerate={handleRegenerate}
            onOpenModes={() => setActiveView('modes')}
            onOpenGuide={() => setIsGuideOpen(true)}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
            settings={settings}
          />
        )}
      </main>

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onOpenModes={() => setActiveView('modes')}
      />

      <PersonaCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        onSavePersona={handleSaveCustomPersona}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(next) => setSettings((prev) => ({ ...prev, ...next }))}
        onClearAllSessions={handleClearAllSessions}
      />

      <SidebarSessions
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          const picked = sessions.find((s) => s.id === id);
          if (picked) {
            setActivePersonaId(picked.activePersonaId);
          }
          setActiveSessionId(id);
          setActiveView('chat');
        }}
        onNewSession={() => {
          createNewSession(activePersonaId);
          setActiveView('chat');
        }}
        onDeleteSession={(id) => {
          setSessions((prev) => prev.filter((s) => s.id !== id));
          if (activeSessionId === id) {
            setActiveSessionId('');
            setActiveView('modes');
          }
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        getPersona={(id) => getPersonaById(id, customPersonas)}
      />
    </div>
  );
}
