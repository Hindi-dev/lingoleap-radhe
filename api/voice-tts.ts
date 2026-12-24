// Server hook for low-latency streaming Text-to-Speech (e.g., ElevenLabs)
// Never expose ELEVENLABS_API_KEY on the frontend.

export default async function handler(
  req: { method?: string; body?: { text?: string; slow?: boolean } },
  res: {
    status: (code: number) => { json: (data: unknown) => void; send?: (buf: unknown) => void };
    setHeader?: (name: string, val: string) => void;
  }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const elevenKey = process.env.ELEVENLABS_API_KEY;
  const text = (req.body?.text || '').trim();

  if (!elevenKey || !text) {
    res.status(200).json({
      cloudAvailable: false,
      provider: 'browser-fallback',
    });
    return;
  }

  try {
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
    const ttsRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': elevenKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_flash_v2_5',
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.75,
            speed: req.body?.slow ? 0.8 : 1.0,
          },
        }),
      }
    );

    if (!ttsRes.ok) {
      throw new Error(`ElevenLabs status ${ttsRes.status}`);
    }

    const arrayBuf = await ttsRes.arrayBuffer();
    res.setHeader?.('Content-Type', 'audio/mpeg');
    res.status(200).send?.(Buffer.from(arrayBuf));
  } catch {
    res.status(200).json({
      cloudAvailable: false,
      provider: 'browser-fallback',
    });
  }
}
