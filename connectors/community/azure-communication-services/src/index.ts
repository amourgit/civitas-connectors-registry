import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { sendEmail } from './lib/actions/send-email';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const azureCommunicationServiceAuth = ConnectorAuth.SecretText({
  displayName: 'Connection string',
  required: true,
});

export const azureCommunicationServices = createConnector({
  displayName: 'Azure Communication Services',
  description: 'Communication services from Microsoft Azure',
  auth: azureCommunicationServiceAuth,
  logoUrl:
    'asset:logos/azure-communication-services.png',
  categories: [ConnectorCategory.COMMUNICATION, ConnectorCategory.MARKETING],
  authors: [],
  actions: [sendEmail],
  triggers: [],
});
