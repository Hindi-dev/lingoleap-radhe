import { supabase } from '../lib/supabase';
import type { MistakeTag, TutorTurn } from '../types/bhashasetu';

/**
 * Persists a tutor turn to Supabase `tutor_turns` (non-blocking, safe when offline/unauthenticated).
 */
export async function syncTutorTurnToSupabase(turn: TutorTurn): Promise<void> {
  if (!supabase) return;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('tutor_turns').insert({
      session_id: turn.sessionId,
      user_id: user.id,
      user_transcript: turn.userTranscript,
      ai_reply: turn.aiReply,
      hindi_correction: turn.hindiCorrection || null,
      target_rule_used: turn.targetRuleUsed,
      mistake_tag: turn.mistakeTag || 'none',
    });
  } catch {
    // Non-blocking: local Zustand state remains source of truth offline
  }
}

/**
 * Upserts a mistake into Supabase `mistake_bank` whenever mistake_tag !== 'none'.
 */
export async function upsertMistakeBankToSupabase(params: {
  mistakeTag: MistakeTag;
  prompt: string;
  expectedAnswer: string;
  userAnswer?: string;
  explanationHi: string;
}): Promise<void> {
  if (!supabase || params.mistakeTag === 'none') return;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('mistake_bank').upsert(
      {
        user_id: user.id,
        concept_tag: params.mistakeTag,
        prompt: params.prompt,
        expected_answer: params.expectedAnswer,
        user_answer: params.userAnswer || null,
        explanation_hi: params.explanationHi,
        repetitions: 0,
        next_review_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,prompt' }
    );
  } catch {
    // Non-blocking fallback
  }
}
