import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { realTimeWebSearch } from './lib/actions/real-time-data';
import { sportsNewsSearch } from './lib/actions/sports-news';
import { stockMarketDataSearch } from './lib/actions/stock-market-data';
import { lifestyleNewsSearch } from './lib/actions/lifestyle-news';

export const dappierAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Create an API key in your [Dappier dashboard](https://platform.dappier.com/profile/api-keys) and paste it here.',
});

export const dappier = createConnector({
  displayName: 'Dappier',
  logoUrl: 'https://cdn.activepieces.com/pieces/dappier.png',
  description: 'Enable fast, free real-time web search and access premium data from trusted media brands—news, financial markets, sports, entertainment, weather, and more. Build powerful AI agents with Dappier',
  auth: dappierAuth,
  authors: [],
  actions: [
    realTimeWebSearch,
    stockMarketDataSearch,
    sportsNewsSearch,
    lifestyleNewsSearch
  ],
  triggers: [],
  categories: [
    ConnectorCategory.ARTIFICIAL_INTELLIGENCE,
    ConnectorCategory.BUSINESS_INTELLIGENCE
  ]
});
