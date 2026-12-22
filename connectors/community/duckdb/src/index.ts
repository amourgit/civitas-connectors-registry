import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';

import { createAndQueryDB } from './lib/actions/create-and-query-db';
import { duckdbAiActions } from './lib/actions/ai';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const duckdb = createConnector({
  displayName: 'DuckDB',
  auth: ConnectorAuth.None(),
  logoUrl: 'https://cdn.activepieces.com/pieces/duckdb.png',
  description: 'Run SQL queries on an in-memory DuckDB database.',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ['danielpoonwj'],
  actions: [createAndQueryDB, ...duckdbAiActions],
  triggers: [],
});
