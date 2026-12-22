import { ConnectorAuth } from "@civitas/connector-sdk";


const authdec = `
`

export const videoaskAuth = ConnectorAuth.OAuth2({
    description: authdec,
    authUrl: 'https://auth.videoask.com/authorize',
    tokenUrl: 'https://auth.videoask.com/oauth/token',
    required: true,
    scope: [],
})