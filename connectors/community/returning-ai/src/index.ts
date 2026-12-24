import { createConnector } from '@civitas/connector-sdk';
import { replyMessage } from './lib/actions/reply-message';
import { sendMessage } from './lib/actions/send-message';
import { reactMessage } from './lib/actions/react-message';
import { returningAiAuth } from './lib/auth';

export const returningAi = createConnector({
  displayName: 'Returning AI',
  auth: returningAiAuth,
  logoUrl: `asset:logos/returning-ai.png`,
  authors: [],
  actions: [sendMessage, replyMessage, reactMessage],
  triggers: [],
});
