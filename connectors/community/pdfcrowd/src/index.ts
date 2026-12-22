import { createConnector } from '@civitas/connector-sdk';
import { pdfcrowdAuth } from './lib/common/auth';
import { urlToPdfAction } from './lib/actions/url-to-pdf';
import { htmlToPdfAction } from './lib/actions/html-to-pdf';
import { convertToPdfAiAction } from './lib/actions/convert-to-pdf-ai';
import { convertToImageAction } from './lib/actions/convert-to-image';
import { mergePdfsAction } from './lib/actions/merge-pdfs';
import { editPdfPagesAction } from './lib/actions/edit-pdf-pages';
import { pdfToImageAction } from './lib/actions/pdf-to-image';
import { pdfToTextAction } from './lib/actions/pdf-to-text';
import { pdfToHtmlAction } from './lib/actions/pdf-to-html';
import { imageToPdfAction } from './lib/actions/image-to-pdf';
import { pdfcrowdCustomApiCall } from './lib/actions/custom-api-call';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const pdfcrowd = createConnector({
  displayName: 'Pdfcrowd',
  auth: pdfcrowdAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/pdfcrowd.png',
  authors: ['pdfcrowd', 'sanket-a11y'],
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  description:
    'Convert web pages and HTML to PDF with advanced formatting options',
  actions: [
    urlToPdfAction,
    htmlToPdfAction,
    convertToPdfAiAction,
    convertToImageAction,
    mergePdfsAction,
    editPdfPagesAction,
    pdfToImageAction,
    pdfToTextAction,
    pdfToHtmlAction,
    imageToPdfAction,
    pdfcrowdCustomApiCall,
  ],
  triggers: [],
});
