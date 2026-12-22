import { ConnectorAuth } from '@civitas/connector-sdk';

export const chainAwareAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Enter your ChainAware API key.',
});
