import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { amazonTextractAuth } from './lib/auth';
import { analyzeDocument } from './lib/actions/analyze-document';
import { detectDocumentText } from './lib/actions/detect-document-text';
import { analyzeExpense } from './lib/actions/analyze-expense';
import { analyzeId } from './lib/actions/analyze-id';
import { analyzeDocumentAsync } from './lib/actions/analyze-document-async';

export const amazonTextract = createConnector({
  requires: ['identity:oidc'],
  displayName: 'AWS Textract',
  description:
    'Extract text, forms, tables, signatures, and structured data from documents using AWS Textract.',
  logoUrl: 'asset:logos/amazon-textract.png',
  authors: [],
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  auth: amazonTextractAuth,
  actions: [
    analyzeDocument,
    detectDocumentText,
    analyzeExpense,
    analyzeId,
    analyzeDocumentAsync,
  ],
  triggers: [],
});

