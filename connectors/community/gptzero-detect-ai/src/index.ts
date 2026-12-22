import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { scanFile } from './lib/actions/scan-file';
import { scanText } from './lib/actions/scan-text';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { gptzeroDetectAiAuth } from './lib/common/auth';

export const gptzeroDetectAi = createConnector({
  displayName: 'GPTZero',
  auth: gptzeroDetectAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/gptzero-detect-ai.png',
  authors: ['sanket-a11y'],
  description: 'Detect AI-generated text with GPTZero API',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [scanFile, scanText],
  triggers: [],
});
