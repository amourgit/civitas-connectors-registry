import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { encodeVideoAction } from './lib/actions/encode-video';

export const slashedAuth = ConnectorAuth.SecretText({
  displayName: 'API Token',
  description:
    'Your Bearer Token from the slashed.cloud dashboard. Go to your service settings to find or generate it.',
  required: true,
  validate: async ({ auth }: { auth: string }) => {
    if (auth && auth.trim().length > 0) {
      return { valid: true };
    }
    return { valid: false, error: 'API Token must not be empty.' };
  },
});

export const slashed = createConnector({
  displayName: 'SlashedCloud',
  description: 'AV1 video encoding and transcoding via slashed.cloud.',
  auth: slashedAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/slashed.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ['sanket-a11y'],
  actions: [
    encodeVideoAction,
    createCustomApiCallAction({
      baseUrl: () => 'https://venc.slashed.cloud',
      auth: slashedAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
