
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { validateEmail } from "./lib/actions/validate-email";

export const zerobounceAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  description: `To get your API key:
1. Sign in to [ZeroBounce](https://www.zerobounce.net/members/signin).
2. Click **API** in the dashboard menu.
3. Copy your key, or create one with **+ Create a new API Key**.`,
  required: true,
});

export const zerobounce = createConnector({
  displayName: "ZeroBounce",
  auth: zerobounceAuth,
  description: "Validate email addresses to reduce bounces and improve deliverability.",
  logoUrl: "https://cdn.activepieces.com/pieces/zerobounce.png",
  authors: ["abuaboud"],
  actions: [validateEmail],
  triggers: [],
});
