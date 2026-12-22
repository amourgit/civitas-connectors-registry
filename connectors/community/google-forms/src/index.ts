import { createCustomApiCallAction } from '@civitas/connector-common';
import {
  createConnector,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { newResponse } from './lib/triggers/new-form-response';
import { googleFormsAuth, getAccessToken } from './lib/common/common';
import { formsGetForm } from './lib/actions/forms-get-form';
import { formsGetResponse } from './lib/actions/forms-get-response';
import { formsListResponses } from './lib/actions/forms-list-responses';

export { googleFormsAuth, getAccessToken, GoogleFormsAuthValue } from './lib/common/common';

export const googleForms = createConnector({
  displayName: 'Google Forms',
  description: 'Receive form responses from Google Forms',

  logoUrl: 'https://cdn.activepieces.com/pieces/google-forms.png',
  categories: [ConnectorCategory.FORMS_AND_SURVEYS],
  authors: ["kishanprmr","MoShizzle","khaledmashaly","abuaboud","Startouf","OdaiAhmed99"],
  auth: googleFormsAuth,
  actions: [
    formsGetForm,
    formsListResponses,
    formsGetResponse,
    createCustomApiCallAction({
      baseUrl: () => 'https://forms.googleapis.com/v1',
      auth: googleFormsAuth,
      authMapping: async (auth) => ({
        Authorization: `Bearer ${await getAccessToken(auth as any)}`,
      }),
      props: {
        url: {
          description: 'Full URL, or a path relative to https://forms.googleapis.com/v1',
          placeholder: '/forms/{formId}/responses',
        },
      },
    }),
  ],
  triggers: [newResponse],
});
