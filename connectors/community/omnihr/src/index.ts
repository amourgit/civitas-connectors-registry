import { createConnector } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { getEmployeeSystemId } from './lib/actions/get-employee-system-id';
import { getEmployeeInfo } from './lib/actions/get-employee-info';
import { getEmployeeOrganizationalChart } from './lib/actions/get-employee-organizational-chart';
import { getDirectReports } from './lib/actions/get-direct-reports';
import { generateReport } from './lib/actions/generate-report';
import { omnihrAuth } from './lib/auth';

export const omnihr = createConnector({
  displayName: 'Omni HR',
  description:
    'Smart, all-in-one HR platform for managing employees, time tracking, and HR workflows',
  auth: omnihrAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/omnihr.png',
  authors: ['arinmak', 'danielpoonwj'],
  categories: [ConnectorCategory.HUMAN_RESOURCES],
  actions: [
    getEmployeeSystemId,
    getEmployeeInfo,
    getEmployeeOrganizationalChart,
    getDirectReports,
    generateReport,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.omnihr.co/api/',
      auth: omnihrAuth,
      authMapping: async (auth) => {
        const headers: Record<string, string> = {
          Authorization: `Bearer ${auth.access_token}`,
          'Content-Type': 'application/json',
          Origin: auth.props.origin,
        };

        return headers;
      },
    }),
  ],
  triggers: [],
});
