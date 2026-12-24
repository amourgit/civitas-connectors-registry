import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { googleChatApiAuth } from './lib/common/constants';
import { newMessage } from './lib/triggers/new-message';
import { newMention } from './lib/triggers/new-mention';
import { sendAMessage } from './lib/actions/send-a-message';
import { getDirectMessageDetails } from './lib/actions/get-direct-message-details';
import { addASpaceMember } from './lib/actions/add-a-space-member';
import { getMessageDetails } from './lib/actions/get-message';
import { searchMessages } from './lib/actions/search-messages';
import { findMember } from './lib/actions/find-member';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const googlechat = createConnector({
  requires: ['public-url'],
  displayName: 'Google Chat',
  auth: googleChatApiAuth,
  description: 'Google Chat is a messaging app that allows you to send and receive messages, create spaces, and more.',
  logoUrl: 'asset:logos/googlechat.png',
  categories: [ConnectorCategory.COMMUNICATION],
  authors: [],
  actions: [
    sendAMessage,
    getDirectMessageDetails,
    addASpaceMember,
    getMessageDetails,
    searchMessages,
    findMember
  ],
  triggers: [
    newMessage,
    newMention
  ],
});
