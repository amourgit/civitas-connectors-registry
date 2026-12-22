import { createConnector } from '@civitas/connector-sdk';
import { renderTemplate } from './actions/renderTemplate.action';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { generatebannersAuth } from './src/index';
export const generatebanners = createConnector({
  logoUrl: 'https://cdn.activepieces.com/pieces/generatebanners.png',
  authors: ['tpatel'],
  categories: [ConnectorCategory.MARKETING],
  actions: [renderTemplate],
  displayName: 'GenerateBanners',
  triggers: [],
  auth: generatebannersAuth,
});
