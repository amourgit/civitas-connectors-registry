export { mysqlAuth } from './lib/auth';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { mysqlAuth } from './lib/auth';
import actions from './lib/actions';
import { mysqlAiActions } from './lib/actions/ai';

export const mysql = createConnector({
  displayName: 'MySQL',
  description: "The world's most popular open-source database",

  logoUrl: 'https://cdn.activepieces.com/pieces/mysql.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ["JanHolger","kishanprmr","khaledmashaly","abuaboud"],
  auth: mysqlAuth,
  actions: [...actions, ...mysqlAiActions],
  triggers: [],
});
