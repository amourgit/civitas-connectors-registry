import { HttpMethod } from '@civitas/connector-common';
import { createAction } from '@civitas/connector-sdk';

import { zohoBooksAuth } from '../../../auth';
import { zohoBooksAiProps } from '../../../common/ai-props';
import { zohoBooksApi } from '../../../common/api';
import { zohoBooksClient } from '../../../common/client';
import { zohoBooksMessageOutputSchema } from '../../../output-schemas';

export const deleteContactPersonAction = createAction({
  auth: zohoBooksAuth,
  name: 'zoho_books_delete_contact_person',
  outputSchema: zohoBooksMessageOutputSchema,
  displayName: 'Delete Contact Person',
  description: 'Deletes a contact person of a Zoho Books customer or vendor.',
  audience: 'ai',
  classification: 'DESTRUCTIVE',
  usageHints: {
    description:
      'Permanently deletes a contact person. It cannot be undone; the contact itself is kept.',
    idempotent: false,
  },
  props: {
    organizationId: zohoBooksAiProps.organizationId(),
    contactPersonId: zohoBooksAiProps.contactPersonId({ required: true }),
  },
  async run(context) {
    const organizationId = await zohoBooksApi.resolveOrganizationId({
      auth: context.auth,
      organizationId: context.propsValue.organizationId,
    });
    return await zohoBooksClient.request({
      auth: context.auth,
      method: HttpMethod.DELETE,
      path: `/contacts/contactpersons/${encodeURIComponent(context.propsValue.contactPersonId)}`,
      query: { organization_id: organizationId },
    });
  },
});
