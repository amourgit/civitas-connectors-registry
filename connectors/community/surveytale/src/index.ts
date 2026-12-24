import { createCustomApiCallAction } from '@civitas/connector-common'
import { createConnector } from '@civitas/connector-sdk'
import { ConnectorCategory } from '@civitas/connector-sdk';
import { triggers } from './lib/triggers'
import { SURVEYTALE_BASE_URL, surveyTaleAuth } from './lib/auth'

export const surveytale = createConnector({
  requires: ['kv', 'public-url'],
    displayName: 'SurveyTale',
    description: 'Experience management platform for surveys and feedback',
    auth: surveyTaleAuth,
    logoUrl: 'asset:logos/surveytale.png',
    categories: [ConnectorCategory.BUSINESS_INTELLIGENCE,ConnectorCategory.FORMS_AND_SURVEYS],
    authors: [],
    actions: [
        createCustomApiCallAction({
            auth: surveyTaleAuth,
            authMapping: async (auth) => {
                return {
                    'x-api-key': auth.secret_text as string,
                }
            },
            baseUrl: () => `${SURVEYTALE_BASE_URL}/api/v1`,
        }),
    ],
    triggers,
})
