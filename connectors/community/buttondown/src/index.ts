import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { buttondownAuth } from './lib/common/auth';
import { createSubscriber } from './lib/actions/create-subscriber';
import { listSubscribers } from './lib/actions/list-subscribers';
import { sendEmail } from './lib/actions/send-email';
import { customApiCall } from './lib/actions/custom-api-call';
import { buttondownNewSubscriber } from './lib/triggers/new-subscriber';
import { buttondownSubscriberConfirmed } from './lib/triggers/subscriber-confirmed';
import { buttondownEmailSent } from './lib/triggers/email-sent';

export const buttondown = createConnector({
  displayName: 'Buttondown',
  description: 'Automate your Buttondown newsletter workflows.',
  auth: buttondownAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/buttondown.png',
  authors: ['jacksbox-cassandra'],
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.COMMUNICATION],
  actions: [createSubscriber, listSubscribers, sendEmail, customApiCall],
  triggers: [
    buttondownNewSubscriber,
    buttondownSubscriberConfirmed,
    buttondownEmailSent,
  ],
});
