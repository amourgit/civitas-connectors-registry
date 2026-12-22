import {
  CredentialValueForAuthProperty,
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConversation } from './lib/actions/create-conversation';
import { replyToConversation } from './lib/actions/reply-to-conversation';
import { upsertDocument } from './lib/actions/upsert-document';
import { addFragmentToConversation } from './lib/actions/add-fragment-to-conversation';
import { getConversation } from './lib/actions/get-conversation';
import { uploadFile } from './lib/actions/upload-file';
import { DUST_BASE_URL } from './lib/common';

export const dustAuth = ConnectorAuth.CustomAuth({
  description: 'Dust authentication requires an API key.',
  required: true,
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API key',
      required: true,
    }),
    workspaceId: Property.ShortText({
      displayName: 'Dust workspace ID',
      required: true,
      description: "Can be found in any of the workspace's URL",
    }),
    region: Property.StaticDropdown({
      displayName: 'Region',
      required: false,
      defaultValue: 'us',
      options: {
        options: [
          { label: 'US', value: 'us' },
          { label: 'EU', value: 'eu' },
        ],
      },
    }),
  },
});

export type DustAuthType = CredentialValueForAuthProperty<
  typeof dustAuth
>['props'];
export const dust = createConnector({
  displayName: 'Dust',
  description: 'Secure messaging and collaboration',
  auth: dustAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/dust.png',
  authors: ['AdamSelene', 'abuaboud'],
  actions: [
    createConversation,
    getConversation,
    replyToConversation,
    addFragmentToConversation,
    upsertDocument,
    uploadFile,
    createCustomApiCallAction({
      baseUrl: (auth) =>
        auth
          ? `${DUST_BASE_URL[auth.props.region ?? 'us']}/${
              auth.props.workspaceId
            }`
          : '',
      auth: dustAuth,
      authMapping: async (auth) => ({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.props.apiKey}`,
      }),
    }),
  ],
  triggers: [],
});
