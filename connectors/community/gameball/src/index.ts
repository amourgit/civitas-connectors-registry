
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { sendEvent } from "./lib/actions/send-event";

export const gameballAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please use your gameball api key. visit [help center](https://help.gameball.co/en/articles/3467114-get-your-account-integration-details-api-key-and-transaction-key) for more information',
});

export const gameball = createConnector({
  displayName: "Gameball",
  auth: gameballAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/gameball.png",
  authors: ["Raamyy"],
  actions: [sendEvent],
  triggers: [],
});
