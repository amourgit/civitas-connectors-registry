import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { knockAuth, KNOCK_API_BASE_URL, knockHeaders } from './lib/auth';
import { triggerWorkflow } from './lib/actions/trigger-workflow';
import { identifyUser } from './lib/actions/identify-user';
import { getUser } from './lib/actions/get-user';
import { deleteUser } from './lib/actions/delete-user';
import { getMessage } from './lib/actions/get-message';
import { listMessages } from './lib/actions/list-messages';

export const knock = createConnector({
  displayName: 'Knock',
  description:
    'Notification infrastructure for developers. Manage users, trigger workflows, and track messages.',
  auth: knockAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/knock.png',
  categories: [ConnectorCategory.COMMUNICATION],
  authors: ['Harmatta'],
  actions: [
    triggerWorkflow,
    identifyUser,
    getUser,
    deleteUser,
    getMessage,
    listMessages,
    createCustomApiCallAction({
      baseUrl: () => KNOCK_API_BASE_URL,
      auth: knockAuth,
      authMapping: async (auth) => knockHeaders(auth.secret_text),
    }),
  ],
  triggers: [],
});
