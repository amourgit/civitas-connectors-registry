import { ConnectorCategory, createConnector } from '@civitas/connector-sdk';
import { mssqlAuth } from './lib/auth';
import { findRowsAction } from './lib/actions/find-rows';
import { insertRowAction } from './lib/actions/insert-row';
import { insertRowsAction } from './lib/actions/insert-rows';
import { updateRowsAction } from './lib/actions/update-rows';
import { deleteRowsAction } from './lib/actions/delete-rows';
import { getTablesAction } from './lib/actions/get-tables';
import { runQueryAction } from './lib/actions/run-query';
import { newOrUpdatedRowTrigger } from './lib/triggers/new-or-updated-row';
import { microsoftSqlServerAiActions } from './lib/actions/ai';

export const mssql = createConnector({
  displayName: 'Microsoft SQL Server',
  description:
    "Microsoft's relational database engine, on-premise or as Azure SQL",
  logoUrl: 'https://cdn.activepieces.com/pieces/microsoft-sql-server.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ['OdaiAhmed99'],
  auth: mssqlAuth,
  actions: [
    findRowsAction,
    insertRowAction,
    insertRowsAction,
    updateRowsAction,
    deleteRowsAction,
    getTablesAction,
    runQueryAction,
    ...microsoftSqlServerAiActions,
  ],
  triggers: [newOrUpdatedRowTrigger],
});
