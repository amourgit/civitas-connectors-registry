import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { searchAction } from './lib/actions/search';
import { extractAction } from './lib/actions/extract';
import { crawlWebsiteAction } from './lib/actions/ai/crawl-website';
import { mapWebsiteAction } from './lib/actions/ai/map-website';
import { startResearchTaskAction } from './lib/actions/ai/start-research-task';
import { getResearchTaskAction } from './lib/actions/ai/get-research-task';
import { getUsageAction } from './lib/actions/ai/get-usage';
import { tavilyAuth } from './lib/auth';

export const tavily = createConnector({
	displayName: 'Tavily',
	description: 'Search engine tailored for AI agents.',
	logoUrl: 'https://cdn.activepieces.com/pieces/tavily.jpg',
	categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
	authors: ['OsamaHaikal'],
	auth: tavilyAuth,
	actions: [
		searchAction,
		extractAction,
		crawlWebsiteAction,
		mapWebsiteAction,
		startResearchTaskAction,
		getResearchTaskAction,
		getUsageAction,
		createCustomApiCallAction({
			baseUrl: () => 'https://api.tavily.com',
			auth: tavilyAuth,
			props: {
				url: {
					description: 'Full URL, or a path relative to https://api.tavily.com',
					placeholder: '/usage',
				},
			},
			authMapping: async (auth) => ({ Authorization: `Bearer ${auth.secret_text}` }),
		})
	],
	triggers: [],
});
