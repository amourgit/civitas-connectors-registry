import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { griptapeAuth } from './lib/common/auth';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createAssistantRun } from './lib/actions/create-assistant-run';
import { createStructureRun } from './lib/actions/create-structure-run';
import { getAssistantRun } from './lib/actions/get-assistant-run';
import { getStructureRun } from './lib/actions/get-structure-run';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/client';
import { assistantRunCompletes } from './lib/triggers/assistant-run-completes';
import { assistantRunSucceedes } from './lib/triggers/assistant-run-succeedes';
import { structureRunCompletes } from './lib/triggers/structure-run-completes';
import { structureRunSucceeds } from './lib/triggers/structure-run-succeeds';

export const griptape = createConnector({
  displayName: 'Griptape Cloud',
  auth: griptapeAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/griptape.png',
  categories: [
    ConnectorCategory.ARTIFICIAL_INTELLIGENCE,
    ConnectorCategory.DEVELOPER_TOOLS,
  ],
  authors: ['sanket-a11y'],
  actions: [
    createAssistantRun,
    createStructureRun,
    getAssistantRun,
    getStructureRun,
    createCustomApiCallAction({
      auth: griptapeAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    }),
  ],
  triggers: [
    assistantRunCompletes,
    assistantRunSucceedes,
    structureRunCompletes,
    structureRunSucceeds,
  ],
});
