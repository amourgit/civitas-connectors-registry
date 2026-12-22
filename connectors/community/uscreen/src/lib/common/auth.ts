

import { ConnectorAuth } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { uscreenPublisherApiUrl } from './client';

export const uscreenAuth = ConnectorAuth.SecretText({
    displayName: 'API Key',
    description: `
    To get your API key:
    1. Log in to your Uscreen account
    2. Contact your Customer Success Manager to have an API key (X-Store-Token) issued.
    `,
    required: true,
    validate: async ({ auth }) => {
        try {
            await httpClient.sendRequest({
                method: HttpMethod.GET,
                url: `${uscreenPublisherApiUrl}/offers`,
                headers: {
                    'X-Store-Token': auth,
                    'Accept': 'application/json'
                }
            });
            return {
                valid: true,
            };
        } catch (e) {
            return {
                valid: false,
                error: 'Invalid API key or insufficient permissions.',
            };
        }
    },
});