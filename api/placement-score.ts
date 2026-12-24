import type { CefrLevel } from '../types/bhashasetu';

interface PlacementAnswerInput {
  questionId: string;
  section: 'grammar' | 'reading' | 'writing' | 'speaking';
  cefrLevel: CefrLevel;
  conceptTag: string;
  isCorrect: boolean;
}

export default async function handler(
  req: { method?: string; body?: { answers?: PlacementAnswerInput[] } },
  res: { status: (code: number) => { json: (data: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const answers = req.body?.answers || [];
  const levelWeights: Record<CefrLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4 };

  let earned = 0;
  let maxPossible = 0;
  const strengths = new Set<string>();
  const weakAreas = new Set<string>();

  for (const ans of answers) {
    const w = levelWeights[ans.cefrLevel] || 1;
    maxPossible += w;
    if (ans.isCorrect) {
      earned += w;
      strengths.add(ans.conceptTag);
    } else {
      weakAreas.add(ans.conceptTag);
    }
  }

  const ratio = maxPossible > 0 ? earned / maxPossible : 0;
  let placedLevel: CefrLevel = 'A1';
  if (ratio >= 0.8 && earned >= 10) placedLevel = 'B2';
  else if (ratio >= 0.6 && earned >= 6) placedLevel = 'B1';
  else if (ratio >= 0.35) placedLevel = 'A2';

  res.status(200).json({
    placedLevel,
    score: Math.round(ratio * 100),
    strengths: Array.from(strengths).filter((s) => !weakAreas.has(s)),
    weakAreas: Array.from(weakAreas),
  });
}
