
import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createSession } from './lib/actions/create-session';
import { getSessionDetails } from './lib/actions/get-session-details';
import { sendMessage } from './lib/actions/send-message';

export const devinAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Your Devin API key (used in the Authorization header).',
});

export const devin = createConnector({
  displayName: 'Devin AI',
  description: 'AI-powered engineering assistant for automating development tasks, code generation, and technical conversations.',
  logoUrl: 'https://cdn.activepieces.com/pieces/devin.png',
  auth: devinAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['ahmad-swanblocks'],
  actions: [
    createSession,
    getSessionDetails,
    sendMessage,
  ],
  triggers: [],
});    
    