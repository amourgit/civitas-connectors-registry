import type { AppConnectionType } from '@civitas/connector-sdk';

export type GroqAuthValue = {
  type: AppConnectionType.SECRET_TEXT;
  secret_text: string;
};

export type GroqModel = { id: string };

export type GroqModelList = { object: string; data: GroqModel[] };

export type GroqChatMessage = { role: string; content: unknown };

export type GroqChatCompletion = {
  choices: { message: { role: string; content: string } }[];
};
