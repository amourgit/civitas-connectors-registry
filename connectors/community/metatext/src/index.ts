import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { extractText } from './lib/actions/extract-text';
import { classifyText } from './lib/actions/classify-text';
import { finetuneModel } from './lib/actions/finetune-model';
import { metatextAuth } from './lib/auth';

export const metatext = createConnector({
  displayName: 'Metatext',
  description: 'AI content moderation and safety guard API',
  auth: metatextAuth,
  logoUrl: 'asset:logos/metatext.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: [],
  actions: [extractText, classifyText, finetuneModel],
  triggers: [],
});
