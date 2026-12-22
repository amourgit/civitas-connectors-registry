import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { addRowsAction } from './lib/actions/add-rows';
import { runRowsAction } from './lib/actions/run-rows';
import { runShortcutAction } from './lib/actions/run-shortcut';
import { floqerAuth } from './lib/auth';
import { FLOQER_BASE_URL } from './lib/common/client';

export const floqer = createConnector({
    displayName: 'Floqer',
    description:
        'Run Floqer shortcuts and push rows into workflow sheets.',
    logoUrl: 'https://cdn.activepieces.com/pieces/floqer.png',
    categories: [ConnectorCategory.SALES_AND_CRM],
    auth: floqerAuth,
    authors: ['OdaiAhmed99'],
    actions: [
        runShortcutAction,
        addRowsAction,
        runRowsAction,
        createCustomApiCallAction({
            baseUrl: () => FLOQER_BASE_URL,
            auth: floqerAuth,
            authMapping: async (auth) => ({
                Authorization: `Bearer ${auth.secret_text}`,
            }),
        }),
    ],
    triggers: [],
});
