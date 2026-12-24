import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { predisAiActions } from './lib/actions';
import { predisAiTriggers } from './lib/triggers';

export const predisAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description:
    'In Predis.ai, go to Pricing & Account -> Rest API to generate an API key.',
});

export const predisAi = createConnector({
  requires: ['public-url'],
  displayName: 'Predis.ai',
  description: 'AI-powered social media content creation platform. Generate posts, videos, carousels, images, quotes, and memes with automated creation and webhook notifications.',
  auth: predisAiAuth,
  logoUrl: 'asset:logos/predis-ai.png',
  authors: [],
  actions: predisAiActions,
  triggers: predisAiTriggers,
});