import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';

import { salesloftAuth } from './lib/auth';
import { SALESLOFT_API_BASE } from './lib/common/client';
import { createCadenceMembershipAction } from './lib/actions/create-cadence-membership';
import { createNoteAction } from './lib/actions/create-note';
import { createPersonAction } from './lib/actions/create-person';
import { getPersonAction } from './lib/actions/get-person';
import { listCadencesAction } from './lib/actions/list-cadences';
import { listPeopleAction } from './lib/actions/list-people';
import { updatePersonAction } from './lib/actions/update-person';

export const salesloft = createConnector({
  displayName: 'Salesloft',
  description:
    'Sales engagement platform for cadences, people, and revenue workflows.',
  auth: salesloftAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/salesloft.png',
  authors: ['Harmatta'],
  categories: [ConnectorCategory.SALES_AND_CRM],
  actions: [
    createPersonAction,
    updatePersonAction,
    getPersonAction,
    listPeopleAction,
    createCadenceMembershipAction,
    listCadencesAction,
    createNoteAction,
    createCustomApiCallAction({
      baseUrl: () => SALESLOFT_API_BASE,
      auth: salesloftAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
