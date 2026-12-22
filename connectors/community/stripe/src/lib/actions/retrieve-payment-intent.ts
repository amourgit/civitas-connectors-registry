import { createAction } from '@civitas/connector-sdk';
import {
  httpClient,
  HttpMethod,
  AuthenticationType,
} from '@civitas/connector-common';
import { stripeAuth } from '../..';
import { stripeCommon } from '../common';

import { paymentIntentOutputSchema } from '../output-schemas';
export const stripeRetrievePaymentIntent = createAction({
  name: 'retrieve_payment_intent',
  classification: 'READ',
  auth: stripeAuth,
  displayName: 'Retrieve Payment',
  description: 'Get the details of a successful payment.',
  audience: 'human',
  usageHints: {
    description:
      'Fetches the full details of a single payment by its PaymentIntent ID (e.g., pi_...). Use when you have the exact ID and need the payment\'s current status, amount, or associated charge. Read-only and idempotent.',
    idempotent: true,
  },
  props: {
    payment_intent_id: stripeCommon.paymentIntent, 
  },
  outputSchema: paymentIntentOutputSchema,
  async run(context) {
    const { payment_intent_id } = context.propsValue;

    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: `${stripeCommon.baseUrl}/payment_intents/${payment_intent_id}`,
      authentication: {
        type: AuthenticationType.BEARER_TOKEN,
        token: context.auth.secret_text,
      },
    });

    return response.body;
  },
});
