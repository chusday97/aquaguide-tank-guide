import {assistantAskOutputSchema, type AssistantAskOutput} from '../../modules/assistant/assistant.schema';

/**
 * Care Q&A belongs to the current browser tab, not the Guide drawer.
 * Do not persist tank identifiers or credentials in this lightweight log.
 * An answerMode:null preliminary response is still a real conversation turn.
 */
export type CareQaTurn={
  question:string;
  displayQuestion:string;
  // API history must include an answered observation even when the actual
  // request question stayed the same and details were passed as context.
  historyQuestion?:string;
  response:AssistantAskOutput;
};
const KEY = 'aquaguide:care-qa:persisted-conversation:v2';
const LEGACY_KEY = 'aquaguide:care-qa:tab-conversation:v1';
export const MAX_VISIBLE_TURNS = 24;

export const readCareQaConversation = (): CareQaTurn[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY) || window.sessionStorage.getItem(LEGACY_KEY);
    if (!raw || raw.length > 300_000) return [];
    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) return [];
    const turns: CareQaTurn[] = [];
    for (const item of saved.slice(-MAX_VISIBLE_TURNS)) {
      if (!item || typeof item !== 'object') continue;
      const value = item as Record<string, unknown>;
      if (typeof value.question !== 'string' || !value.question.trim() || value.question.length > 1200) continue;
      const parsed = assistantAskOutputSchema.safeParse(value.response);
      if (!parsed.success) continue;
      turns.push({
        question: value.question,
        displayQuestion: typeof value.displayQuestion === 'string' && value.displayQuestion.length <= 1200
          ? value.displayQuestion : value.question,
        historyQuestion: typeof value.historyQuestion === 'string' && value.historyQuestion.length <= 1500
          ? value.historyQuestion : undefined,
        response: parsed.data,
      });
    }
    return turns;
  } catch { return []; }
};

export const writeCareQaConversation = (turns: CareQaTurn[]): void => {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(turns.slice(-MAX_VISIBLE_TURNS));
    window.localStorage.setItem(KEY, serialized);
    window.sessionStorage.setItem(LEGACY_KEY, serialized);
  } catch { /* Private mode, disabled storage or quota: keep in-memory turns. */ }
};

export const clearCareQaConversation = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
    window.sessionStorage.removeItem(LEGACY_KEY);
  } catch { /* Keep in-memory only. */ }
};

export const getCareQaRequestHistory=(turns:CareQaTurn[])=>turns
  .flatMap(turn=>[
    {role:'user' as const,content:(turn.historyQuestion||turn.question).slice(0,1200)},
    {role:'assistant' as const,content:turn.response.answer.slice(0,1200)},
  ])
  .slice(-8);
