import { createCustomApiCallAction } from '@civitas/connector-common';
import { createPiece } from '@civitas/connector-sdk';
import { PieceCategory } from '@civitas/connector-sdk';
import { validateEmail } from './lib/actions/validate-email';
import { validatedMailsAuth } from './lib/common/auth';

export const validatedmails = createPiece({
  displayName: 'ValidatedMails',
  auth: validatedMailsAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://cdn.activepieces.com/pieces/validatedmails.png',
  categories: [PieceCategory.COMMUNICATION],
  description:
    'ValidatedMails validates email addresses in real time and returns status, score, and domain-level deliverability signals.',
  authors: ['fatiht8a'],
  actions: [
    validateEmail,
    createCustomApiCallAction({
      auth: validatedMailsAuth,
      baseUrl: () => 'https://api.validatedmails.com',
      authLocation: 'headers',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
