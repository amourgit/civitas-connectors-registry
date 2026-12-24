import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { addContact } from './lib/actions/add-contact';
import { deleteContacts } from './lib/actions/delete-contacts';
import { sendSms } from './lib/actions/send-sms';
import { sendMms } from './lib/actions/send-mms';
import { triggers } from './lib/triggers';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { krispcallAuth } from './lib/auth';

export type krispcallAuth = {
  apiKey: string;
};

export const KrispCall = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'KrispCall',
  description:
    'KrispCall is a cloud telephony system for modern businesses, offering advanced features for high-growth startups and modern enterprises.',
  categories: [ConnectorCategory.COMMUNICATION],
  auth: krispcallAuth,
  logoUrl: 'asset:logos/krispcall.svg',
  authors: [],
  actions: [addContact, deleteContacts, sendSms, sendMms],
  triggers: triggers,
});
