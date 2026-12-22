import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { webscrapingAiAiActions } from './lib/actions/ai';
import { askAQuestionAboutTheWebPageAction } from './lib/actions/ask-a-question-about-the-web-page';
import { extractStructuredDataAction } from './lib/actions/extract-structured-data';
import { getAccountInformationAction } from './lib/actions/get-account-information';
import { getPageHtmlAction } from './lib/actions/get-page-html';
import { scrapeWebsiteTextAction } from './lib/actions/scrape-website-text';
import { webscrapingAiAuth } from './lib/auth';
import { webscrapingAiClient } from './lib/common/client';

export const webscrapingAi = createConnector({
  displayName: 'WebScraping AI',
  auth: webscrapingAiAuth,
  description: 'Scrape web pages and pull data out of them with AI.',
  categories: [ConnectorCategory.DEVELOPER_TOOLS, ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: 'https://cdn.activepieces.com/pieces/webscraping-ai.png',
  authors: ['LuizDMM', 'onyedikachi-david'],
  actions: [
    askAQuestionAboutTheWebPageAction,
    getPageHtmlAction,
    scrapeWebsiteTextAction,
    extractStructuredDataAction,
    getAccountInformationAction,
    ...webscrapingAiAiActions,
    createCustomApiCallAction({
      auth: webscrapingAiAuth,
      baseUrl: () => webscrapingAiClient.baseUrl(),
      authLocation: 'queryParams',
      authMapping: async (auth) => ({ api_key: auth.secret_text }),
      props: {
        url: {
          description: `Full URL, or a path relative to ${webscrapingAiClient.baseUrl()}`,
          placeholder: '/account',
        },
      },
    }),
  ],
  triggers: [],
});
