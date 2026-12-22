import { createConnector } from '@civitas/connector-sdk';
import actions from './lib/actions';
import { spotifyCustomApiCall } from './lib/actions/custom-api-call';
import { spotifyCommon } from './lib/common';
import triggers from './lib/triggers';

export const spotify = createConnector({
  displayName: 'Spotify',
  description: 'Music for everyone',
  auth: spotifyCommon.authentication,
  logoUrl: 'https://cdn.activepieces.com/pieces/spotify.png',
  categories: [],
  authors: [
    'JanHolger',
    'kishanprmr',
    'MoShizzle',
    'abuaboud',
    'jerboa88',
    'Jarva',
    'OdaiAhmed99',
  ],
  actions: [
    ...actions,
    spotifyCustomApiCall,
  ],
  triggers,
});
