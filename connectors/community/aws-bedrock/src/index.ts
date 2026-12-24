import {
  createConnector,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { sendPrompt } from './lib/actions/send-prompt';
import { generateContentFromImage } from './lib/actions/generate-content-from-image';
import { generateImage } from './lib/actions/generate-image';
import { generateEmbeddings } from './lib/actions/generate-embeddings';
import { awsBedrockCombinedAuth } from './lib/auth';

export const awsBedrock = createConnector({
  requires: ['files', 'identity:oidc'],
  displayName: 'AWS Bedrock (Deprecated)',
  description: 'Build generative AI applications with foundation models',
  auth: awsBedrockCombinedAuth,
  logoUrl: 'asset:logos/amazon-bedrock.png',
  deprecated: true,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: [],
  actions: [sendPrompt, generateContentFromImage, generateImage, generateEmbeddings],
  triggers: [],
});
