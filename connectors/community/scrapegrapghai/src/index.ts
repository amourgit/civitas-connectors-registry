import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { scrapegraphaiAuth } from './lib/auth';
import { scrapegraphaiClient } from './lib/common/client';
import { smartScraperAction } from './lib/actions/smart-scraper';
import { localScraperAction } from './lib/actions/local-scraper';
import { markdownifyAction } from './lib/actions/convert-to-markdown';
import { scrapegraphaiAiActions } from './lib/actions/ai';

export const scrapegraphai = createConnector({
  displayName: 'ScrapeGraphAI',
  description: 'AI-powered web scraping and content extraction.',
  logoUrl: 'https://cdn.activepieces.com/pieces/scrapegraphai.jpg',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["OsamaHaikal"],
  auth: scrapegraphaiAuth,
  actions: [
    smartScraperAction,
    localScraperAction,
    markdownifyAction,
    ...scrapegraphaiAiActions,
    createCustomApiCallAction({
      baseUrl: () => scrapegraphaiClient.baseUrl(),
      props: {
        url: {
          description: `Full URL, or a path relative to ${scrapegraphaiClient.baseUrl()}`,
          placeholder: '/credits',
        },
      },
      auth: scrapegraphaiAuth,
      authMapping: async (auth) => ({
        'SGAI-APIKEY': `${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
