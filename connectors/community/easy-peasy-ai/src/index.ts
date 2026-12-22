import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { easyPeasyAiAuth } from './lib/common/auth';
import { customGeneratorText } from './lib/actions/custom-generator-text';
import { getAiTranscription } from './lib/actions/get-ai-transcription';
import { generateAiImage } from './lib/actions/generate-ai-image';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const easyPeasyAi = createConnector({
  displayName: 'Easy-Peasy.AI',
  description:
    'Create professional-quality music in any genre with just a text prompt. From hip-hop to classical, our AI generates custom tracks for your projects in seconds.',
  auth: easyPeasyAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/easy-peasy-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['sanket-a11y'],
  actions: [
    customGeneratorText,
    generateAiImage,
    getAiTranscription,
    createCustomApiCallAction({
      auth: easyPeasyAiAuth,
      baseUrl: () => `https://easy-peasy.ai`,
      authMapping: async (auth) => ({
        'Content-Type': 'application/json',
        'x-api-key': `${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
