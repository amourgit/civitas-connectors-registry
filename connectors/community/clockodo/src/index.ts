import { createConnector } from '@civitas/connector-sdk';

import { ConnectorCategory } from '@civitas/connector-sdk';
import actions from './lib/actions';
import triggers from './lib/triggers';
import { clockodoAuth } from './lib/auth';

export const clockodo = createConnector({
  requires: ['kv'],
  displayName: 'Clockodo',
  description: 'Time tracking made easy',
  logoUrl: 'asset:logos/clockodo.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: [],
  auth: clockodoAuth,
  actions,
  triggers,
});
