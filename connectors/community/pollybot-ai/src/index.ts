import { createConnector } from '@civitas/connector-sdk';
import { pollybotAuth } from './lib/auth';
import { createLead } from './lib/actions/create-lead';
import { getLead } from './lib/actions/get-lead';
import { updateLead } from './lib/actions/update-lead';
import { deleteLead } from './lib/actions/delete-lead';
import { listLeads } from './lib/actions/list-leads';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { newLead } from './lib/triggers/new-lead';

export const pollybotAi = createConnector({
  displayName: 'PollyBot AI',
  description: 'Automate lead management with PollyBot AI chatbot integration.',
  auth: pollybotAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/pollybot-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['Trayshmhirk', 'sanket-a11y'],
  actions: [createLead, getLead, updateLead, deleteLead, listLeads],
  triggers: [newLead],
});
