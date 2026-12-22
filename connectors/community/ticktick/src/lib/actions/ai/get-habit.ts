import { HttpMethod } from '@civitas/connector-common';
import { createAction, Property } from '@civitas/connector-sdk';
import { ticktickAuth } from '../../auth';
import { tickTickApiCall } from '../../common/client';
import { ticktickCreateHabitOutputSchema } from '../../output-schemas';

export const getHabitAction = createAction({
	auth: ticktickAuth,
	name: 'ticktick_get_habit',
	outputSchema: ticktickCreateHabitOutputSchema,
	displayName: 'Get Habit',
	description: 'Retrieves a habit by its ID.',
	audience: 'ai',
	classification: 'READ',
	usageHints: {
		description: 'Fetches one habit in full by habitId from ticktick_list_habits. Read-only.',
		idempotent: true,
	},
	props: {
		habitId: Property.ShortText({
			displayName: 'Habit ID',
			description: 'The habit ID, from the List Habits action.',
			required: true,
		}),
	},
	async run(context) {
		return await tickTickApiCall({
			accessToken: context.auth.access_token,
			method: HttpMethod.GET,
			resourceUri: `/habit/${context.propsValue.habitId}`,
		});
	},
});
