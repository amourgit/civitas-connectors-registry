import { PieceAuth } from '@civitas/connector-sdk';

export const veroAuth = PieceAuth.SecretText({
  displayName: 'Auth Token',
  description: 'Vero auth token',
  required: true,
});
