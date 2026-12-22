import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createChannelAction } from './lib/actions/create-channel';
import { createChatAndSendMessageAction } from './lib/actions/create-chat-and-send-message';
import { microsoftTeamsAiActions } from './lib/actions/ai';
import { createPrivateChannelAction } from './lib/actions/create-private-channel';
import { deleteChatMessageAction } from './lib/actions/delete-chat-message';
import { findChannelAction } from './lib/actions/find-channel';
import { findTeamMemberAction } from './lib/actions/find-team-member';
import { getChannelMessageAction } from './lib/actions/get-channel-message';
import { getChatMessageAction } from './lib/actions/get-chat-message';
import { getMeetingTranscriptAction } from './lib/actions/get-meeting-transcript';
import { getMeetingRecordingAction } from './lib/actions/get-meeting-recording';
import { replyToChannelMessageAction } from './lib/actions/reply-to-channel-message';
import { sendChannelMessageAction } from './lib/actions/send-channel-message';
import { sendChatMessageAction } from './lib/actions/send-chat-message';
import { microsoftTeamsAuth } from './lib/auth';
import { microsoftTeamsClient } from './lib/common/client';
import { newChannelTrigger } from './lib/triggers/new-channel';
import { newChannelMessageTrigger } from './lib/triggers/new-channel-message';
import { newChatTrigger } from './lib/triggers/new-chat';
import { newChatMessageTrigger } from './lib/triggers/new-chat-message';

export const microsoftTeams = createConnector({
  displayName: 'Microsoft Teams',
  auth: microsoftTeamsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/microsoft-teams.png',
  categories: [
    ConnectorCategory.BUSINESS_INTELLIGENCE,
    ConnectorCategory.COMMUNICATION,
  ],
  authors: ['kishanprmr'],
  actions: [
    createChannelAction,
    sendChannelMessageAction,
    sendChatMessageAction,
    replyToChannelMessageAction,
    createChatAndSendMessageAction,
    createPrivateChannelAction,
    getChatMessageAction,
    deleteChatMessageAction,
    getChannelMessageAction,
    findChannelAction,
    findTeamMemberAction,
    getMeetingTranscriptAction,
    getMeetingRecordingAction,
    ...microsoftTeamsAiActions,
    createCustomApiCallAction({
      auth: microsoftTeamsAuth,
      props: {
        url: {
          description: 'Full URL, or a path relative to the Graph /v1.0/teams endpoint.',
          placeholder: '/{team-id}/channels',
        },
      },
      baseUrl: (auth) => (auth ? microsoftTeamsClient.baseUrl({ auth }) : ''),
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.access_token}`,
      }),
    }),
  ],
  triggers: [
    newChannelMessageTrigger,
    newChannelTrigger,
    newChatTrigger,
    newChatMessageTrigger,
  ],
});
