import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { newLead } from './lib/triggers/new-lead';
import { luxuryPresenceAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const luxuryPresence = createConnector({
  displayName: 'Luxury Presence',
  auth: luxuryPresenceAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/luxury-presence.png',
  description:
    'Luxury Presence is a software company designed for real estate agents. Their all-in-one platform combines a CRM, website builder, marketing tools, and more to help agents grow their business and close more deals.',
  categories: [ConnectorCategory.SALES_AND_CRM],
  authors: ['sanket-a11y'],
  actions: [],
  triggers: [newLead],
});
