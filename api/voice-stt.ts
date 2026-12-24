// Server hook for Indian-accent / Hinglish Speech-to-Text (e.g., Sarvam AI)
// Never expose SARVAM_API_KEY on the frontend.

export default async function handler(
  req: { method?: string; body?: { audioBase64?: string; languageCode?: string } },
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey) {
    res.status(200).json({
      cloudAvailable: false,
      provider: 'browser-fallback',
      message: 'SARVAM_API_KEY not configured; using browser SpeechRecognition fallback.',
    });
    return;
  }

  try {
    // Server-side Sarvam AI STT integration hook
    const response = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: {
        'api-subscription-key': sarvamKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audio: req.body?.audioBase64,
        language_code: req.body?.languageCode || 'hi-IN',
        model: 'saarika:v2',
      }),
    });

    if (!response.ok) {
      throw new Error(`Sarvam STT error ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json({
      cloudAvailable: true,
      provider: 'sarvam',
      transcript: data?.transcript || '',
    });
  } catch {
    res.status(200).json({
      cloudAvailable: false,
      provider: 'browser-fallback',
    });
  }
}
