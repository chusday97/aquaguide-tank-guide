import { apiRequest } from '../../services/api/api-client';
import { loggerService } from '../../services/logger/logger.service';
import { assistantAskInputSchema, assistantAskOutputSchema, AssistantAskOutput } from './assistant.schema';
import { askAquariumWithProgress, type QaProgressStage, type QaKnowledgeSummary } from './assistant.stream';

export const assistantService = {
  askWithProgress: async (
    input:unknown,onProgress:(stage:QaProgressStage,detail?:string)=>void,signal?:AbortSignal,
    onHeartbeat?:(stage:QaProgressStage,elapsedMs:number)=>void,
    onKnowledgeSummary?:(summary:QaKnowledgeSummary)=>void,
    onToken?:(token:string)=>void,
  ):Promise<AssistantAskOutput>=>{
    const parsed=assistantAskInputSchema.parse(input);
    return askAquariumWithProgress(parsed,onProgress,signal,onHeartbeat,onKnowledgeSummary,onToken);
  },
  ask: async (input: unknown): Promise<AssistantAskOutput> => {
    const parsed = assistantAskInputSchema.safeParse(input);
    if (!parsed.success) {
      loggerService.warn({
        module: 'assistant',
        action: 'ask',
        message: 'Assistant ask input failed schema validation',
        details: parsed.error.flatten(),
      });
      return {
        answer: '问题内容为空，请先输入你想咨询的养鱼问题。',
        answerMode: null,
        risk: 'low',
        requiresClarification: false,
        mentionedSpeciesIds: [],
        suggestedActions: [],
        sources: [],
        grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
      };
    }

    try {
      const response = await apiRequest<AssistantAskOutput>('/aquarium-qa/ask', {
        method: 'POST',
        authenticated: 'optional',
        body: {
          question: parsed.data.question,
          history: parsed.data.history,
          context: parsed.data.context,
        },
      });
      const normalized = assistantAskOutputSchema.parse(response);
      loggerService.info({
        module: 'assistant',
        action: 'ask',
        message: 'Grounded Aquarium Q&A answer completed',
      });
      return normalized;
    } catch (error) {
      loggerService.error({
        module: 'assistant',
        action: 'ask',
        message: 'Grounded Aquarium Q&A request failed',
        details: error,
      });
      return {
        answer: '问答服务暂时不可用。你仍可以使用图鉴、养护指南和混养判断继续查询。',
        answerMode: null,
        risk: 'low',
        requiresClarification: false,
        mentionedSpeciesIds: [],
        suggestedActions: [],
        sources: [],
        grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
      };
    }
  },
};
