import { ConnectorAuth } from '@civitas/connector-sdk';

export const openPhoneAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description:
    'Enter your OpenPhone API key. You can generate one from the API tab in your workspace settings.',
});
