import { createCustomApiCallAction } from '@civitas/connector-common';
import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createNewUser } from './lib/actions/create-new-user';

export const brilliantDirectoriesAuth = ConnectorAuth.CustomAuth({
  required: true,
  description: `To connect Brilliant Directories:
1. Open your site's [API settings](https://ww2.managemydirectory.com/admin/apiSettings) and generate an API key.
2. Paste the key below.
3. Enter your site's address followed by /api.`,
  props: {
    api_key: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description: "The API key from your site's API settings.",
      required: true,
    }),
    site_url: Property.ShortText({
      displayName: 'Site URL',
      description: "Your site's address followed by /api.",
      placeholder: 'https://yoursite.com/api',
      required: true,
    }),
  },
});

export const brilliantDirectories = createConnector({
  displayName: 'Brilliant Directories',
  description: 'All-in-one membership software',

  auth: brilliantDirectoriesAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/brilliant-directories.png',
  categories: [],
  authors: ["ShayPunter","dennisrongo","kishanprmr","MoShizzle","abuaboud"],
  actions: [
    createNewUser,
    createCustomApiCallAction({
      baseUrl: (auth) => auth?.props?.site_url || '',
      auth: brilliantDirectoriesAuth,
      props: {
        url: {
          description: "Full URL, or a path relative to your Site URL (ending in /api).",
          placeholder: '/v2/user/get',
        },
      },
      authMapping: async (auth) => ({
        'X-Api-Key': `${auth.props.api_key}`,
      }),
    }),
  ],
  triggers: [],
});
