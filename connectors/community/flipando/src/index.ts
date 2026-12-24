import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { flipandoAuth } from './lib/common/auth';
import { runApp } from './lib/actions/run-app';
import { getTask } from './lib/actions/get-task';
import { runAppGenerator } from './lib/actions/run-app-generator';
import { getAllApps } from './lib/actions/get-all-apps';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const flipando = createConnector({
  displayName: 'Flipando AI',
  auth: flipandoAuth,
  logoUrl: 'asset:logos/flipando.png',
  description:
    'Autonomous AI Agents Revolutionizing Compliance with Smart, Adaptive Workflows.',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: [],
  actions: [
    getAllApps,
    runApp,
    getTask,
    runAppGenerator,
    createCustomApiCallAction({
      auth: flipandoAuth,
      baseUrl: () => 'https://api.flipando.com/v1',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [],
});
