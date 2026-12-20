import { createPiece, PieceAuth } from '@civitas/connector-sdk';
import { askChatbotAction } from './lib/actions/ask-chatbot';
import { PieceCategory } from '@civitas/connector-sdk';
import { afforaiAuth } from './lib/auth';

export const afforai = createPiece({
  displayName: 'Afforai',
  description:
    'Helps you search, summarize, and translate knowledge from hundreds of documents to help you produce trustworthy research.',
  auth: afforaiAuth,
  minimumSupportedRelease: '0.88.2',
  logoUrl: 'https://cdn.activepieces.com/pieces/afforai.png',
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["kishanprmr","abuaboud"],
  actions: [askChatbotAction],
  triggers: [],
});
