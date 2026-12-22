import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { surrealdbAiActions } from './lib/actions/ai';
import { runQueryAction } from './lib/actions/run-query';
import { surrealdbAuth } from './lib/auth';
import { surrealdbClient } from './lib/common/client';
import { newRowTrigger } from './lib/triggers/new-row';

export const surrealdb = createConnector({
  displayName: 'SurrealDB',
  description: "Multi Model Database",
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  logoUrl: 'https://cdn.activepieces.com/pieces/surrealdb.jpg',
  authors: ['maarteNNNN'],
  auth: surrealdbAuth,
  actions: [
    runQueryAction,
    ...surrealdbAiActions,
    createCustomApiCallAction({
      auth: surrealdbAuth,
      baseUrl: (auth) => (auth ? surrealdbClient.baseUrl({ auth }) : ''),
      authMapping: async (auth) => ({
        Authorization: `Basic ${Buffer.from(`${auth.props.username}:${auth.props.password}`).toString('base64')}`,
        'surreal-ns': auth.props.namespace,
        'surreal-db': auth.props.database,
      }),
    }),
  ],
  triggers: [newRowTrigger],
});
