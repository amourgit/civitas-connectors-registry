import type { AppConnectionType } from '@civitas/connector-sdk';

export type MattermostAuthValue = {
  type: AppConnectionType.CUSTOM_AUTH;
  props: { workspace_url: string; token: string };
};

export type MattermostUser = { id: string; username: string };
