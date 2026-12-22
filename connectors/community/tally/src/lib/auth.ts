import { ConnectorAuth } from '@civitas/connector-sdk';
import { tryCatch } from '@civitas/connector-sdk';

import { tallyApiClient } from './common/client';

export const tallyAuth = ConnectorAuth.SecretText({
	displayName: 'API Key',
	description: `To get your API key:

1. Sign in to [Tally](https://tally.so) and open **Settings**.
2. Go to **API keys** and click **Create API key**.
3. Copy the key and paste it below.`,
	required: true,
	validate: async ({ auth }) => {
		const { error } = await tryCatch(() => tallyApiClient.validateApiKey(auth));
		return error ? { valid: false, error: 'Invalid API key.' } : { valid: true };
	},
});
