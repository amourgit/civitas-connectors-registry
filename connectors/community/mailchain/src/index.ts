import { createConnector } from '@civitas/connector-sdk';
import { mailchainCommon } from './lib/common/common';
import { getAuthenticatedUser } from './lib/actions/get-authenticated-user';
import { sendEmail } from './lib/actions/send-email';

export const mailchain = createConnector({
  displayName: 'Mailchain',
  description:
    'Mailchain is a simple, secure, and decentralized communications protocol that enables blockchain-based email.',
  auth: mailchainCommon.auth,
  categories: [],
  logoUrl:
    'asset:logos/mailchain.png',
  authors: [],
  actions: [getAuthenticatedUser, sendEmail],
  triggers: [],
});