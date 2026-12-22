import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { getRunOutputAction } from './lib/actions/get-run-outputs';
import { getRunStatusAction } from './lib/actions/get-run-status';
import { listWorkflowsAction } from './lib/actions/list-workflows';
import { submitWorkflowRunAction } from './lib/actions/submit-workflow-run';
import { newWorkflowCreatedTrigger } from './lib/triggers/new-workflow-created';
import { runCompletedTrigger } from './lib/triggers/run-completed';
import { runFailedTrigger } from './lib/triggers/run-failed';
import { comfyIcuAuth } from './lib/auth';

export const comfyicu = createConnector({
  displayName: 'Comfy.ICU',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  auth: comfyIcuAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/comfyicu.png',
  authors: ['rimjhimyadav'],
  actions: [getRunOutputAction,getRunStatusAction,listWorkflowsAction,submitWorkflowRunAction],
  triggers: [newWorkflowCreatedTrigger,runCompletedTrigger,runFailedTrigger],
});
