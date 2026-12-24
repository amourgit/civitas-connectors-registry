import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { customApiCall } from './lib/actions/custom-api-call';
import { getFunctionConfiguration } from './lib/actions/get-function-details';
import { invokeFunction } from './lib/actions/invoke-function';
import { awsLambdaCombinedAuth } from './lib/auth';
import { newFunctionCreated } from './lib/triggers/new-function-created';

export const amazonLambda = createConnector({
  requires: ['kv', 'identity:oidc'],
  displayName: 'AWS Lambda',
  description: 'Invoke functions and watch for new ones',
  auth: awsLambdaCombinedAuth,
  logoUrl: 'asset:logos/amazon-lambda.png',
  authors: [],
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  actions: [invokeFunction, getFunctionConfiguration, customApiCall],
  triggers: [newFunctionCreated],
});
