import {
  createConnector,
  ConnectorAuth,
  ConnectorCategory,
} from '@civitas/connector-sdk';
import { extractText } from './lib/actions/extract-text';
import { fillTemplate } from './lib/actions/fill-template';

export const wordDocuments = createConnector({
  displayName: 'Word Documents',
  description:
    'Read Word documents (.docx) and fill Word templates in your flow, no Microsoft account needed.',
  auth: ConnectorAuth.None(),
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/word-documents.svg',
  categories: [ConnectorCategory.CORE],
  authors: ['kishanprmr'],
  actions: [extractText, fillTemplate],
  triggers: [],
});
