import { ConnectorCategory, createConnector } from '@civitas/connector-sdk';
import { addContactToList } from './lib/actions/add-contact-to-list';
import { addTagToContact } from './lib/actions/add-tag-to-contact';
import { constantContactAiActions } from './lib/actions/ai';
import { constantContactCustomApiCallAction } from './lib/actions/custom-api-call';
import { createOrUpdateContact } from './lib/actions/create-or-update-contact';
import { deleteContact } from './lib/actions/delete-contact';
import { findContact } from './lib/actions/find-contact';
import { removeContactFromList } from './lib/actions/remove-contact-from-list';
import { updateContact } from './lib/actions/update-contact';
import { constantContactAuth } from './lib/auth';
import { contactUnsubscribedTrigger } from './lib/triggers/contact-unsubscribed';
import { newContactTrigger } from './lib/triggers/new-contact';
import { updatedContactTrigger } from './lib/triggers/updated-contact';

export const constantContact = createConnector({
  displayName: 'Constant Contact',
  description: 'Email marketing for small businesses',
  logoUrl: 'https://cdn.activepieces.com/pieces/constant-contact.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ['kishanprmr', 'MoShizzle', 'khaledmashaly', 'abuaboud', 'OdaiAhmed99', 'Talaljaber'],
  auth: constantContactAuth,
  actions: [
    createOrUpdateContact,
    findContact,
    updateContact,
    addContactToList,
    removeContactFromList,
    addTagToContact,
    deleteContact,
    ...constantContactAiActions,
    constantContactCustomApiCallAction,
  ],
  triggers: [newContactTrigger, updatedContactTrigger, contactUnsubscribedTrigger],
});
