import { ConnectorAuth } from '@civitas/connector-sdk';

export const afforaiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: `To get your API key:
1. Log in to your Afforai account.
2. Open **API** in the left panel.
3. Copy the API key shown at the top right.`,
});
