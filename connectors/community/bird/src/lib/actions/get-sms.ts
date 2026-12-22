import { HttpMethod } from '@civitas/connector-common';
import { createAction } from '@civitas/connector-sdk';
import { birdAuth } from '../auth';
import { birdClient } from '../common/client';
import { birdProps } from '../common/props';
import { birdOutputSchemas } from '../output-schemas';

export const getSmsAction = createAction({
  auth: birdAuth,
  name: 'sms_get',
  displayName: 'Get SMS',
  description: "Get an SMS message's status and details.",
  audience: 'both',
  classification: 'READ',
  usageHints: {
    description:
      "Get a message's current status and details by its ID. Use the message ID returned by the matching send action to read its current delivery status. This is a read-only request; accepted and delivered are different states.",
    idempotent: true,
  },
  props: {
    messageId: birdProps.messageId({ required: true }),
  },
  outputSchema: birdOutputSchemas.smsMessage,
  async run({ auth, propsValue }) {
    return await birdClient.request({
      auth,
      method: HttpMethod.GET,
      path: `/v1/sms/messages/${encodeURIComponent(propsValue.messageId)}`,
    });
  },
});
