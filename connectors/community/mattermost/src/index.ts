import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { mattermostAiActions } from './lib/actions/ai';
import { sendMessageAction } from './lib/actions/send-message';
import { mattermostAuth } from './lib/auth';
import { mattermostClient } from './lib/common/client';

export const mattermost = createConnector({
  requires: ['files'],
  displayName: 'Mattermost',
  description: 'Open-source, self-hosted Slack alternative',
  logoUrl: 'asset:logos/mattermost.png',
  categories: [ConnectorCategory.COMMUNICATION],
  authors: [],
  auth: mattermostAuth,
  actions: [
    sendMessageAction,
    ...mattermostAiActions,
    createCustomApiCallAction({
      baseUrl: (auth) => (auth ? mattermostClient.baseUrl({ auth }) : ''),
      auth: mattermostAuth,
      props: {
        url: {
          description:
            'Full URL, or a path relative to your Mattermost address plus /api/v4.',
          placeholder: '/users/me',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.props.token}`,
      }),
    }),
  ],
  triggers: [],
});
