import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { magicalApiAuth } from './lib/common/auth';
import { BASE_URL } from './lib/common/client';
import { reviewResume } from './lib/actions/review-resume';
import { parseResume } from './lib/actions/parse-resume';
import { getProfileData } from './lib/actions/get-profile-data';
import { getCompanyData } from './lib/actions/get-company-data';
import { scoreResume } from './lib/actions/score-resume';
import { getJobResult } from './lib/actions/get-job-result';

export const magicalApi = createConnector({
  displayName: 'Magical API',
  description: 'Automate resume parsing, review, scoring, and LinkedIn profile/company data retrieval with Magical API.',
  auth: magicalApiAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/magical-api.png',
  authors: ['Pranith124', 'sanket-a11y'],
  categories: [
    ConnectorCategory.HUMAN_RESOURCES,
    ConnectorCategory.SALES_AND_CRM,
    ConnectorCategory.BUSINESS_INTELLIGENCE,
  ],
  actions: [
    parseResume,
    reviewResume,
    getProfileData,
    getCompanyData,
    scoreResume,
    getJobResult,
    createCustomApiCallAction({
      auth: magicalApiAuth,
      baseUrl: () => BASE_URL,
      props: {
        url: {
          description: `Full URL, or a path relative to ${BASE_URL}`,
          placeholder: '/profile-data',
        },
      },
      authMapping: async (auth) => {
        return {
          'api-key': auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
