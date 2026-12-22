import { ConnectorAuth } from "@civitas/connector-sdk";

export const influencersClubAuth = ConnectorAuth.SecretText({
  displayName: "Influencers Club API Key",
  description: "API Key for Influencers Club",
  required: true,
});