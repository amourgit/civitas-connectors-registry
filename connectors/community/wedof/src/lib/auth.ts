import { ConnectorAuth } from '@civitas/connector-sdk';
import { httpClient, HttpMethod } from '@civitas/connector-common';
import { wedofCommon } from './common/wedof';

export const wedofAuth = ConnectorAuth.SecretText({
    displayName: 'Clé API',
    required: true,
    description: 'Clé API fournie par Wedof.',
    validate: async ({auth}) => {
        try {
            await httpClient.sendRequest({
                method: HttpMethod.GET,
                url: wedofCommon.baseUrl + '/users/me',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Api-Key': auth,
                },
            });
            return {valid: true};
        } catch (error) {
            return {
                valid: false,
                error: 'Clé API invalide.',
            };
        }
    },
});
