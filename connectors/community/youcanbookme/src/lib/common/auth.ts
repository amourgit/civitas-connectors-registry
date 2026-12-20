import { PieceAuth } from '@civitas/connector-sdk';

export const youcanbookmeAuth = PieceAuth.SecretText({
  displayName: 'YouCanBookMe API Key',
  description: `
 Go to [app.youcanbookme.com](https://app.youcanbook.me/#/account/security/)
`,
  required: true,
});
