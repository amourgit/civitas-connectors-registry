import { PieceAuth } from '@civitas/connector-sdk';

export const mailercheckAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: 'Mailercheck API Key',
  required: true,
});
