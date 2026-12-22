import { HttpMethod } from '@civitas/connector-common';
import { createAction } from '@civitas/connector-sdk';

import { zohoBooksAuth } from '../../../auth';
import { zohoBooksAiProps } from '../../../common/ai-props';
import { zohoBooksApi } from '../../../common/api';
import { zohoBooksClient } from '../../../common/client';
import { zohoBooksListContactAddressesOutputSchema } from '../../../output-schemas';

export const listContactAddressesAction = createAction({
  auth: zohoBooksAuth,
  name: 'zoho_books_list_contact_addresses',
  outputSchema: zohoBooksListContactAddressesOutputSchema,
  displayName: 'List Contact Addresses',
  description: 'Lists the billing, shipping and additional addresses of a Zoho Books contact.',
  audience: 'ai',
  classification: 'SEARCH',
  usageHints: {
    description:
      'Lists the billing, shipping and additional addresses of one contact with their address_id, which Update Contact Address and Delete Contact Address take. Use List All Contact Addresses for every contact.',
    idempotent: true,
  },
  props: {
    organizationId: zohoBooksAiProps.organizationId(),
    contactId: zohoBooksAiProps.contactId({ required: true }),
  },
  async run(context) {
    const organizationId = await zohoBooksApi.resolveOrganizationId({
      auth: context.auth,
      organizationId: context.propsValue.organizationId,
    });
    return await zohoBooksClient.request({
      auth: context.auth,
      method: HttpMethod.GET,
      path: `/contacts/${encodeURIComponent(context.propsValue.contactId)}/address`,
      query: { organization_id: organizationId },
    });
  },
});
