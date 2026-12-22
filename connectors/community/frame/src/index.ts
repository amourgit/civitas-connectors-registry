import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { frameCommon } from './lib/common';
import { triggers } from './lib/triggers';

const markdownPropertyDescription = `
To get your developer token:
1. Go to [developer.frame.io/app/tokens](https://developer.frame.io/app/tokens) and sign in.
2. Click **Create a Token** and give it a description.
3. Click **Select all scopes**, so the triggers can register webhooks.
4. Submit, then copy the token and paste it here.
`;

export const frameAuth = ConnectorAuth.SecretText({
  displayName: 'Developer Token',
  description: markdownPropertyDescription,
  required: true,
});

export const frame = createConnector({
  displayName: 'Frame',
  description: 'Video review and collaboration platform',

  auth: frameAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/frameio.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ["kanarelo","kishanprmr","MoShizzle","abuaboud"],
  actions: [
    createCustomApiCallAction({
      baseUrl: () => frameCommon.baseUrl,
      auth: frameAuth,
      props: {
        url: {
          description: `Full URL, or a path relative to ${frameCommon.baseUrl}`,
          placeholder: '/accounts',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers,
});
