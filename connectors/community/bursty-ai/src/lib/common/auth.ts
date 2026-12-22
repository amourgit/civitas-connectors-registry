import { ConnectorAuth } from "@civitas/connector-sdk";

export const burstyAiAuth = ConnectorAuth.SecretText({
  displayName: "API Key",
  description: "API Key for Bursty-ai",
  required: true,
});