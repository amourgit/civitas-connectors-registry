import { createConnector } from '@civitas/connector-sdk';
import { callMethod } from './lib/actions/call-method';
import { soapAuth } from './lib/shared/auth';

export const soap = createConnector({
  displayName: 'SOAP',
  description:
    'Simple Object Access Protocol for communication between applications',

  auth: soapAuth(),
  logoUrl: 'asset:logos/soap.png',
  authors: [],
  categories: [],
  actions: [callMethod],
  triggers: [],
});
