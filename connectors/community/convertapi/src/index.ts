import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { convertFileAction } from './lib/actions/convert-file';
import { mergePdfAction } from './lib/actions/merge-pdf';
import { splitPdfAction } from './lib/actions/split-pdf';
import { convertApiAuth } from './lib/auth';
import { CONVERTAPI_BASE_URL } from './lib/common/client';

export const convertapi = createConnector({
    displayName: 'ConvertAPI',
    description: 'Convert, merge and split documents, images and PDFs with 300+ file converters.',
    logoUrl: 'https://cdn.activepieces.com/pieces/convertapi.png',
    categories: [ConnectorCategory.CONTENT_AND_FILES],
    auth: convertApiAuth,
    authors: ['OdaiAhmed99'],
    actions: [
        mergePdfAction,
        splitPdfAction,
        convertFileAction,
        createCustomApiCallAction({
            baseUrl: () => CONVERTAPI_BASE_URL,
            auth: convertApiAuth,
            authMapping: async (auth) => ({
                Authorization: `Bearer ${auth.secret_text}`,
            }),
        }),
    ],
    triggers: [],
});
