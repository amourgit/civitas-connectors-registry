import { ConnectorAuth } from '@civitas/connector-sdk';

export const barcodeLookupAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'API Key for Barcode Lookup',
  required: true,
});
