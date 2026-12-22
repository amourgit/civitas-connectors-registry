import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { gravityFormsAiActions } from './lib/actions/ai';
import { gravityFormsAuth } from './lib/auth';
import { gravityFormsClient } from './lib/common/client';
import { newSubmissionTrigger } from './lib/triggers/new-submission';

export const gravityforms = createConnector({
  displayName: 'Gravity Forms',
  description: 'Build and publish your WordPress forms',

  auth: gravityFormsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/gravityforms.svg',
  authors: ["Abdallah-Alwarawreh","kishanprmr","MoShizzle","abuaboud"],
  categories: [ConnectorCategory.FORMS_AND_SURVEYS],
  actions: [
    ...gravityFormsAiActions,
    createCustomApiCallAction({
      auth: gravityFormsAuth,
      baseUrl: (auth) => (auth ? gravityFormsClient.baseUrl({ auth }) : ''),
      props: {
        url: {
          description:
            "Full URL, or a path relative to your site's /wp-json/gf/v2 address.",
          placeholder: '/forms',
        },
      },
      authMapping: async (auth) => ({
        Authorization: `Basic ${Buffer.from(`${auth.props.consumerKey}:${auth.props.consumerSecret}`).toString('base64')}`,
      }),
    }),
  ],
  triggers: [newSubmissionTrigger],
});
