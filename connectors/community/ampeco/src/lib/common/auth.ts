import { ConnectorAuth, Property } from '@civitas/connector-sdk';

export const ampecoAuth = ConnectorAuth.CustomAuth({
    description: 'Ampeco Platform',
    required: true,
    props: {
        baseApiUrl: Property.ShortText({
            displayName: 'Base URL',
            required: true,
        }),
        token: ConnectorAuth.SecretText({
            displayName: 'API Token',
            required: true,
            description:`Navigate to the API Access Tokens menu within your account.Click the Create API Access Token button to initiate the token creation process.`
        }),
    },
});