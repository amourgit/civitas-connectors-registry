import { ConnectorAuth, Property } from "@civitas/connector-sdk";
import { makeRequest } from "./client";
import { HttpMethod } from "@civitas/connector-common";

export const smooveAuth = ConnectorAuth.SecretText({
    displayName: 'smoove API Key',
    required: true,
    validate: async ({ auth }) => {
        if (auth) {
            try {
                await makeRequest(auth as string, HttpMethod.GET, '/Lists', {});
                return {
                    valid: true,
                }
            } catch (error) {
                return {
                    valid: false,
                    error: 'Invalid Api Key'
                }
            }

        }
        return {
            valid: false,
            error: 'Invalid Api Key'
        }

    },

})