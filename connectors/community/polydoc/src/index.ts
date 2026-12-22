import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { captureScreenshot } from './lib/actions/capture-screenshot';
import { convertToPdf } from './lib/actions/convert-pdf';
import { generateEinvoice } from './lib/actions/generate-einvoice';
import { polydocAuth } from './lib/common/auth';
import { createCustomApiCallAction } from '@civitas/connector-common';

export const polydoc = createConnector({
  displayName: 'PolyDoc',
  description:
    'Convert HTML or a URL to PDF, capture screenshots, and generate EU e-invoices (Factur-X / ZUGFeRD).',
  auth: polydocAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/polydoc.png',
  categories: [ConnectorCategory.CONTENT_AND_FILES, ConnectorCategory.PRODUCTIVITY],
  authors: ['polydoc-tech', 'sanket-a11y'],
  actions: [
    convertToPdf,
    captureScreenshot,
    generateEinvoice,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.podio.com',
      auth: polydocAuth,
      authMapping: async (auth: any) => ({
        Authorization: `Bearer ${auth.props.apikey}`,
        'X-Sandbox': auth.props.sandbox ? 'true' : 'false',
      }),
    }),
  ],
  triggers: [],
});
