import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { calcomAuth } from './lib/auth';
import { actions } from './lib/actions';
import { triggers } from './lib/triggers';

export { calcomAuth };

export const calcom = createConnector({
  displayName: 'Cal.com',
  description: 'Open-source alternative to Calendly',
  logoUrl: 'https://cdn.activepieces.com/pieces/cal.com.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ["kishanprmr","AbdulTheActivePiecer","khaledmashaly","abuaboud"],
  auth: calcomAuth,
  actions,
  triggers,
});
