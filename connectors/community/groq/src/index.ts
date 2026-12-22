import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { groqAiActions } from './lib/actions/ai';
import { askAiAction } from './lib/actions/ask-ai';
import { transcribeAudioAction } from './lib/actions/transcribe-audio';
import { translateAudioAction } from './lib/actions/translate-audio';
import { groqAuth } from './lib/auth';
import { groqClient } from './lib/common/client';

export const groq = createConnector({
  displayName: 'Groq',
  description:
    "Use Groq's fast language models and audio processing capabilities.",
  logoUrl: 'https://cdn.activepieces.com/pieces/groq.png',
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  auth: groqAuth,
  actions: [
    askAiAction,
    transcribeAudioAction,
    translateAudioAction,
    ...groqAiActions,
    createCustomApiCallAction({
      auth: groqAuth,
      baseUrl: () => groqClient.baseUrl(),
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${auth.secret_text}`,
        };
      },
      props: {
        url: {
          description: `Full URL, or a path relative to ${groqClient.baseUrl()}`,
          placeholder: '/models',
        },
      },
    }),
  ],
  authors: ['abuaboud'],
  triggers: [],
});
