import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';

import { hackernewsAiActions } from './lib/actions/ai';
import { fetchTopStoriesAction } from './lib/actions/fetch-top-stories';
import { hackernewsClient } from './lib/common/client';

export const hackernews = createConnector({
	displayName: 'Hacker News',
	description: 'A social news website',

	logoUrl: 'https://cdn.activepieces.com/pieces/hackernews.png',
	auth: ConnectorAuth.None(),
	categories: [],
	authors: ['kishanprmr', 'AbdulTheActivePiecer', 'khaledmashaly', 'abuaboud'],
	actions: [
		fetchTopStoriesAction,
		...hackernewsAiActions,
		createCustomApiCallAction({
			baseUrl: () => hackernewsClient.baseUrl(),
			props: {
				url: {
					description: `Full URL, or a path relative to\n${hackernewsClient.baseUrl()}`,
					placeholder: '/topstories.json',
				},
				headers: {
					description: 'The Hacker News API needs no authentication.',
				},
			},
		}),
	],
	triggers: [],
});
