export { ConnectorCategory } from './lib/connector'

export {
    CredentialType,
    OAuth2GrantType,
    BOTH_CLIENT_CREDENTIALS_AND_AUTHORIZATION_CODE,
} from './lib/credential'
export type {
    CredentialValue,
    SecretTextCredentialValue,
    BasicAuthCredentialValue,
    BaseOAuth2CredentialValue,
    CustomAuthCredentialValue,
    OIDCCredentialValue,
    OAuth2CredentialValueWithApp,
    NoAuthCredentialValue,
} from './lib/credential'

export {
    TriggerStrategy,
    WebhookHandshakeStrategy,
    WebhookHandshakeConfiguration,
    TriggerTestStrategy,
    AUTHENTICATION_PROPERTY_NAME,
} from './lib/trigger'

export { MarkdownVariant } from './lib/markdown'

export { TriggerPayload } from './lib/trigger-payload'
export type { EventPayload, ParseEventResponse } from './lib/trigger-payload'
