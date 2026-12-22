import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { doctlyAuth } from './lib/auth';
import { doctlyClient } from './lib/common/client';
import { convertPdfToTextAction } from './lib/actions/convert-pdf-to-text';
import { doctlyAiActions } from './lib/actions/ai';

export const doctly = createConnector({
	displayName: 'Doctly AI',
	auth: doctlyAuth,
	logoUrl: 'https://cdn.activepieces.com/pieces/doctly.png',
	categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
	authors: ['kishanprmr'],
	actions: [
		convertPdfToTextAction,
		...doctlyAiActions,
		createCustomApiCallAction({
			auth: doctlyAuth,
			baseUrl: () => doctlyClient.baseUrl(),
			authMapping: async (auth) => {
				return {
					Authorization: `Bearer ${auth.secret_text}`,
				};
			},
		}),
	],
	triggers: [],
});
