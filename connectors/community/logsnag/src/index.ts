import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { createEvent } from './lib/actions/create-event';
import { newEventCreated } from './lib/triggers/new-event-created';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const logsnagAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Your LogSnag API key specific to the project',
});

export const logsnag = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'LogSnag',
  auth: logsnagAuth,
  logoUrl: 'asset:logos/logsnag.png',
  authors: [],
  actions: [
    createEvent,
    createCustomApiCallAction({
      auth: logsnagAuth,
      baseUrl: () => 'https://api.logsnag.com/v1',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [newEventCreated],
});
