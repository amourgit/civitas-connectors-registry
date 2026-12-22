import { ConnectorAuth } from "@civitas/connector-sdk";
import { makeRequest } from "./client";
import { HttpMethod } from "@civitas/connector-common";

export const BumpupsAuth = ConnectorAuth.SecretText({
    displayName: 'Bumpups API Key',
    description: `**Enter your Bumpups API Key.**
---
### How to obtain your API key
1. Sign up or log in at [bumpups.com](https://bumpups.com).
2. Go to **Settings** → **API**.
3. Enable API access and generate a key.
4. Copy and paste it here.
`,
    required: true,
    
});
