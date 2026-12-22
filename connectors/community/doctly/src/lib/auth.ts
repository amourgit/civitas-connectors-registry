import { ConnectorAuth } from '@civitas/connector-sdk';

export const doctlyAuth = ConnectorAuth.SecretText({
	displayName: 'API Key',
	required: true,
	description: `You can obtain API key from [API Settings](https://doctly.ai/keys).`,
});
