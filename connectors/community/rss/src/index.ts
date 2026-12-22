import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';

import { rssAiActions } from './lib/actions/ai';
import { rssNewItemListTrigger } from './lib/triggers/new-item-list-triggers';
import { rssNewItemTrigger } from './lib/triggers/new-item-trigger';

export const rssFeed = createConnector({
	displayName: 'RSS Feed',
	description: 'Stay updated with RSS feeds',
	authors: ['Abdallah-Alwarawreh', 'kishanprmr', 'khaledmashaly', 'abuaboud', 'Kevinyu-alan', 'OdaiAhmed99'],
	logoUrl: 'https://cdn.activepieces.com/pieces/rss.png',
	categories: [],
	auth: ConnectorAuth.None(),
	actions: [...rssAiActions],
	triggers: [rssNewItemTrigger, rssNewItemListTrigger],
});
