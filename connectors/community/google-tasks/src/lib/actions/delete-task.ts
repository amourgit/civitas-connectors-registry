import { createAction, Property } from '@civitas/connector-sdk';
import { OAuth2PropertyValue } from '@civitas/connector-sdk';
import {
  HttpMethod,
  AuthenticationType,
  httpClient,
} from '@civitas/connector-common';
import { googleTasksCommon } from '../common';
import { googleTasksAuth } from '../auth';
import { googleTasksDeleteTaskOutputSchema } from '../output-schemas';

export const googleTasksDeleteTaskAction = createAction({
  auth: googleTasksAuth,
  name: 'delete_task',
  classification: 'DESTRUCTIVE',
  displayName: 'Delete Task',
  description: 'Permanently delete a task by ID.',
  audience: 'ai',
  usageHints: {
    description:
      'Delete a task by id. Idempotent — deleting an already-removed task succeeds (converges to absent).',
    idempotent: true,
  },
  outputSchema: googleTasksDeleteTaskOutputSchema,
  props: {
    tasks_list: googleTasksCommon.tasksList,
    task_id: Property.ShortText({
      displayName: 'Task ID',
      description:
        'The ID of the task to delete. Obtain the id from Find Tasks.',
      required: true,
    }),
  },
  async run({ auth, propsValue }) {
    const authProp = auth as OAuth2PropertyValue;
    const { tasks_list, task_id } = propsValue;

    try {
      await httpClient.sendRequest({
        method: HttpMethod.DELETE,
        url: `${googleTasksCommon.baseUrl}/tasks/v1/lists/${tasks_list}/tasks/${task_id}`,
        authentication: {
          type: AuthenticationType.BEARER_TOKEN,
          token: authProp.access_token,
        },
      });
    } catch (error: any) {
      // Treat 404 as success — the task is already absent (idempotent convergence)
      if (error?.response?.status === 404 || error?.status === 404) {
        return { deleted: true, alreadyAbsent: true };
      }
      throw error;
    }

    return { deleted: true, alreadyAbsent: false };
  },
});
