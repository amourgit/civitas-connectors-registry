import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { generateVideo } from './lib/actions/generate-video';
import { generatePodcast } from './lib/actions/generate-podcast';
import { generateAiImage } from './lib/actions/generate-ai-image';
import { generateAiCaptions } from './lib/actions/generate-ai-captions';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { vadooAiAuth } from './lib/auth';

export const vadooAi = createConnector({
  displayName: 'Vadoo AI',
  auth: vadooAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/vadoo-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['fortunamide'],
  actions: [
    generateVideo,
    generatePodcast,
    generateAiImage,
    generateAiCaptions,
  ],
  triggers: [],
});
