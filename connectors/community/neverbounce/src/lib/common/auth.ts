import { PieceAuth } from '@civitas/connector-sdk';

export const neverbounceAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: 'Your Neverbounce API Key. Get it from https://neverbounce.com/',
  required: true,
});
