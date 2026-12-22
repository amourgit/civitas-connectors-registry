import { ConnectorAuth } from "@civitas/connector-sdk";

export const circleAuth = ConnectorAuth.SecretText({
  displayName: 'API Token',
  description: `In Circle, open **Developers > Tokens**, create an **Admin V2** token and paste it here.`,
  required: true,
});