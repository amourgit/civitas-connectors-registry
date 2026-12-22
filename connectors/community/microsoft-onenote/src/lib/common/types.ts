import type { CredentialType } from '@civitas/connector-sdk';

export type {
  CopyNotebookModel,
  Notebook,
  OnenoteOperation,
  OnenotePage,
  OnenotePagePreview,
  OnenoteSection,
  RecentNotebook,
  SectionGroup,
} from '@microsoft/microsoft-graph-types';

export type MicrosoftOneNoteAuthValue = {
  type:
    | CredentialType.OAUTH2;
  access_token: string;
  props?: { cloud?: string | null };
};

export type MicrosoftOneNoteList<T> = {
  value: T[];
  '@odata.nextLink'?: string;
};
