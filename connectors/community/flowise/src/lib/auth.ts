import { HttpError } from '@civitas/connector-common';
import { CredentialType, ConnectorAuth, Property, tryCatch } from '@civitas/connector-sdk';

import { flowiseApi } from './common/api';

export const flowiseAuth = ConnectorAuth.CustomAuth({
	description:
		'Connect your Flowise instance.\n\n1. **Base URL**: the address you open Flowise at, for example `https://flowise.example.com`.\n2. **API Key**: in Flowise, open **API Keys** and copy a key.',
	props: {
		base_url: Property.ShortText({
			displayName: 'Base URL',
			description: 'The address you open Flowise at, without /api/v1.',
			placeholder: 'https://flowise.example.com',
			required: true,
		}),
		access_token: ConnectorAuth.SecretText({
			displayName: 'API Key',
			description: 'Copy it from API Keys in Flowise.',
			required: true,
		}),
	},
	required: true,
	validate: async ({ auth }) => {
		const { data, error } = await tryCatch(() =>
			flowiseApi.listChatflows({ auth: { type: CredentialType.CUSTOM_AUTH, props: auth } }),
		);
		if (error instanceof HttpError && error.response.status === 403) {
			return { valid: true };
		}
		return Array.isArray(data)
			? { valid: true }
			: { valid: false, error: 'Invalid Base URL or API Key' };
	},
});
