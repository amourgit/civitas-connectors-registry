
import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { checkAddressSanction } from './lib/actions/check-address-sanction';

export const chainalysisApiAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: 'API Key for Chainalysis Screening API',
  required: true,
})

export const chainalysisApi = createConnector({
  displayName: "Chainalysis Screening API",
  description: "Chainalysis Screening API allows you to check if a blockchain address is sanctioned.",
  auth: chainalysisApiAuth,
  categories: [],
  logoUrl: "https://cdn.activepieces.com/pieces/chainalysis-api.jpg",
  authors: ['ahmad-swanblocks'],
  actions: [checkAddressSanction],
  triggers: [],
});