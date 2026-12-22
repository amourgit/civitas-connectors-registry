import { ConnectorAuth } from '@civitas/connector-sdk';

export const medullarAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please use your personal **API KEY**. You can generate one in your [Medullar account profile](https://my.medullar.com/my-account), under the **API Keys** section.',
});
