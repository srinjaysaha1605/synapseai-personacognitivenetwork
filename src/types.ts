export type PersonaID =
  | 'devils_advocate'
  | 'socratic'
  | 'skeptic'
  | 'strategist'
  | 'philosopher'
  | 'cybernetic'
  | string;

export type PreferredLength = 'concise' | 'balanced' | 'rigorous';
export type ResponseSpeed = 'quick' | 'balanced';
export type AppView = 'landing' | 'modes' | 'chat';

export type BannerVariant =
  | 'prism'
  | 'aperture'
  | 'compass'
  | 'grid'
  | 'orbits'
  | 'waves';

export interface Persona {
  id: PersonaID;
  name: string;
  tagline: string;
  description: string;
  accentColor: string;
  accentRgb: string;
  iconName: string;
  communicationStyle: string;
  reasoningBehavior: string;
  responseStructure: string;
  interactionRules: string[];
  constraints: string[];
  forbiddenBehaviors: string[];
  preferredLength: PreferredLength;
  systemInstruction: string;
  thinkingPhrases: string[];
  samplePrompts: string[];
  bannerVariant: BannerVariant;
  isCustom?: boolean;
}

export interface ChatMessageMeta {
  thinkingTimeMs?: number;
  modelUsed?: string;
  speed?: ResponseSpeed;
  errorCode?: string;
  retryPrompt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  content: string;
  timestamp: number;
  personaId: PersonaID;
  meta?: ChatMessageMeta;
}

export interface ConversationSession {
  id: string;
  title: string;
  activePersonaId: PersonaID;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface AppSettings {
  speed: ResponseSpeed;
  autoScroll: boolean;
  userDisplayName: string;
}
