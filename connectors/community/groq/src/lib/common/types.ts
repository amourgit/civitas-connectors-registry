import type { CredentialType } from '@civitas/connector-sdk';

export type GroqAuthValue = {
  type: CredentialType.SECRET_TEXT;
  secret_text: string;
};

export type GroqModel = { id: string };

export type GroqModelList = { object: string; data: GroqModel[] };

export type GroqChatMessage = { role: string; content: unknown };

export type GroqChatCompletion = {
  choices: { message: { role: string; content: string } }[];
};
