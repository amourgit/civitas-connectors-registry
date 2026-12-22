import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { millionVerifierAuth } from './lib/auth';
import { millionVerifierClient } from './lib/common/client';
import { verifyEmail } from './lib/actions/verify-email';
import { millionVerifierAiActions } from './lib/actions/ai';

export const millionverifier = createConnector({
  displayName: 'MillionVerifier',
  auth: millionVerifierAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/millionverifier.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.COMMUNICATION],
  description: 'MillionVerifier is an email verifier service and API',
  actions: [
    verifyEmail,
    ...millionVerifierAiActions,
    createCustomApiCallAction({
      auth: millionVerifierAuth,
      baseUrl: () => millionVerifierClient.baseUrl(),
      authLocation: 'queryParams',
      authMapping: async (auth) => ({
        api: auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
