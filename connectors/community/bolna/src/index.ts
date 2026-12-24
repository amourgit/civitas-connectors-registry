import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { bolnaaiAuth } from './lib/common/auth';
import { makePhoneCall } from './lib/actions/make-phone-call';
import { callCompletionReport } from './lib/triggers/call-completion-report';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const bolna = createConnector({
  requires: ['public-url'],
  displayName: 'Bolna AI',
  auth: bolnaaiAuth,
  logoUrl: 'asset:logos/bolna.png',
  authors: [],
  actions: [
    makePhoneCall,
    createCustomApiCallAction({
      auth: bolnaaiAuth,
      baseUrl: () => 'https://api.bolna.ai',
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [callCompletionReport],
});
