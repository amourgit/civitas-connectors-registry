import { ConnectorAuth } from '@civitas/connector-sdk';

export const huggingFaceAuth = ConnectorAuth.SecretText({
  displayName: 'API Token',
  description:
    'Your Hugging Face API token (get it from https://huggingface.co/settings/tokens)',
  required: true,
});
