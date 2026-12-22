import { ConnectorAuth } from '@civitas/connector-sdk';

export const dataFuelAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: `You can obtain API key from [Settings](https://app.datafuel.dev/account/api_key).`,
  required: true,
});
