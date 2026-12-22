import {
  createConnector,
  OAuth2PropertyValue,
  ConnectorAuth,
} from '@civitas/connector-sdk';

import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { common } from './lib/common';
import { newComment } from './lib/triggers/new-comment';
import { newFile } from './lib/triggers/new-file';
import { newFolder } from './lib/triggers/new-folder';

export const boxAuth = ConnectorAuth.OAuth2({
  required: true,
  authUrl: 'https://account.box.com/api/oauth2/authorize',
  tokenUrl: 'https://api.box.com/oauth2/token',
  scope: ['manage_webhook', 'root_readonly', 'root_readwrite'],
});

export const box = createConnector({
  displayName: 'Box',
  description: 'Secure content management and collaboration',

  auth: boxAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/box.png',
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  authors: ["kishanprmr","MoShizzle","abuaboud"],
  actions: [
    createCustomApiCallAction({
      baseUrl: () => common.baseUrl,
      auth: boxAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.access_token}`,
      }),
    }),
  ],
  triggers: [newFile, newFolder, newComment],
});
