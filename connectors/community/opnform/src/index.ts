import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { opnformAiActions } from './lib/actions/ai';
import { opnformAuth } from './lib/auth';
import { opnformClient } from './lib/common/client';
import { newSubmissionTrigger } from './lib/triggers/new-submission';

export const opnform = createConnector({
  requires: ['kv', 'public-url'],
    displayName: 'Opnform',
    description: 'Create beautiful online forms and surveys with unlimited fields and submissions',
    auth: opnformAuth,
    logoUrl: 'asset:logos/opnform.png',
    categories: [ConnectorCategory.FORMS_AND_SURVEYS],
    authors: [],
    actions: [
        ...opnformAiActions,
        createCustomApiCallAction({
            auth: opnformAuth,
            baseUrl: (auth) => opnformClient.baseUrl({ auth }),
            props: {
                url: {
                    description: 'Full URL, or a path relative to your Opnform API URL.',
                    placeholder: '/open/workspaces',
                },
            },
            authMapping: async (auth) => {
                return {
                    Authorization: `Bearer ${auth.props.apiKey}`,
                };
            },
        }),
    ],
    triggers: [newSubmissionTrigger],
});
