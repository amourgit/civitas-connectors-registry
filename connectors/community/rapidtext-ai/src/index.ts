import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { generateArticleAction } from './lib/actions/generate-article';
import { sendPromptAction } from './lib/actions/send-prompt';
import { rapidTextAiAuth } from './lib/common/auth';

export const rapidtextAi = createConnector({
  displayName: 'RapidText AI',
  auth: rapidTextAiAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: 'https://cdn.activepieces.com/pieces/rapidtext-ai.png',
  authors: ['kishanprmr'],
  actions: [generateArticleAction, sendPromptAction],
  triggers: [],
});
