import { ConnectorAuth } from '@civitas/connector-sdk';

const markdownDescription = `
You can obtain an API key from **Settings->Integrations->API Keys**.
`;

export const instantlyAiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: markdownDescription,
  required: true,
})
