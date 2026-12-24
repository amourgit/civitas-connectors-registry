import { createConnector } from '@civitas/connector-sdk';
import { humeAiAuth } from './lib/common/auth';
import { generateTextToSpeech } from './lib/actions/generate-text-to-speech';
import { generateSpeechFromFile } from './lib/actions/generate-speech-from-file';
import { createVoice } from './lib/actions/create-voice';
import { deleteVoice } from './lib/actions/delete-voice';
import { analyzeEmotionsFromUrl } from './lib/actions/analyze-emotions-from-url';
import { getEmotionResults } from './lib/actions/get-emotion-results';
import { newVoiceTrigger } from './lib/triggers/new-voice';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const humeAi = createConnector({
  requires: ['kv', 'files'],
  displayName: 'Hume AI',
  auth: humeAiAuth,
  logoUrl: 'asset:logos/hume-ai.png',
  authors: [],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [
    generateTextToSpeech,
    generateSpeechFromFile,
    createVoice,
    deleteVoice,
    analyzeEmotionsFromUrl,
    getEmotionResults,
  ],
  triggers: [newVoiceTrigger],
});
