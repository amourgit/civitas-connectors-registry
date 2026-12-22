
import { createConnector } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from "@civitas/connector-common";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { manusAuth } from "./lib/common/auth";
import { createTask } from "./lib/actions/create-task";
import { getTask } from "./lib/actions/get-task";
import { updateTask } from "./lib/actions/update-task";
import { deleteTask } from "./lib/actions/delete-task";
import { newTaskCreated } from "./lib/triggers/new-task-created";
import { taskStopped } from "./lib/triggers/task-stopped";

export const manus = createConnector({
  displayName: "Manus",
  description: "AI-powered automation and task execution platform",
  auth: manusAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/manus.png",
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["onyedikachi-david"],
  actions: [
    createTask,
    getTask,
    updateTask,
    deleteTask,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.manus.ai/v1',
      auth: manusAuth,
      authMapping: async (auth) => ({
        API_KEY: auth.secret_text,
      }),
    }),
  ],
  triggers: [
    newTaskCreated,
    taskStopped,
  ],
    });
    