import { createConnector } from '@civitas/connector-sdk';
import { murfAuth } from './lib/common/auth';

import { listVoices } from './lib/actions/list-voices';
import { translateText } from './lib/actions/translate-text';
import { voiceChange } from './lib/actions/voice-change';
import { textToSpeech } from './lib/actions/text-to-speech';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL } from './lib/common/client';

export const murfApi = createConnector({
  displayName: "Murf AI",
  auth: murfAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/murf-api.png',
  authors: ['Niket2035'],
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [
    listVoices,
    translateText,
    voiceChange,
    textToSpeech,
    createCustomApiCallAction({
      auth: murfAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => {
        return {
          'api-key': auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
