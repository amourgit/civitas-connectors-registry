import { createAction } from '@civitas/connector-sdk';

import { mauticDeleteAssetOutputSchema } from './output-schemas';
import { mauticAuth } from '../../../auth';
import { mauticAiProps } from '../../../common/ai-props';
import { mauticApi } from '../../../common/api';

export const mauticDeleteAssetAction = createAction({
	auth: mauticAuth,
	name: 'mautic_delete_asset',
	outputSchema: mauticDeleteAssetOutputSchema,
	displayName: 'Delete Asset',
	description: 'Permanently deletes a Mautic asset.',
	audience: 'ai',
	classification: 'DESTRUCTIVE',
	usageHints: {
		description: 'Permanently deletes an asset and its download stats. Cannot be undone.',
		idempotent: false,
	},
	props: {
		id: mauticAiProps.recordId({
			displayName: 'Asset Id',
			description: 'Numeric asset id, from List Assets or Create Asset.',
		}),
	},
	async run(context) {
		return await mauticApi.deleteRecord({
			auth: context.auth,
			resource: 'assets',
			id: context.propsValue.id,
		});
	},
});
