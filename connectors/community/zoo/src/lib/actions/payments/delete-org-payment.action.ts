import { createAction } from '@civitas/connector-sdk';
import { zooAuth } from '../../auth'
import { httpClient, HttpMethod } from '@civitas/connector-common';

export const deleteOrgPaymentAction = createAction({
  name: 'delete_org_payment',
  classification: 'DESTRUCTIVE',
  displayName: 'Delete Organization Payment Info',
  description: 'Delete payment information for your organization',
  audience: 'both',
  usageHints: { description: 'Remove the organization\'s stored payment information. Use to clear the org\'s billing method; destructive and takes no inputs. Not strictly idempotent: a first call deletes the record and a repeat may error if none remains.', idempotent: false },
  auth: zooAuth,
  // category: 'Payments',
  props: {},
  async run({ auth }) {
    const response = await httpClient.sendRequest({
      method: HttpMethod.DELETE,
      url: 'https://api.zoo.dev/org/payment',
      headers: {
        Authorization: `Bearer ${auth.secret_text}`,
      },
    });
    return response.body;
  },
});
