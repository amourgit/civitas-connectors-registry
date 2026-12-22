import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import actions from './lib/actions';
import { pastefyAuth } from './lib/common/auth';
import { pastefyCustomApiCallAction } from './lib/actions/custom-api-call';
import triggers from './lib/triggers';

export const pastefy = createConnector({
  displayName: 'Pastefy',
  description: 'Sharing code snippets platform',
  logoUrl: 'https://cdn.activepieces.com/pieces/pastefy.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ['JanHolger', 'kishanprmr', 'MoShizzle', 'khaledmashaly', 'abuaboud', 'OdaiAhmed99'],
  auth: pastefyAuth,
  actions: [
    ...actions,
    pastefyCustomApiCallAction,
  ],
  triggers,
});

export { pastefyAuth };
