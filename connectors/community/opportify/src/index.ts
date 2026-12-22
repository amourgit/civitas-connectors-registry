import { createConnector } from '@civitas/connector-sdk';
import { opportifyAuth } from './lib/common/auth';
import { analyzeEmailAction } from './lib/actions/analyze-email';
import { analyzeIpAddressAction } from './lib/actions/analyze-ip-address';

export const opportify = createConnector({
  displayName: 'Opportify',
  auth: opportifyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/opportify.png',
  authors: [],
  actions: [analyzeEmailAction, analyzeIpAddressAction],
  triggers: [],
});
