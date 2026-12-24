// Server endpoint to mint/provide Live Audio session configuration without exposing GEMINI_API_KEY to the browser

export default async function handler(
  req: { method?: string; body?: { cefrLevel?: string; scenario?: string } },
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const hasLiveKey = Boolean(process.env.GEMINI_API_KEY);
  const cefrLevel = req.body?.cefrLevel || 'A1';
  const scenario = req.body?.scenario || 'Daily Conversation';

  // In production with Gemini Live API, mint an ephemeral OAuth/session token here.
  // Never return process.env.GEMINI_API_KEY directly to the client.
  res.status(200).json({
    liveAvailable: hasLiveKey,
    transport: hasLiveKey ? 'websocket-ephemeral' : 'browser-mic-fallback',
    model: 'gemini-2.0-flash-live-001',
    cefrLevel,
    scenario,
    speechRate: cefrLevel === 'A1' ? 0.8 : cefrLevel === 'A2' ? 0.9 : 1.0,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });
}
