import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createChatCompletionAction } from './lib/actions/create-chat-completion';
import { perplexityAiAuth } from './lib/auth';
import { perplexityAiAiActions } from './lib/actions/ai';

export const perplexityAi = createConnector({
  displayName: 'Perplexity AI',
  auth: perplexityAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/perplexity-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  description: 'AI powered search engine',
  authors: ['kishanprmr', 'AbdulTheActivePiecer'],
  actions: [createChatCompletionAction, ...perplexityAiAiActions],
  triggers: [],
});
