import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createChatCompletionAction } from './lib/actions/create-chat-completion';
import { perplexityAiAuth } from './lib/auth';
import { perplexityAiAiActions } from './lib/actions/ai';

export const perplexityAi = createConnector({
  requires: ['files'],
  displayName: 'Perplexity AI',
  auth: perplexityAiAuth,
  logoUrl: 'asset:logos/perplexity-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  description: 'AI powered search engine',
  authors: [],
  actions: [createChatCompletionAction, ...perplexityAiAiActions],
  triggers: [],
});
