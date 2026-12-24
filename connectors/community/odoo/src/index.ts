import { createConnector } from '@civitas/connector-sdk';
import actions from './lib/actions';
import { odooAtomics } from './lib/actions/atomics';
import { odooAuth } from './lib/auth';
import { newContactTrigger } from './lib/triggers/new-contact';
import { newLeadTrigger } from './lib/triggers/new-lead';
import { newOrUpdatedRecordTrigger } from './lib/triggers/new-or-updated-record';
import { newRecordTrigger } from './lib/triggers/new-record';
import { newSalesOrderTrigger } from './lib/triggers/new-sales-order';

export const odoo = createConnector({
  requires: ['kv', 'files'],
  displayName: 'Odoo',
  description: 'Open source all-in-one management software',
  auth: odooAuth,
  logoUrl: 'asset:logos/odoo.png',
  authors: [],
  actions: [...actions, ...odooAtomics],
  triggers: [
    newRecordTrigger,
    newOrUpdatedRecordTrigger,
    newContactTrigger,
    newLeadTrigger,
    newSalesOrderTrigger,
  ],
});
