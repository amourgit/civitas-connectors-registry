import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { heymarketSmsAuth } from './lib/common/auth';
import { createOrUpdateContact } from './lib/actions/create-or-update-contact';
import { sendCustomMessage } from './lib/actions/send-custom-message';
import { sendTemplateMessage } from './lib/actions/send-template-message';
import { updateList } from './lib/actions/update-list';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { chatStarted } from './lib/triggers/chat-started-';
import { newOrUpdatedContact } from './lib/triggers/new-or-updated-contact';

export const heymarketSms = createConnector({
  displayName: 'Heymarket SMS',
  auth: heymarketSmsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/heymarket-sms.png',
  authors: ['sanket-a11y'],
  description:
    'Heymarket is a business texting platform that gives you the power to engage with people using shared inboxes. ',
  categories: [ConnectorCategory.COMMERCE],
  actions: [
    createOrUpdateContact,
    sendCustomMessage,
    sendTemplateMessage,
    updateList,
    createCustomApiCallAction({
      auth: heymarketSmsAuth,
      baseUrl: () => 'https://api.heymarket.com',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [chatStarted, newOrUpdatedContact],
});
