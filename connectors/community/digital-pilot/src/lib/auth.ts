import { ConnectorAuth } from '@civitas/connector-sdk';

export const digitalPilotAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Enter your DigitalPilot API key',
  required: true,
});
