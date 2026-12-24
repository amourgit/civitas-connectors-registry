import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { newLead } from './lib/triggers/new-lead';
import { luxuryPresenceAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const luxuryPresence = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'Luxury Presence',
  auth: luxuryPresenceAuth,
  logoUrl: 'asset:logos/luxury-presence.png',
  description:
    'Luxury Presence is a software company designed for real estate agents. Their all-in-one platform combines a CRM, website builder, marketing tools, and more to help agents grow their business and close more deals.',
  categories: [ConnectorCategory.SALES_AND_CRM],
  authors: [],
  actions: [],
  triggers: [newLead],
});
