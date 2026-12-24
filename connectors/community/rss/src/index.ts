import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';

import { rssAiActions } from './lib/actions/ai';
import { rssNewItemListTrigger } from './lib/triggers/new-item-list-triggers';
import { rssNewItemTrigger } from './lib/triggers/new-item-trigger';

export const rssFeed = createConnector({
  requires: ['kv'],
	displayName: 'RSS Feed',
	description: 'Stay updated with RSS feeds',
	authors: [],
	logoUrl: 'asset:logos/rss.png',
	categories: [],
	auth: ConnectorAuth.None(),
	actions: [...rssAiActions],
	triggers: [rssNewItemTrigger, rssNewItemListTrigger],
});
