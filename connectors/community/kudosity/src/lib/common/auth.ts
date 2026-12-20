import { PieceAuth } from '@civitas/connector-sdk';

export const kudosityAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: 'Kudosity API Key',
  required: true,
});
