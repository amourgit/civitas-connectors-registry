import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { renderTemplate } from './lib/actions/renderTemplate.action';
import { generatebannersAuth } from './lib/auth';

export const generatebanners = createConnector({
  displayName: 'GenerateBanners',
  description: 'Create banners and social media images from templates.',

  logoUrl: 'asset:logos/generatebanners.png',
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  authors: [],
  auth: generatebannersAuth,
  actions: [renderTemplate],
  triggers: [],
});
