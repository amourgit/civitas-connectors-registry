import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { simplePDFNewSubmission } from './lib/triggers/new-submission';

export const simplepdf = createConnector({
  requires: ['public-url'],
  displayName: 'SimplePDF',
  description: 'PDF editing and generation tool',
  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/simplepdf.png',
  authors: [],
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  actions: [],
  triggers: [simplePDFNewSubmission],
});
