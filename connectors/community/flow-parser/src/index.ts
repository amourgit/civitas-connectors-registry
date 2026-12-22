import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { flowParserAuth } from './lib/common/auth';
import { uploadDocument } from './lib/actions/upload-document';
import { newParsedDocumentByTemplate } from './lib/triggers/new-parsed-document-by-template';
import { newParsedDocumentFound } from './lib/triggers/new-parsed-document-found';

export const flowParser = createConnector({
  displayName: 'FlowParser',
  description: 'Upload, process, and manage documents programmatically with FlowParser\'s REST API.',
  auth: flowParserAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/flow-parser.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ["onyedikachi-david"],
  actions: [uploadDocument],
  triggers: [newParsedDocumentByTemplate, newParsedDocumentFound],
});
