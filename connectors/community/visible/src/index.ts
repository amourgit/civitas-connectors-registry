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
  logoUrl: 'asset:logos/visible.png',
  authors: [],
  actions: visibleActions,
  triggers: [],
});