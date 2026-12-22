import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import {
  createCustomApiCallAction,
  HttpHeaders,
} from '@civitas/connector-common';

export const DATO_BASE_URL = 'https://site-api.datocms.com';

export const datoAuth = ConnectorAuth.CustomAuth({
  required: true,
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API key',
      required: true,
    }),
    environment: Property.ShortText({
      displayName: 'Environment',
      description: 'Optional sandbox environment',
      required: false,
    }),
  },
});

type DatoAuthType = {
  apiKey: string;
  environment?: string;
};

export const datocms = createConnector({
  displayName: 'Dato CMS',
  description: 'Dato is a modern headless CMS',
  auth: datoAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/datocms.png',
  authors: ['AdamSelene'],
  actions: [
    createCustomApiCallAction({
      auth: datoAuth,
      baseUrl: () => DATO_BASE_URL,
      authMapping: async (auth) => {
        const { apiKey, environment } = auth.props;
        const headers: HttpHeaders = {
          Accept: 'application/json',
          'Content-Type': 'application/vnd.api+json',
          'X-Api-Version': '3',
          Authorization: `Bearer ${apiKey}`,
        };
        if (environment) {
          headers['X-Environment'] = environment;
        }
        return headers;
      },
    }),
  ],
  triggers: [],
});
