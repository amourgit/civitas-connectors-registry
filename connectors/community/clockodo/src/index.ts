import { createConnector } from '@civitas/connector-sdk';

import { ConnectorCategory } from '@civitas/connector-sdk';
import actions from './lib/actions';
import triggers from './lib/triggers';
import { clockodoAuth } from './lib/auth';

export const clockodo = createConnector({
  displayName: 'Clockodo',
  description: 'Time tracking made easy',
  logoUrl: 'https://cdn.activepieces.com/pieces/clockodo.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ["JanHolger","kishanprmr","MoShizzle","khaledmashaly","abuaboud"],
  auth: clockodoAuth,
  actions,
  triggers,
});
