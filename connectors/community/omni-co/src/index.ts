import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { omniAuth } from './lib/common/auth';
import { createADocument } from './lib/actions/create-a-document';
import { createASchedule } from './lib/actions/create-a-schedule';
import { deleteADocument } from './lib/actions/delete-a-document';
import { deleteASchedule } from './lib/actions/delete-a-schedule';
import { moveDocument } from './lib/actions/move-document';
import { runQuery } from './lib/actions/run-query';
import { editSchedule } from './lib/actions/edit-schedule';
import { generateQuery } from './lib/actions/generate-query';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const omniCo = createConnector({
  displayName: 'Omni',
  auth: omniAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/omni-co.png',
  categories: [ConnectorCategory.BUSINESS_INTELLIGENCE],
  authors: ['sanket-a11y'],
  actions: [
    createADocument,
    createASchedule,
    deleteADocument,
    deleteASchedule,
    editSchedule,
    generateQuery,
    moveDocument,
    runQuery,
    createCustomApiCallAction({
      baseUrl: () => 'https://blobsrus.omniapp.co/api/v1',
      auth: omniAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
