import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import {
  createCustomApiCallAction,
  HttpMethod,
} from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { BASE_URL, makeRequest } from './lib/common';
import { runWorkflow } from './lib/actions/run-workflow';
import { runWorkflowAsync } from './lib/actions/run-workflow-async';
import { getExecution } from './lib/actions/get-execution';

export const airOpsAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description:
    'Your API key can be found in the **Workspace Settings** section of your AirOps account.',
  required: true,
  validate: async ({ auth }) => {
    try {
      await makeRequest(auth, HttpMethod.GET, '/public_api/airops_apps');
      return {
        valid: true,
      };
    } catch (e) {
      return {
        valid: false,
        error: 'Invalid API Key.',
      };
    }
  },
});

export const airOps = createConnector({
  displayName: 'AirOps',
  description: 'Build and deploy AI-powered workflows and agents.',
  auth: airOpsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/air-ops.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['onyedikachi-david'],
  actions: [
    runWorkflow,
    runWorkflowAsync,
    getExecution,
    createCustomApiCallAction({
      auth: airOpsAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.secret_text}`,
      }),
    }),
  ],
  triggers: [],
});
