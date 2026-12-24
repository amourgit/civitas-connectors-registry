import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { deleteRows } from './lib/actions/delete-rows';
import { findRows } from './lib/actions/find-rows';
import { insertRows } from './lib/actions/insert-rows';
import { runQuery } from './lib/actions/run-query';
import { updateRows } from './lib/actions/update-rows';
import { redshiftAuth } from './lib/auth';
import { newOrUpdatedRow } from './lib/triggers/new-or-updated-row';
import { newRow } from './lib/triggers/new-row';

export const amazonRedshift = createConnector({
  requires: ['kv', 'identity:oidc'],
  displayName: 'Amazon Redshift',
  description: 'Fully managed cloud data warehouse from AWS.',
  logoUrl: 'asset:logos/amazon-redshift.jpg',
  categories: [ConnectorCategory.DEVELOPER_TOOLS, ConnectorCategory.BUSINESS_INTELLIGENCE],
  authors: [],
  auth: redshiftAuth,
  actions: [insertRows, updateRows, deleteRows, findRows, runQuery],
  triggers: [newRow, newOrUpdatedRow],
});
