import { ConnectorAuth } from "@civitas/connector-sdk";

export const opportifyAuth = ConnectorAuth.SecretText({
    displayName:'API Key',
    required:true,
    description:`You can obtain your API key from [API Key List](https://app.opportify.ai/api-keys/list).`
})