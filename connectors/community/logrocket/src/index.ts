import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { logrocketAuth } from './lib/common/auth';
import { requestHighlights } from './lib/actions/request-highlights';
import { identifyUser } from './lib/actions/identify-user';
import { highlightsReady } from './lib/triggers/highlights-ready';

export const logrocket = createConnector({
  displayName: 'LogRocket',
  description: 'Get AI-generated summaries of user sessions to understand customer behavior and troubleshoot issues faster.',
  auth: logrocketAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/logrocket.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ["onyedikachi-david"],
  actions: [requestHighlights, identifyUser],
  triggers: [highlightsReady],
});
