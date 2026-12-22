import { createConnector } from '@civitas/connector-sdk';
import { octopushAuth } from './lib/common/auth';
import { addContact } from './lib/actions/add-contact';
import { sendANewSms } from './lib/actions/send-a-new-sms';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/client';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const octopushSms = createConnector({
  displayName: 'Octopush SMS',
  auth: octopushAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/octopush-sms.png',
  description:
    'Send bulk messaging for your promotions, order tracking, appointment reminders, voice messages, one-time passwords (OTP), 2-way chat sms and much more!',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.COMMUNICATION],
  actions: [
    addContact,
    sendANewSms,
    createCustomApiCallAction({
      auth: octopushAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => {
        return {
          'api-key': auth.props.api_key,
          'api-login': auth.props.api_login,
        };
      },
    }),
  ],
  triggers: [],
});
