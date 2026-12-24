import { createAction, Property, CLIENT_NAME } from '@civitas/connector-sdk';
import {
  AuthenticationType,
  httpClient,
  HttpMethod,
} from '@civitas/connector-common';

import { bubbleAuth } from '../auth';
import { bubbleCommon } from '../common';

export const bubbleGetThingAction = createAction({
  auth: bubbleAuth,
  name: 'bubble_get_thing',
  classification: 'READ',
  displayName: 'Get Thing',
  description: 'Get a thing by id',
  audience: 'both',
  usageHints: { description: 'Fetch a single record ("thing") of a given data type from a Bubble app by its unique id, via the Bubble Data API. Use to read the current values of one known record. Read-only and idempotent.', idempotent: true },
  props: {
    typename: bubbleCommon.typename,
    thing_id: bubbleCommon.thing_id,
  },
  async run(context) {
    const { appname, token } = context.auth.props;
    const { typename, thing_id } = context.propsValue;

    const server_url = `https://${appname}.bubbleapps.io/api/1.1/obj/${typename}/${thing_id}`;

    const response = await httpClient.sendRequest({
      method: HttpMethod.GET,
      url: server_url,
      headers: {
        'user-agent': CLIENT_NAME,
        Authorization: `Bearer ${token}`,
      },
      authentication: {
        type: AuthenticationType.BEARER_TOKEN,
        token,
      },
    });

    return response.body;
  },
});
