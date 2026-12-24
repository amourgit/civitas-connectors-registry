import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { HttpMethod } from '@civitas/connector-common';
import { makeRequest } from './lib/common';
import { newAlertTrigger } from './lib/triggers';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { lucidyaAuth } from './lib/auth';

export const lucidya = createConnector({
  requires: ['public-url'],
  displayName: 'Lucidya',
  description: 'AI-powered social media analytics and customer experience management',
  auth: lucidyaAuth,
  logoUrl: 'asset:logos/lucidya.png',
  categories: [ConnectorCategory.MARKETING],
  authors: [],
  actions: [],
  triggers: [newAlertTrigger],
});
