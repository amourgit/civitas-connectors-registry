import { ConnectorAuth, Property } from '@civitas/connector-sdk';
import { fleetClient } from './common/client';

export const fleetAuth = ConnectorAuth.CustomAuth({
  displayName: 'Fleet Connection',
  description: `Connect to your Fleet server (fleetdm.com, self-hosted or Fleet-hosted).

1. **Server URL**: the address you open Fleet at, for example \`https://fleet.example.com\`.
2. **API Token**: we recommend an API-only user, whose token does not expire with browser sessions. Create one with \`fleetctl user create --api-only --name "Activepieces" --email activepieces@example.com --global-role admin\` and copy the token it prints. A global admin can use every action and trigger; an observer can only read hosts, policies and software. You can also copy your own token from **My account > Get API token** in Fleet, but it expires with your session.`,
  required: true,
  props: {
    serverUrl: Property.ShortText({
      displayName: 'Server URL',
      description: 'Use https://. With http:// the API token is sent unencrypted.',
      placeholder: 'https://fleet.example.com',
      required: true,
    }),
    apiToken: ConnectorAuth.SecretText({
      displayName: 'API Token',
      description: 'Token of a Fleet user, ideally an API-only global admin.',
      required: true,
    }),
  },
  validate: async ({ auth }) => fleetClient.validateConnection({ serverUrl: auth.serverUrl, apiToken: auth.apiToken }),
});
