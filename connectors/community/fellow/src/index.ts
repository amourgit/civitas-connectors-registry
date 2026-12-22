import { createConnector } from '@civitas/connector-sdk';
import { fellowAuth, getBaseUrl } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { getNoteAction } from './lib/actions/get-note';
import { newRecordingTrigger } from './lib/triggers/new-recording';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const fellow = createConnector({
  displayName: 'Fellow.ai',
  description: 'AI Meeting Assistant and Notetaker',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE, ConnectorCategory.PRODUCTIVITY],
  auth: fellowAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/fellow.png',
  authors: ['kishanprmr'],
  actions: [getNoteAction,
    createCustomApiCallAction({
      auth: fellowAuth,
      baseUrl: (auth) => {
        return getBaseUrl(auth?.props.subdomain ?? '')
      },
      authMapping: async (auth) => {
        return {
          'X-API-KEY': `${auth.props.apiKey}`
        }
      }
    })],
  triggers: [newRecordingTrigger],
});
