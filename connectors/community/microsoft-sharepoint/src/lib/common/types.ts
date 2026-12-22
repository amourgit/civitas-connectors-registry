import type { CredentialType } from '@civitas/connector-sdk';

export type MicrosoftSharePointAuthValue = {
  type:
    | CredentialType.OAUTH2;
  access_token: string;
  props?: { cloud?: string | null };
};

export type GraphPage<T> = {
  value: T[];
  '@odata.nextLink'?: string;
};
