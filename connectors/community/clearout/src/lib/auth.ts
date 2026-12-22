import { ConnectorAuth } from '@civitas/connector-sdk';
import { getCredits } from './api';
import * as z from 'zod/mini'
import { propsValidation } from '@civitas/connector-common';

export type ClearoutAuthType = { apiKey: string };

export const clearoutAuth = ConnectorAuth.CustomAuth({
  description:
    'Authenticate with your Clearout account. Get your API token from your Clearout account under Settings > API.',
  props: {
    apiKey: ConnectorAuth.SecretText({
      displayName: 'API Token',
      description: 'The API token for your Clearout account',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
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

const validateAuth = async (auth: ClearoutAuthType) => {
  await propsValidation.validateZod(auth, {
    apiKey: z.string().check(z.minLength(1)),
  });

  const response = await getCredits(auth);
  if (response.success !== true) {
    throw new Error(
      'Authentication failed. Please check your domain and API key and try again.'
    );
  }
};
