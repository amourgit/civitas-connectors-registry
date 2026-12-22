import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { chatGemini } from './lib/actions/chat-gemini.action';
import { countTokensAction } from './lib/actions/count-tokens.action';
import { createVideoAction } from './lib/actions/create-video.action';
import { generateContentFromImageAction } from './lib/actions/generate-content-from-image.action';
import { generateContentAction } from './lib/actions/generate-content.action';
import { generateEmbeddingsAction } from './lib/actions/generate-embeddings.action';
import { generateImageAction } from './lib/actions/generate-image.action';
import { listModelsAction } from './lib/actions/list-models.action';
import { textToSpeechAction } from './lib/actions/text-to-speech.action';
import { generateContentWithFileSearchAction } from './lib/actions/generate-content-with-file-search';
import { googleGeminiAuth } from './lib/auth';

export const googleGemini = createConnector({
  displayName: 'Google Gemini',
  auth: googleGeminiAuth,
  description: 'Generate text, images, video and speech with Google Gemini.',
  logoUrl: 'https://cdn.activepieces.com/pieces/google-gemini.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["pfernandez98","kishanprmr","MoShizzle","AbdulTheActivePiecer","abuaboud"],
  actions: [
    generateContentAction,
    generateContentWithFileSearchAction,
    generateContentFromImageAction,
    chatGemini,
    textToSpeechAction,
    createVideoAction,
    generateImageAction,
    listModelsAction,
    generateEmbeddingsAction,
    countTokensAction,
    createCustomApiCallAction({
      baseUrl: () => 'https://generativelanguage.googleapis.com/v1beta',
      auth: googleGeminiAuth,
      authMapping: async (auth) => ({ key: auth.secret_text }),
      authLocation: 'queryParams',
    }),
  ],
  triggers: [],
});
