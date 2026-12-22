import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { askChatbotAction } from './lib/actions/ask-chatbot';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { afforaiAuth } from './lib/auth';

export const afforai = createConnector({
  displayName: 'Afforai',
  description:
    'Helps you search, summarize, and translate knowledge from hundreds of documents to help you produce trustworthy research.',
  auth: afforaiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/afforai.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["kishanprmr","abuaboud"],
  actions: [askChatbotAction],
  triggers: [],
});
