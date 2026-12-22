import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { createTask } from './lib/actions/create-task';
import { updateTask } from './lib/actions/update-task';
import { createProject } from './lib/actions/create-project';
import { getTask } from './lib/actions/get-task';
import { taskCreated } from './lib/triggers/task-created';
import { moveTask } from './lib/actions/move-task';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { findTask } from './lib/actions/find-task';
import {
  createCustomApiCallAction,
  httpClient,
  HttpMethod,
} from '@civitas/connector-common';
import { BASE_URL } from './lib/common/props';
import { motionAuth } from './lib/auth';

export const motion = createConnector({
  displayName: 'Motion',
  logoUrl: 'https://cdn.activepieces.com/pieces/motion.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  auth: motionAuth,
  authors: ['Sanket6652', 'kishanprmr'],
  actions: [
    createTask,
    updateTask,
    createProject,
    getTask,
    moveTask,
    findTask,
    createCustomApiCallAction({
      auth: motionAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => {
        return {
          'X-API-Key': auth.secret_text,
        };
      },
    }),
  ],
  triggers: [taskCreated],
});
