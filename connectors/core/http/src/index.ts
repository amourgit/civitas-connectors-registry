import { ConnectorAuth, createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { httpSendRequestAction } from './lib/actions/send-http-request-action';
import { parseUrl } from './lib/actions/parse-url';

export const http = createConnector({
  displayName: 'HTTP',
  description: 'Send HTTP requests to any URL and use the response in your flow',
  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/http.svg',
  categories: [ConnectorCategory.CORE],
  auth: ConnectorAuth.None(),
  actions: [httpSendRequestAction, parseUrl],
  authors: [
    'bibhuty-did-this',
    'landonmoir',
    'JanHolger',
    'Salem-Alaa',
    'kishanprmr',
    'AbdulTheActivePiecer',
    'khaledmashaly',
    'abuaboud',
    'pfernandez98',
  ],
  triggers: [],
});
