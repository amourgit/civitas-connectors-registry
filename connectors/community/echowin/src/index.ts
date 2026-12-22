import { createConnector } from '@civitas/connector-sdk';
import { echowinAuth } from './lib/common/auth';
import { createContact } from './lib/actions/create-contact';
import { findContactByName } from './lib/actions/find-contact-by-name';
import { deleteContact } from './lib/actions/delete-contact';
import { newContact } from './lib/triggers/new-contact';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const echowin = createConnector({
  displayName: 'Echowin',
  auth: echowinAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/echowin.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['sanket-a11y'],
  actions: [createContact, deleteContact, findContactByName],
  triggers: [newContact],
});
