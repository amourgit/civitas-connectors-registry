import { PieceAuth } from "@civitas/connector-sdk";

export const hastewireAuth = PieceAuth.SecretText({
    displayName:'API Key',
    required:true,
    description:`You can obtain API key from [Settings](https://hastewire.com/humanizer/account/api-keys).`
})