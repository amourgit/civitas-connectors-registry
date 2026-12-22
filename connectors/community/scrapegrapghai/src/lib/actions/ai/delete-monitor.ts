import { createAction } from '@civitas/connector-sdk';

import { scrapegraphaiAuth } from '../../auth';
import { scrapegraphaiAiProps } from '../../common/ai-props';
import { scrapegraphaiApi } from '../../common/api';
import { scrapegrapghaiOkOutputSchema } from '../../output-schemas';

export const deleteMonitorAction = createAction({
	auth: scrapegraphaiAuth,
	name: 'scrapegrapghai_delete_monitor',
	outputSchema: scrapegrapghaiOkOutputSchema,
	displayName: 'Delete Monitor',
	description: 'Permanently deletes a monitor and its run history.',
	audience: 'ai',
	classification: 'DESTRUCTIVE',
	usageHints: {
		description:
			'Permanently deletes a monitor and all its run history; this cannot be undone. Use Pause Monitor to only stop it.',
		idempotent: false,
	},
	props: {
		monitorId: scrapegraphaiAiProps.monitorId({ required: true }),
	},
	async run({ auth, propsValue }) {
		return await scrapegraphaiApi.deleteMonitor({ auth, monitorId: propsValue.monitorId });
	},
});
