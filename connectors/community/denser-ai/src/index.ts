import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { denserAiAuth } from './lib/common/auth';
import { processInputText } from './lib/actions/process-input-text';
import { askChatbot } from './lib/actions/ask-chatbot';
import { listConversations } from './lib/actions/list-conversations';
import { newConversation } from './lib/triggers/new-conversation';
import { newLeadConversation } from './lib/triggers/new-lead-conversation';
import { conversationUpdated } from './lib/triggers/conversation-updated';

export const denserAi = createConnector({
  displayName: 'Denser.ai',
  auth: denserAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/denser-ai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['sanket-a11y'],
  actions: [processInputText, askChatbot, listConversations],
  triggers: [newConversation, newLeadConversation, conversationUpdated],
});
