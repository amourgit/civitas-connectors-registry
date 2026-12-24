import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { livesessionAuth } from './lib/common/auth';
import { sessionEvent } from './lib/triggers/session-event';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const livesession = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'LiveSession',
  auth: livesessionAuth,
  description:
    'LiveSession is the analytics platform that helps businesses scale up based on data.',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: 'asset:logos/livesession.png',
  authors: [],
  actions: [
    createCustomApiCallAction({
      auth: livesessionAuth,
      baseUrl: () => 'https://api.livesession.io/v1',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [sessionEvent],
});
