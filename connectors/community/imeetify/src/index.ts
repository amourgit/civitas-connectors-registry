import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { appointmentEvent } from './lib/triggers/appointment-event';

export const imeetify = createConnector({
  requires: ['public-url'],
  displayName: 'iMeetify',
  description:
    'Online appointment scheduling: receive appointment confirmation and cancellation events via webhook.',
  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/imeetify.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: [],
  actions: [],
  triggers: [appointmentEvent],
});
