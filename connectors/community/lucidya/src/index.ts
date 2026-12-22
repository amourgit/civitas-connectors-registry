import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { HttpMethod } from '@civitas/connector-common';
import { makeRequest } from './lib/common';
import { newAlertTrigger } from './lib/triggers';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { lucidyaAuth } from './lib/auth';

export const lucidya = createConnector({
  displayName: 'Lucidya',
  description: 'AI-powered social media analytics and customer experience management',
  auth: lucidyaAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/lucidya.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ["onyedikachi-david"],
  actions: [],
  triggers: [newAlertTrigger],
});
