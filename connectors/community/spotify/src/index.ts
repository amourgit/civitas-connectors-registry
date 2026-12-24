import { createConnector } from '@civitas/connector-sdk';
import actions from './lib/actions';
import { spotifyCustomApiCall } from './lib/actions/custom-api-call';
import { spotifyCommon } from './lib/common';
import triggers from './lib/triggers';

export const spotify = createConnector({
  requires: ['files'],
  displayName: 'Spotify',
  description: 'Music for everyone',
  auth: spotifyCommon.authentication,
  logoUrl: 'asset:logos/spotify.png',
  categories: [],
  authors: [],
  actions: [
    ...actions,
    spotifyCustomApiCall,
  ],
  triggers,
});
