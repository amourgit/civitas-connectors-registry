import { createCustomApiCallAction } from '@civitas/connector-common';
import { createPiece } from '@civitas/connector-sdk';
import { youformAiActions } from './lib/actions/ai';
import { youformAuth } from './lib/auth';
import { PieceCategory } from '@civitas/connector-sdk';
import { youformClient } from './lib/common/client';
import { newSubmissionTrigger } from './lib/triggers/new-form-submission';

export const youform = createPiece({
  displayName: 'Youform',
  auth: youformAuth,
  minimumSupportedRelease: '0.88.2',
  logoUrl: 'https://cdn.activepieces.com/pieces/youform.png',
  authors: ['kishanprmr'],
  categories: [PieceCategory.FORMS_AND_SURVEYS],
  actions: [
    ...youformAiActions,
    createCustomApiCallAction({
      auth: youformAuth,
      baseUrl: () => youformClient.baseUrl(),
      props: {
        url: {
          description: `Full URL, or a path relative to ${youformClient.baseUrl()}`,
          placeholder: '/forms',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [newSubmissionTrigger],
});
