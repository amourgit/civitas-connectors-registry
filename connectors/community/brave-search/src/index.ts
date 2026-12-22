import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { braveWebSearchAction } from './lib/actions/web-search';
import { aiSearchWebAction } from './lib/actions/ai-search-web';
import { searchNewsAction } from './lib/actions/search-news';
import { searchImagesAction } from './lib/actions/search-images';
import { searchVideosAction } from './lib/actions/search-videos';
import { getLlmContextAction } from './lib/actions/get-llm-context';
import { braveSearchAuth } from './lib/auth';
import { braveBaseUrl } from './lib/common/client';

export const braveSearch = createConnector({
  displayName: 'Brave Search',
  description: 'Privacy-preserving search engine',
  auth: braveSearchAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/brave-search.png',
  authors: ['ErisMorn', 'sanket-a11y', 'OdaiAhmed99'],
  actions: [
    braveWebSearchAction,
    aiSearchWebAction,
    searchNewsAction,
    searchImagesAction,
    searchVideosAction,
    getLlmContextAction,
    createCustomApiCallAction({
      auth: braveSearchAuth,
      baseUrl: () => braveBaseUrl,
      authMapping: async (auth) => {
        return {
          'X-Subscription-Token': auth.secret_text,
        };
      },
      props: {
        url: {
          description: `Full URL, or a path relative to ${braveBaseUrl}`,
          placeholder: '/web/search?q=activepieces',
        },
      },
    }),
  ],
  triggers: [],
});
