import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { sendChannelMessageAsBotAction } from './lib/actions/send-channel-message-as-bot';
import { microsoftTeamsBotAuth } from './lib/auth';

export const microsoftTeamsBot = createConnector({
  displayName: 'Microsoft Teams Bot',
  description: 'Send messages to Teams channels from the registry bot, once it has been installed into a team.',
  logoUrl: 'asset:logos/microsoft-teams.png',
  categories: [ConnectorCategory.COMMUNICATION],
  auth: microsoftTeamsBotAuth,
  authors: [],
  events: {
    parseAndReply: () => ({ reply: { headers: {}, body: {} } }),
    verify: () => false,
  },
  actions: [
    sendChannelMessageAsBotAction,
  ],
  triggers: [],
});
