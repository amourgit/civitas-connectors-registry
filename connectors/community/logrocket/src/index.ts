import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { logrocketAuth } from './lib/common/auth';
import { requestHighlights } from './lib/actions/request-highlights';
import { identifyUser } from './lib/actions/identify-user';
import { highlightsReady } from './lib/triggers/highlights-ready';

export const logrocket = createConnector({
  requires: ['public-url'],
  displayName: 'LogRocket',
  description: 'Get AI-generated summaries of user sessions to understand customer behavior and troubleshoot issues faster.',
  auth: logrocketAuth,
  logoUrl: 'asset:logos/logrocket.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions: [requestHighlights, identifyUser],
  triggers: [highlightsReady],
});
