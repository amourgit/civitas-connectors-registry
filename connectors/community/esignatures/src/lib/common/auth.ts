import { ConnectorAuth } from '@civitas/connector-sdk';

export const esignaturesAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Esignatures API Key',
  required: true,
});
