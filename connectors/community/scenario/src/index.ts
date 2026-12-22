import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BasicAuthCredentialValue } from '@civitas/connector-sdk';

export const scenarioAuth = ConnectorAuth.BasicAuth({
  description:
    'Follow [these instructions](https://docs.scenario.com/docs/get-api-key) to get your API key',
  required: true,
  username: Property.ShortText({
    displayName: 'API access key',
    description: 'Starts with "api_"',
    required: true,
  }),
  password: ConnectorAuth.SecretText({
    displayName: 'API secret',
    required: true,
  }),
});

export const scenario = createConnector({
  displayName: 'Scenario',
  auth: scenarioAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/scenario.png',
  authors: ['AdamSelene'],
  actions: [
    createCustomApiCallAction({
      baseUrl: () => `https://api.cloud.scenario.com/v1/`,
      auth: scenarioAuth,
      authMapping: async (auth) => {
        const { username, password } = auth;
        return {
          Authorization: `Basic ${Buffer.from(
            `${username}:${password}`
          ).toString('base64')}`,
        };
      },
    }),
  ],
  triggers: [],
});
