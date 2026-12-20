import { PieceAuth } from "@civitas/connector-sdk";
import { httpClient, HttpMethod } from "@civitas/connector-common";

export const qwilrAuth = PieceAuth.SecretText({
    displayName: 'API Key',
    required: true,
    description: `
    1. Go to your Qwilr account settings.
    2. Navigate to API Settings.
    3. Copy your access token.`,
})
