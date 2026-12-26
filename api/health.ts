import type { Request, Response } from 'express';

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: {
        code: 'method_not_allowed',
        message: 'Only GET requests are supported.',
      },
    });
  }

  return res.status(200).json({
    status: 'ok',
    apiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    timestamp: Date.now(),
  });
}
