import { createConnector } from '@civitas/connector-sdk';
import { dataFuelAuth } from './lib/common/auth';
import { crawlWebsiteAction } from './lib/actions/crawl-website';
import { scrapeWebsiteAction } from './lib/actions/scrape-website';
import { getScrapeAction } from './lib/actions/get-scrape-result';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/constants';

export const datafuel = createConnector({
	displayName: 'DataFuel',
	auth: dataFuelAuth,
	logoUrl: 'https://cdn.activepieces.com/pieces/datafuel.png',
	authors: ['kishanprmr'],
	actions: [
		crawlWebsiteAction,
		scrapeWebsiteAction,
		getScrapeAction,
		createCustomApiCallAction({
			auth: dataFuelAuth,
			baseUrl: () => BASE_URL,
			authMapping: async (auth) => {
				return {
					Authorization: `Bearer ${auth.secret_text}`,
				};
			},
		}),
	],
	triggers: [],
});
