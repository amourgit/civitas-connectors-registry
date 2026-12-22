import type { CredentialType } from '@civitas/connector-sdk';

export type MongodbAuthValue = {
  type: CredentialType.CUSTOM_AUTH;
  props: {
    host: string;
    useAtlasUrl: boolean;
    database?: string;
    username: string;
    password: string;
    authSource?: string;
  };
};
