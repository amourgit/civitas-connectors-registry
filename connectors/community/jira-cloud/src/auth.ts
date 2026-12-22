import {
  CredentialValueForAuthProperty,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { sendJiraRequest } from './lib/common';
import { HttpError, HttpMethod } from '@civitas/connector-common';
import * as z from 'zod/mini'
import { propsValidation } from '@civitas/connector-common';
import { CredentialType } from '@civitas/connector-sdk';

export const jiraCloudAuth = ConnectorAuth.CustomAuth({
  description: `
You can generate your API token from:
***https://id.atlassian.com/manage-profile/security/api-tokens***
    `,
  required: true,
  props: {
    instanceUrl: Property.ShortText({
      displayName: 'Instance URL',
      description:
        'The link of your Jira instance (e.g https://example.atlassian.net)',
      required: true,
    }),
    email: Property.ShortText({
      displayName: 'Email',
      description: 'The email you use to login to Jira',
      required: true,
    }),
    apiToken: ConnectorAuth.SecretText({
      displayName: 'API Token',
      description: 'Your Jira API Token',
      required: true,
    }),
  },
  validate: async ({ auth }) => {
    try {
      await propsValidation.validateZod(auth, {
        instanceUrl: z.string().check(z.url()),
        email: z.string().check(z.email()),
      });

      await sendJiraRequest({
        auth: {
          type: CredentialType.CUSTOM_AUTH,
          props: auth,
        },
        method: HttpMethod.GET,
        url: 'myself',
      });
      return {
        valid: true,
      };
    } catch (e) {
      const message = ((e as HttpError).response?.body as any)?.message;
      return {
        valid: false,
        error: message ?? 'Invalid credentials',
      };
    }
  },
});

export type JiraAuth = CredentialValueForAuthProperty<typeof jiraCloudAuth>;