import { ConnectorAuth } from '@civitas/connector-sdk';

export const justInvoiceAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'Enter your JustInvoice API key. You can find this in your JustInvoice account settings.',
  required: true,
});
