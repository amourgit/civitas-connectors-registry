import { ConnectorAuth } from '@civitas/connector-sdk';

export const metatextAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Contact support@metatext.io to get your API key.',
  required: true,
});
