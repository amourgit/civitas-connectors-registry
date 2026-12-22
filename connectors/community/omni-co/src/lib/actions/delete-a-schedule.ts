import { createAction, Property } from '@civitas/connector-sdk';
import { omniAuth } from '../common/auth';
import { makeRequest } from '../common/client';
import { HttpMethod } from '@civitas/connector-common';
import { scheduleIdDropdown } from '../common/props';

export const deleteASchedule = createAction({
  auth: omniAuth,
  name: 'deleteASchedule',
  displayName: 'Delete a schedule',
  description: 'Deletes a schedule using its UUID',
  audience: 'both',
  usageHints: {
    description:
      'Deletes an Omni dashboard schedule by its UUID. Use to stop a recurring delivery the agent has identified. Effectively idempotent: once removed, repeating the call with the same UUID has no further effect.',
    idempotent: true,
  },
  props: {
    scheduleId: scheduleIdDropdown,
  },
  async run(context) {
    const { scheduleId } = context.propsValue;

    const response = await makeRequest(
      context.auth.secret_text,
      HttpMethod.DELETE,
      `/schedules/${scheduleId}`,
      {}
    );

    return response;
  },
});
