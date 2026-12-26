import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

type SpeedMode = 'quick' | 'balanced';

interface IncomingMessage {
  role?: string;
  content?: unknown;
}

interface IncomingPersona {
  id?: string;
  name?: string;
  systemInstruction?: string;
}

const REQUEST_TIMEOUT_MS = 45000;
const MODEL_ID = 'gemini-helium';

function getGenAIClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseRequestBody(rawBody: unknown): Record<string, unknown> {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody);
      return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof rawBody === 'object') {
    return rawBody as Record<string, unknown>;
  }
  return {};
}

function buildConversationInput(
  rawMessages: IncomingMessage[]
): string | Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> {
  const cleaned = rawMessages
    .map((m) => {
      const text = typeof m?.content === 'string' ? m.content.trim() : '';
      if (!text) return null;
      const role = m?.role === 'assistant' ? 'model_output' : 'user_input';
      return { role: role as 'user_input' | 'model_output', text };
    })
    .filter((item): item is { role: 'user_input' | 'model_output'; text: string } => item !== null)
    .slice(-24);

  if (cleaned.length === 0) return '';
  if (cleaned.length === 1 && cleaned[0].role === 'user_input') {
    return cleaned[0].text;
  }

  return cleaned.map((item) => ({
    type: item.role,
    content: [{ type: 'text', text: item.text }],
  }));
}

function classifyError(error: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const raw = error as { name?: string; status?: number; code?: string | number; message?: string } | null;
  const msg = String(raw?.message || '');
  const lower = msg.toLowerCase();
  const statusNum = typeof raw?.status === 'number' ? raw.status : undefined;

  if (raw?.name === 'AbortError' || lower.includes('timeout') || lower.includes('aborted')) {
    return {
      status: 504,
      code: 'timeout',
      message: 'The response took too long and timed out. Please try again or switch to Quick speed in Settings.',
    };
  }

  if (
    statusNum === 401 ||
    statusNum === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthorized') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      code: 'invalid_key',
      message: 'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets (or your Vercel dashboard).',
    };
  }

  if (statusNum === 429 || lower.includes('resource_exhausted') || lower.includes('rate limit') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'rate_limited',
      message: 'Rate limit or quota reached right now. Please wait a moment and try again.',
    };
  }

  if (statusNum === 404 || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'model_unavailable',
      message: 'The configured AI model is temporarily unavailable. Please try again shortly.',
    };
  }

  return {
    status: 502,
    code: 'upstream_error',
    message: 'Could not reach the AI service right now. Check your connection and try again.',
  };
}

function writeSSE(res: Response, payload: Record<string, unknown>) {
  if (!res.writableEnded) {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: {
        code: 'method_not_allowed',
        message: 'Only POST requests are supported.',
      },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      error: {
        code: 'missing_key',
        message: 'No API key is configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets or your Vercel project environment variables.',
      },
    });
  }

  const body = parseRequestBody(req.body);
  const rawMessages = Array.isArray(body.messages) ? (body.messages as IncomingMessage[]) : [];
  const persona = (typeof body.persona === 'object' && body.persona !== null ? body.persona : {}) as IncomingPersona;
  const speed: SpeedMode = body.speed === 'balanced' ? 'balanced' : 'quick';

  const input = buildConversationInput(rawMessages);
  if (!input || (Array.isArray(input) && input.length === 0)) {
    return res.status(400).json({
      error: {
        code: 'invalid_input',
        message: 'Please enter a message before sending.',
      },
    });
  }

  const systemInstruction = [
    persona.systemInstruction?.trim() || 'You are a clear, thoughtful thinking partner.',
    '',
    'GENERAL GUIDELINES:',
    '- Match the tone and reasoning approach of the selected mode naturally.',
    '- Write in plain, readable English without unnecessary jargon.',
    '- Avoid boilerplate intros such as "As an AI" or "I would be happy to help".',
    '- Keep formatting clean and scannable with short paragraphs.',
  ].join('\n');

  const startTime = Date.now();
  const timeoutController = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, REQUEST_TIMEOUT_MS);

  const onClientClose = () => {
    if (!res.writableEnded) {
      timeoutController.abort();
    }
  };
  res.on('close', onClientClose);

  try {
    const ai = getGenAIClient(apiKey);
    const thinkingLevel = speed === 'quick' ? 'minimal' : 'low';

    const streamPromise = ai.interactions.create({
      model: MODEL_ID,
      input,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: thinkingLevel,
      },
      stream: true,
      store: false,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutController.signal.addEventListener(
        'abort',
        () => {
          reject(new Error(timedOut ? 'Request timeout exceeded' : 'Client aborted'));
        },
        { once: true }
      );
    });

    const stream = await Promise.race([streamPromise, timeoutPromise]);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    writeSSE(res, {
      type: 'meta',
      modelUsed: MODEL_ID,
      speed,
      personaId: persona.id || 'default',
      timestamp: startTime,
    });

    let emittedAnyText = false;

    for await (const event of stream) {
      if (timeoutController.signal.aborted) {
        if (timedOut) {
          writeSSE(res, {
            type: 'error',
            code: 'timeout',
            message: 'The response took too long and was stopped. Please try again.',
          });
        }
        break;
      }

      if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
        emittedAnyText = true;
        writeSSE(res, {
          type: 'chunk',
          chunk: event.delta.text,
        });
      }
    }

    if (!emittedAnyText && !timeoutController.signal.aborted) {
      writeSSE(res, {
        type: 'error',
        code: 'empty_response',
        message: 'No response text was returned. Please try sending your message again.',
      });
    } else if (!timeoutController.signal.aborted) {
      writeSSE(res, {
        type: 'end',
        thinkingTimeMs: Date.now() - startTime,
      });
    }

    if (!res.writableEnded) {
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } catch (error) {
    if (timeoutController.signal.aborted && !timedOut) {
      if (!res.writableEnded) res.end();
      return;
    }

    const classified = classifyError(error);
    console.error(`[Synapse /api/chat] ${classified.code}:`, error instanceof Error ? error.message : error);

    if (!res.headersSent) {
      return res.status(classified.status).json({
        error: {
          code: classified.code,
          message: classified.message,
        },
      });
    }

    writeSSE(res, {
      type: 'error',
      code: classified.code,
      message: classified.message,
    });

    if (!res.writableEnded) {
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } finally {
    clearTimeout(timer);
    res.off('close', onClientClose);
  }
}
