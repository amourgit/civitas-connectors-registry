import { PieceAuth } from '@civitas/connector-sdk';

export const smsmodeAuth = PieceAuth.SecretText({
  displayName: 'Smsmode API Key',
  description: 'Smsmode API Key is required to authenticate requests',
  required: true,
});
