import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { browseAiAuth } from './lib/common/auth';
import { getTaskDetailsAction } from './lib/actions/get-task-details';
import { listRobotsAction } from './lib/actions/list-robots';
import { runRobotAction } from './lib/actions/run-robot';
import { taskFinishedWithErrorTrigger } from './lib/triggers/task-finished-with-error';
import { taskFinishedSuccessfullyTrigger } from './lib/triggers/task-finished-successfully';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const browseAi = createConnector({
  displayName: 'Browse AI',
  auth: browseAiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/browse-ai.png',
  categories:[ConnectorCategory.PRODUCTIVITY],
  authors: ['aryel780'],
  actions: [
    getTaskDetailsAction,
    listRobotsAction,
    runRobotAction,
    createCustomApiCallAction({
      auth: browseAiAuth,
      baseUrl: () => 'https://api.browse.ai/v2',
      props: {
        url: {
          description: 'Full URL, or a path relative to https://api.browse.ai/v2',
          placeholder: '/robots',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [
    taskFinishedWithErrorTrigger,
    taskFinishedSuccessfullyTrigger,
  ],
});
