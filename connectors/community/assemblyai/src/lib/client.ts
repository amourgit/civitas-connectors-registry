import {
  ActionContext,
  SecretTextProperty, CLIENT_NAME } from '@civitas/connector-sdk';
import { AssemblyAI } from 'assemblyai';
import packageJson from '../../package.json';

export const baseUrl = 'https://api.assemblyai.com';
// Proxyman proxy
// export const baseUrl = 'http://localhost:10000';

export const getAssemblyAIClient = (
  context: ActionContext<SecretTextProperty<true>>
): AssemblyAI => {
  if (!context.auth) throw new Error('The AssemblyAI API key is required.');
  return new AssemblyAI({
    apiKey: context.auth.secret_text,
    userAgent: {
      integration: {
        name: CLIENT_NAME,
        version: packageJson.version,
      },
    },
    baseUrl,
  });
};
