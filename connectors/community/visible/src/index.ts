import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { visibleActions } from './lib/actions';

export const visibleAuth = ConnectorAuth.SecretText({
  displayName: 'Access Token',
  required: true,
  description: 'Enter your Visible access token.',
});

export const visible = createConnector({
  displayName: 'Visible',
  auth: visibleAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/visible.png',
  authors: ['onyedikachi-david'],
  actions: visibleActions,
  triggers: [],
});