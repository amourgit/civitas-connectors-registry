import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { appointmentEvent } from './lib/triggers/appointment-event';

export const imeetify = createConnector({
  displayName: 'iMeetify',
  description:
    'Online appointment scheduling: receive appointment confirmation and cancellation events via webhook.',
  auth: ConnectorAuth.None(),
  logoUrl: 'https://cdn.activepieces.com/pieces/imeetify.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ['sanket-a11y'],
  actions: [],
  triggers: [appointmentEvent],
});
