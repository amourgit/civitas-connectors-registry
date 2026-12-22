import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { editImage } from './lib/actions/edit-image';
import { generateImage } from './lib/actions/generate-image';
import { getAccountDetails } from './lib/actions/get-account-details';
import { removeBackground } from './lib/actions/remove-background';
import { photoroomAuth } from './lib/auth';
import { PHOTOROOM_IMAGE_API_BASE_URL } from './lib/common/client';

export const photoroom = createConnector({
  displayName: 'Photoroom',
  description:
    'AI photo editing: remove backgrounds, generate AI backgrounds, create images from prompts and retouch product photos',
  auth: photoroomAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/photoroom.png',
  categories: [ConnectorCategory.CONTENT_AND_FILES],
  authors: ['AdamSelene', 'Charles-Go'],
  actions: [
    removeBackground,
    editImage,
    generateImage,
    getAccountDetails,
    createCustomApiCallAction({
      baseUrl: () => PHOTOROOM_IMAGE_API_BASE_URL,
      auth: photoroomAuth,
      authMapping: async (auth) => ({
        'x-api-key': auth.props.apiKey,
      }),
    }),
  ],
  triggers: [],
});
