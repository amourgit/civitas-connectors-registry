import { ConnectorAuth, Property } from '@civitas/connector-sdk';
import { wayfrontApiClient } from './common';

export const wayfrontAuth = ConnectorAuth.CustomAuth({
  description: 'Provide your Wayfront workspace URL and bearer token.',
  props: {
    workspaceUrl: Property.ShortText({
      displayName: 'Workspace URL',
      description: 'Your Wayfront workspace URL (e.g. example.wayfront.com)',
      required: true,
    }),
    apiToken: ConnectorAuth.SecretText({
      displayName: 'API Token',
      description: 'Your Wayfront bearer token',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    const { success, error } = await wayfrontApiClient(auth.workspaceUrl, auth.apiToken).validateAuth();
    return success ? { valid: true } : { valid: false, error: error ?? 'Authentication failed.' };
  },
  required: true,
});

