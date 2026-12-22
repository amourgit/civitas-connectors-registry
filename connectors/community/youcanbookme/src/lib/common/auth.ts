import { ConnectorAuth } from '@civitas/connector-sdk';

export const youcanbookmeAuth = ConnectorAuth.SecretText({
  displayName: 'YouCanBookMe API Key',
  description: `
 Go to [app.youcanbookme.com](https://app.youcanbook.me/#/account/security/)
`,
  required: true,
});
