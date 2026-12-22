import { ConnectorAuth } from '@civitas/connector-sdk';

export const chatflyAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Enter your ChatFly API key',
  required: true,
});
