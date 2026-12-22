import { ConnectorAuth, Property } from '@civitas/connector-sdk';

export const roeAiAuth = ConnectorAuth.CustomAuth({
  displayName: 'Roe AI Auth',
  description: 'Authenticate with Roe AI using your API key',
  props: {
    apiKey: Property.ShortText({
      displayName: 'API Key',
      description: 'Enter your Roe AI API key',
      required: true,
    }),
    organization_id: Property.ShortText({
      displayName: 'Organization ID',
      description: 'Enter your Roe AI Organization ID',
      required: true,
    }),
  },
  required: true,
});
