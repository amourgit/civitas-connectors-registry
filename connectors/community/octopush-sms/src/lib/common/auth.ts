import { ConnectorAuth, Property } from '@civitas/connector-sdk';

const markdown = `

`;

export const octopushAuth = ConnectorAuth.CustomAuth({
  description: markdown,
  required: true,
  props: {
    api_login: Property.ShortText({
      displayName: 'API Login',
      description: ' Your Octopush API Login',
      required: true,
    }),
    api_key: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description: ' Your Octopush API Key',
      required: true,
    }),
  },
});
