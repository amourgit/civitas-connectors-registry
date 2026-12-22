
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from '@civitas/connector-common';

const auth = ConnectorAuth.SecretText({
  displayName: "API Key",
  required: true,
})
export const pylon = createConnector({
  displayName: "Pylon",
  auth,
  logoUrl: "https://cdn.activepieces.com/pieces/pylon.png",
  authors: [],
  actions: [
    createCustomApiCallAction({
      auth: auth,
      baseUrl: () => 'https://api.usepylon.com',
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
    })
  ],
  triggers: [],
});
