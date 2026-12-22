import type { CredentialValueForAuthProperty } from '@civitas/connector-sdk';

import type { googleCloudStorageAuth } from './auth';

export type GoogleCloudStorageAuthValue = CredentialValueForAuthProperty<typeof googleCloudStorageAuth>;

export type GoogleCloudStorageWorkloadIdentityProps = {
  projectNumber: string;
  poolId: string;
  providerId: string;
  serviceAccountEmail?: string;
};

export type GoogleCloudStorageAccessToken = {
  accessToken: string;
  expiresAtMS: number;
};
