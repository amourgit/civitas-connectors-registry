import {
  httpClient,
  HttpMethod,
  HttpRequest,
} from '@civitas/connector-common';
import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { onEventChanged } from './lib/triggers/calendar-event';
import { onChangedData } from './lib/triggers/on-changed-data';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { eventsById } from './lib/actions/get-events-by-id';
import { weblingAuth } from './lib/auth';

export const webling = createConnector({
  requires: ['kv'],
  displayName: 'Webling',
  auth: weblingAuth,
  logoUrl: 'asset:logos/webling.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: [],
  actions: [eventsById],
  triggers: [onEventChanged, onChangedData],
});
