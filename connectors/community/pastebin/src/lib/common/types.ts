import type { CredentialType } from '@civitas/connector-sdk';

export type PastebinAuthValue = {
  type: CredentialType.CUSTOM_AUTH;
  props: { token: string; username?: string; password?: string };
};

export type PastebinCreatePasteRequest = {
  paste_code: string;
  paste_private?: string;
  paste_name?: string;
  paste_expire_date?: string;
  paste_format?: string;
  folder_key?: string;
};

export type PastebinPaste = Record<string, string>;

export type PastebinAccount = Record<string, string>;
