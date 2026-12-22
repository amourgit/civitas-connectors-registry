import { ConnectorAuth } from '@civitas/connector-sdk';
import { getCampaigns } from './api';
import * as z from 'zod/mini'
import { propsValidation } from '@civitas/connector-common';

export type BonjoroAuthType = { apiKey: string };

export const bonjoroAuth = ConnectorAuth.CustomAuth({
  description: 'Authenticate with your Bonjoro account',
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Key',
      description: 'The API key for your Bonjoro account',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await propsValidation.validateZod(auth, {
        apiKey: z.string().check(z.minLength(1)),
      });
      await validateAuth(auth);
      return {
        valid: true,
      };
    } catch (e) {
      return {
        valid: false,
        error: (e as Error)?.message,
      };
    }
  },
  required: true,
});

const validateAuth = async (auth: BonjoroAuthType) => {
  const response = await getCampaigns(auth);
  if (response.success !== true) {
    throw new Error(
      'Authentication failed. Please check your domain and API key and try again.'
    );
  }
};
