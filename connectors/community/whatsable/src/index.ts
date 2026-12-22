import { createConnector, ConnectorAuth } from '@civitas/connector-sdk';
import { sendMessage } from './lib/actions/send-message';

export const whatsableAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: `To get your API key:
1. Log in to your WhatsAble dashboard.
2. Open **API keys** in the sidebar.
3. Select **Reveal** on a key, or **Create API key**, and copy it.

You need a Pro or Agency plan and a connected WhatsApp number.`,
  required: true,
});

export const whatsable = createConnector({
  displayName: 'Whatsable',
  description: 'Send WhatsApp messages from your WhatsAble account',
  auth: whatsableAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/whatsable.png',
  authors: ["abuaboud"],
  actions: [sendMessage],
  triggers: [],
});
