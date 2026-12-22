import { ConnectorAuth } from '@civitas/connector-sdk';

export const comfyIcuAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: `You can obtain API key from [Account Settings](https://comfy.icu/account).`,
});
