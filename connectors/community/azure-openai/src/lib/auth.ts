import { ConnectorAuth, Property } from '@civitas/connector-sdk';

export const azureOpenaiAuth = ConnectorAuth.CustomAuth({
  props: {
    endpoint: Property.ShortText({
      displayName: 'Endpoint',
      description: 'https://<resource name>.openai.azure.com/',
      required: true,
    }),
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description:
        'Use the Azure Portal to browse to your OpenAI resource and retrieve an API key',
      required: true,
    }),
  },
  required: true,
});
