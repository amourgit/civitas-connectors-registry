import { createConnector } from '@civitas/connector-sdk';

import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { kissflowAuth, KissflowAuth } from './auth';
import { downloadAttachmentFromFormField } from './lib/actions/download-attachment-from-form-field';

export const kissflow = createConnector({
  displayName: 'Kissflow',
  description: 'Low-code no-code platform',
  categories: [ConnectorCategory.PRODUCTIVITY],
  auth: kissflowAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/kissflow.png',
  authors: ['danielpoonwj'],
  actions: [
    downloadAttachmentFromFormField,
    createCustomApiCallAction({
      baseUrl: (auth) => {
        if (!auth) {
          return ''
        }
        const typedAuth = auth.props;
        return `https://${typedAuth.accountName}.${typedAuth.domainName}/process/2/${typedAuth.accountId}/`;
      },
      auth: kissflowAuth,
      authMapping: async (auth) => {
        const typedAuth = auth.props;
        return {
          'X-Access-Key-Id': typedAuth.accessKeyId,
          'X-Access-Key-Secret': typedAuth.accessKeySecret,
        };
      },
    }),
  ],
  triggers: [],
});
