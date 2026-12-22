
import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { wrikeAuth } from './lib/common/auth';
import { createTask } from './lib/actions/create-task';
import { updateTask } from './lib/actions/update-task';
import { createFolder } from './lib/actions/create-folder';
import { createProject } from './lib/actions/create-project';
import { addComment } from './lib/actions/add-comment';
import { uploadAttachment } from './lib/actions/upload-attachment';
import { findTask } from './lib/actions/find-task';
import { findFolder } from './lib/actions/find-folder';
import { newTask } from './lib/triggers/new-task';
import { newFolder } from './lib/triggers/new-folder';
import { newSubtask } from './lib/triggers/new-subtask';

export const wrike = createConnector({
  displayName: "Wrike",
  auth: wrikeAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/wrike.png",
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ['owuzo','sanket-a11y'],
  actions: [
    createTask,
    updateTask,
    createFolder,
    createProject,
    addComment,
    uploadAttachment,
    findTask,
    findFolder,
    createCustomApiCallAction({
      baseUrl: () => 'https://www.wrike.com/api/v4',
      auth: wrikeAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${(auth as any).access_token}`,
      }),
    }),
  ],
  triggers: [
    newTask,
    newFolder,
    newSubtask,
  ],
});
    