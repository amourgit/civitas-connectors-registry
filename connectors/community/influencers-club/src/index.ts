import { createConnector } from '@civitas/connector-sdk';
import { influencersClubAuth } from './lib/common/auth';
import { enrichCreatorByEmail } from './lib/actions/enrich-creator-by-email';
import { enrichCreatorByHandle } from './lib/actions/enrich-creator-by-handle';
import { findSimilarCreator } from './lib/actions/find-similar-creator';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const influencersClub = createConnector({
  displayName: 'Influencers.club',
  auth: influencersClubAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/influencers-club.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ['sanket-a11y'],
  description:
    'Connect to Influencers.club to enrich and find influencers for your marketing campaigns.',
  actions: [
    enrichCreatorByEmail,
    enrichCreatorByHandle,
    findSimilarCreator,
    createCustomApiCallAction({
      auth: influencersClubAuth,
      baseUrl: () => `https://api-dashboard.influencers.club/public/v1`,
      authMapping: async (auth) => {
        return { Authorization: `Bearer ${auth.secret_text}` };
      },
    }),
  ],
  triggers: [],
});
