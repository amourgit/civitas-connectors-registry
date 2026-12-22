import { createConnector } from '@civitas/connector-sdk';
import { askAvian } from './lib/actions/ask-avian';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { avianAuth } from './lib/auth';

export const avian = createConnector({
  displayName: 'Avian',
  description: 'Integrate with Avian  to leverage its powerful language models for generating human-like text based on your prompts.',
  auth: avianAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: 'https://cdn.activepieces.com/pieces/avian.png',
  authors: ['avianion'],
  actions: [askAvian],
  triggers: [],
});
