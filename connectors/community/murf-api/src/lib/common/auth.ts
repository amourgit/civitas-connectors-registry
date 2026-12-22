import { ConnectorAuth } from "@civitas/connector-sdk";
import { makeRequest } from "./client";
import { HttpMethod } from "@civitas/connector-common";

export const murfAuth = ConnectorAuth.SecretText({
  displayName: "API Key",
  description: "Enter your API key from https://murf.ai",
  required: true,
  validate: async ({ auth }) => {
    if (!auth) {
      return {
        valid: false,
        error: "API Key is required",
      };
    }

    try {
      const response = await makeRequest(auth as string, HttpMethod.GET, "/auth/token");

      if (response && response.token) {
        return { valid: true };
      }

      return {
        valid: false,
        error: "Invalid API key or token could not be generated",
      };
    } catch (e: any) {
      return {
        valid: false,
        error: `Auth validation failed: ${e.message}`,
      };
    }
  },
});
