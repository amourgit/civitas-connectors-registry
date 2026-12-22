import { createAction, Property } from '@civitas/connector-sdk';
import { zooAuth } from '../../auth'
import { httpClient, HttpMethod } from '@civitas/connector-common';

export const listOrgPaymentMethodsAction = createAction({
  name: 'list_org_payment_methods',
  classification: 'SEARCH',
  displayName: 'List Organization Payment Methods',
  description: 'List all payment methods for your organization',
  audience: 'both',
  usageHints: { description: 'List the payment methods registered on the organization, with optional limit and offset paging. Use to enumerate available methods or find a payment method ID to pass to the org payment update action. Read-only and idempotent.', idempotent: true },
  auth: zooAuth,
  // category: 'Payments',
  props: {
    limit: Property.Number({
      displayName: 'Limit',
      required: false,
      description: 'Maximum number of payment methods to return',
    }),
    offset: Property.Number({
      displayName: 'Offset',
      required: false,
      description: 'Number of payment methods to skip',
    }),
  },
  async run({ auth, propsValue }) {
    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: 'https://api.zoo.dev/org/payment/methods',
      headers: {
        Authorization: `Bearer ${auth.secret_text}`,
      },
      queryParams: {
        ...(propsValue.limit && { limit: propsValue.limit.toString() }),
        ...(propsValue.offset && { offset: propsValue.offset.toString() }),
      },
    });
    return response.body;
  },
});
