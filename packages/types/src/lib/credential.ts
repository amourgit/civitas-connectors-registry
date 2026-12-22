export enum CredentialType {
    OAUTH2 = 'OAUTH2',
    SECRET_TEXT = 'SECRET_TEXT',
    BASIC_AUTH = 'BASIC_AUTH',
    CUSTOM_AUTH = 'CUSTOM_AUTH',
    OIDC = 'OIDC',
    NO_AUTH = 'NO_AUTH',
}

export enum OAuth2GrantType {
    AUTHORIZATION_CODE = 'authorization_code',
    CLIENT_CREDENTIALS = 'client_credentials',
}

export const BOTH_CLIENT_CREDENTIALS_AND_AUTHORIZATION_CODE = 'both_client_credentials_and_authorization_code'

export type SecretTextCredentialValue = {
    type: CredentialType.SECRET_TEXT
    secret_text: string
}

export type BasicAuthCredentialValue = {
    username: string
    password: string
    type: CredentialType.BASIC_AUTH
}

export type BaseOAuth2CredentialValue = {
    expires_in?: number
    client_id: string
    token_type: string
    access_token: string
    claimed_at: number
    refresh_token: string
    scope: string
    token_url: string
    grant_type?: OAuth2GrantType
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: Record<string, any>
    props?: Record<string, unknown>
}

export type CustomAuthCredentialValue<T extends Record<string, unknown> = Record<string, unknown>> = {
    type: CredentialType.CUSTOM_AUTH
    props: T
    access_token?: string
    token_refresh_at?: number
}

export type OIDCCredentialValue<T extends Record<string, unknown> = Record<string, unknown>> = {
    type: CredentialType.OIDC
    props: T
}

export type OAuth2CredentialValueWithApp = {
    type: CredentialType.OAUTH2
    client_secret: string
    redirect_url: string
} & BaseOAuth2CredentialValue

export type NoAuthCredentialValue = {
    type: CredentialType.NO_AUTH
}

export type CredentialValue<
    T extends CredentialType = CredentialType,
    PropsType extends Record<string, unknown> = Record<string, unknown>
> =
    T extends CredentialType.SECRET_TEXT ? SecretTextCredentialValue :
        T extends CredentialType.BASIC_AUTH ? BasicAuthCredentialValue :
            T extends CredentialType.OAUTH2 ? OAuth2CredentialValueWithApp :
                        T extends CredentialType.CUSTOM_AUTH ? CustomAuthCredentialValue<PropsType> :
                            T extends CredentialType.OIDC ? OIDCCredentialValue<PropsType> :
                                T extends CredentialType.NO_AUTH ? NoAuthCredentialValue :
                                    never
