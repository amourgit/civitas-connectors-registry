import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';

import { createAndQueryDB } from './lib/actions/create-and-query-db';
import { duckdbAiActions } from './lib/actions/ai';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const duckdb = createConnector({
  requires: ['files'],
  displayName: 'DuckDB',
  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/duckdb.png',
  description: 'Run SQL queries on an in-memory DuckDB database.',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions: [createAndQueryDB, ...duckdbAiActions],
  triggers: [],
});
