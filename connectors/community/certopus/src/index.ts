import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { createCredential } from './lib/actions/create-credential';
import { certopusCommon } from './lib/common';
import { certopusAuth } from './lib/auth';

export const certopus = createConnector({
  displayName: 'Certopus',
  description: 'Your certificates, made simple',
  logoUrl: 'asset:logos/certopus.png',
  categories: [],
  authors: [],
  auth: certopusAuth,
  actions: [
    createCredential,
    createCustomApiCallAction({
      baseUrl: () => certopusCommon.baseUrl,
      auth: certopusAuth,
      authMapping: async (auth) => ({
        'x-api-key': auth.secret_text,
      }),
      props: {
        url: {
          description: `Full URL, or a path relative to ${certopusCommon.baseUrl}`,
          placeholder: '/organisations',
        },
      },
    }),
  ],
  triggers: [],
});
