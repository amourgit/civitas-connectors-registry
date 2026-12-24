import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { calcomAuth } from './lib/auth';
import { actions } from './lib/actions';
import { triggers } from './lib/triggers';

export { calcomAuth };

export const calcom = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'Cal.com',
  description: 'Open-source alternative to Calendly',
  logoUrl: 'asset:logos/cal.com.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: [],
  auth: calcomAuth,
  actions,
  triggers,
});
