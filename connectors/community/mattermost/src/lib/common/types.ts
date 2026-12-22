import type { CredentialType } from '@civitas/connector-sdk';

export type MattermostAuthValue = {
  type: CredentialType.CUSTOM_AUTH;
  props: { workspace_url: string; token: string };
};

export type MattermostUser = { id: string; username: string };
