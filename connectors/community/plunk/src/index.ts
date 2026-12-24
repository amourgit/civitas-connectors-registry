import { createCustomApiCallAction } from '@civitas/connector-common';
import {
  createConnector,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sendTransactionalEmail } from './lib/actions/send-email';
import { trackEvent } from './lib/actions/track-event';
import { getContacts } from './lib/actions/get-contacts';
import { getContact } from './lib/actions/get-contact';
import { PLUNK_BASE_URL, plunkAuth } from './lib/auth';

export const plunk = createConnector({
  displayName: 'Plunk',
  description:
    'Open-source email platform for transactional emails, marketing campaigns, and contact management.',
  logoUrl: 'asset:logos/plunk.png',
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.COMMUNICATION],
  authors: [],
  auth: plunkAuth,
  actions: [
    sendTransactionalEmail,
    trackEvent,
    getContacts,
    getContact,
    createCustomApiCallAction({
      baseUrl: () => PLUNK_BASE_URL,
      auth: plunkAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.props.secretKey}`,
      }),
    }),
  ],
  triggers: [],
});
