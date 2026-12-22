import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { synthesiaAuth } from './lib/common/auth';
import { createAVideoFromATemplate } from './lib/actions/create-a-video-from-a-template';
import { createVideo } from './lib/actions/create-video';
import { newVideoReady } from './lib/triggers/new-video-ready';

export const synthesia = createConnector({
  displayName: 'Synthesia',
  auth: synthesiaAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/synthesia.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  description: 'Create AI videos from text in minutes using Synthesia',
  authors: ['sanket-a11y'],
  actions: [createAVideoFromATemplate, createVideo],
  triggers: [newVideoReady],
});
