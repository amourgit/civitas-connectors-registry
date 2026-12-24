import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const ashbyAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API key',
      required: true,
    }),
  },
});

export const ashby = createConnector({
  displayName: 'Ashby',
  auth: ashbyAuth,
  logoUrl: 'asset:logos/ashby.png',
  authors: [],
  actions: [
    createCustomApiCallAction({
      baseUrl: () => `https://api.ashbyhq.com/`,
      auth: ashbyAuth,
      authMapping: async (auth) => {
        const { apiKey } = auth.props;
        return {
          Authorization: `Basic ${Buffer.from(`${apiKey}:`).toString(
            'base64'
          )}`,
          'Content-Type': 'application/json',
        };
      },
    }),
  ],
  triggers: [],
});
