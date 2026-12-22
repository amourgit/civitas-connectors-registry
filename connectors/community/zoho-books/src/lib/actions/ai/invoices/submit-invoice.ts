import { HttpMethod } from '@civitas/connector-common';
import { createAction } from '@civitas/connector-sdk';

import { zohoBooksAuth } from '../../../auth';
import { zohoBooksAiProps } from '../../../common/ai-props';
import { zohoBooksApi } from '../../../common/api';
import { zohoBooksClient } from '../../../common/client';
import { zohoBooksMessageOutputSchema } from '../../../output-schemas';

export const submitInvoiceAction = createAction({
  auth: zohoBooksAuth,
  name: 'zoho_books_submit_invoice',
  outputSchema: zohoBooksMessageOutputSchema,
  displayName: 'Submit Invoice',
  description: 'Submits an invoice for approval in Zoho Books.',
  audience: 'ai',
  classification: 'WRITE',
  usageHints: {
    description:
      'Submits a draft invoice for approval. Needs the invoice approval workflow enabled in Zoho Books; Approve Invoice then approves it.',
    idempotent: true,
  },
  props: {
    organizationId: zohoBooksAiProps.organizationId(),
    invoiceId: zohoBooksAiProps.invoiceId({ required: true }),
  },
  async run(context) {
    const organizationId = await zohoBooksApi.resolveOrganizationId({
      auth: context.auth,
      organizationId: context.propsValue.organizationId,
    });
    return await zohoBooksClient.request({
      auth: context.auth,
      method: HttpMethod.POST,
      path: `/invoices/${encodeURIComponent(context.propsValue.invoiceId)}/submit`,
      query: { organization_id: organizationId },
    });
  },
});
