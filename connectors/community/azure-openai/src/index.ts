import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { askGpt } from './lib/actions/ask-gpt';
import { azureOpenaiAuth } from './lib/auth';

export const azureOpenai = createConnector({
  displayName: 'Azure OpenAI',
  description: 'Powerful AI tools from Microsoft',
  auth: azureOpenaiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/azure-openai.png',
  authors: ["MoShizzle","abuaboud"],
  actions: [
    askGpt,
    createCustomApiCallAction({
      auth: azureOpenaiAuth,
      props: {
        url: {
          description: 'Full URL, or a path relative to your Azure OpenAI endpoint.',
          placeholder: '/openai/models',
        },
        queryParams: {
          description: 'Most Azure paths need api-version, e.g. 2024-10-21.',
        },
      },
      baseUrl: (auth) => (auth ? auth.props.endpoint : ''),
      authMapping: async (auth) => ({
        'api-key': auth.props.apiKey,
      }),
    }),
  ],
  triggers: [],
});
