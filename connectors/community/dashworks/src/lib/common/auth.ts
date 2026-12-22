import { ConnectorAuth } from "@civitas/connector-sdk";

export const dashworksAuth = ConnectorAuth.SecretText({
    displayName:'API Key',
    required:true,
    description:`You can obtain API key from [API Settings](https://web.dashworks.ai/admin/api-keys).`
})