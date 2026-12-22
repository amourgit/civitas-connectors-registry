import { createConnector } from '@civitas/connector-sdk';
import { awsSecretsManagerCombinedAuth } from './lib/common/auth';
import { getSecretValue } from './lib/actions/get-secret-value';
import { updateSecret } from './lib/actions/update-secret';
import { createSecret } from './lib/actions/create-secret';
import { deleteSecret } from './lib/actions/delete-secret';
import { findSecret } from './lib/actions/find-secret';
import { getARandomPassword } from './lib/actions/get-a-random-password';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const amazonSecretsManager = createConnector({
  displayName: 'AWS Secrets Manager',
  auth: awsSecretsManagerCombinedAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/amazon-secrets-manager.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  actions: [
    createSecret,
    getSecretValue,
    updateSecret,
    deleteSecret,
    findSecret,
    getARandomPassword,
  ],
  triggers: [],
});
