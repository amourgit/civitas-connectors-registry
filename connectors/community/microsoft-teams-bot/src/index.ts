import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { sendChannelMessageAsBotAction } from './lib/actions/send-channel-message-as-bot';
import { microsoftTeamsBotAuth } from './lib/auth';

export const microsoftTeamsBot = createConnector({
  displayName: 'Microsoft Teams Bot',
  description: 'Send messages to Teams channels from the Activepieces Bot, once it has been installed into a team.',
  logoUrl: 'https://cdn.activepieces.com/pieces/microsoft-teams.png',
  categories: [ConnectorCategory.COMMUNICATION],
  auth: microsoftTeamsBotAuth,
  authors: ['kishanprmr'],
  events: {
    parseAndReply: () => ({ reply: { headers: {}, body: {} } }),
    verify: () => false,
  },
  actions: [
    sendChannelMessageAsBotAction,
  ],
  triggers: [],
});
