import { ConnectorAuth } from "@civitas/connector-sdk";

export const tinyTalkAiAuth = ConnectorAuth.SecretText({
    displayName:'API Key',
    required:true,
    description:`You can obtain API key from [Dashboard Settings](https://dashboard.tinytalk.ai/).`
})