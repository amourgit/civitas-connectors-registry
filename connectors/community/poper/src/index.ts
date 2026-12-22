import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { newLead } from './lib/triggers/new-lead';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const poper = createConnector({
  displayName: 'Poper',
  auth: ConnectorAuth.None(),
  categories: [ConnectorCategory.MARKETING],
  description:
    'AI popup builder that turns website visitors into leads and customers.',
  logoUrl: 'https://cdn.activepieces.com/pieces/poper.png',
  authors: ['thirstycode'],
  actions: [],
  triggers: [newLead],
});
