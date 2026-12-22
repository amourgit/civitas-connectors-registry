import { ConnectorAuth } from '@civitas/connector-sdk';

export const signrequestAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Signrequest API Key',
  required: true,
});
