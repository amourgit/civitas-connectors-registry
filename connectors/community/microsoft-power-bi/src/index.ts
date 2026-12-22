import { createCustomApiCallAction } from '@civitas/connector-common';
import { getMicrosoftCloudFromAuth, getPowerBiBaseUrl } from './lib/common/microsoft-cloud';
import {
  createConnector,
  OAuth2PropertyValue,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createDatasetAction } from './lib/actions/create-dataset';
import { pushRowsToDatasetTableAction } from './lib/actions/push-rows-to-table';
import { refreshDatasetAction } from './lib/actions/refresh-dataset';
import { runDaxQueryAction } from './lib/actions/run-dax-query';
import { exportReportToFileAction } from './lib/actions/export-report-to-file';
import { listReportsAction } from './lib/actions/list-reports';
import { cloneReportAction } from './lib/actions/clone-report';
import { importFileAction } from './lib/actions/import-file';
import { microsoftPowerBiAuth } from './lib/auth';

export const microsoftPowerBi = createConnector({
  displayName: 'Microsoft Power BI',
  description: 'Create and manage Power BI datasets and reports, and push data to them',
  logoUrl: 'https://cdn.activepieces.com/pieces/microsoft-power-bi.png',
  categories: [ConnectorCategory.BUSINESS_INTELLIGENCE],
  auth: microsoftPowerBiAuth,
  authors: ['calladodan','kishanprmr'],
  actions: [
    createDatasetAction,
    pushRowsToDatasetTableAction,
    refreshDatasetAction,
    runDaxQueryAction,
    exportReportToFileAction,
    listReportsAction,
    cloneReportAction,
    importFileAction,
    createCustomApiCallAction({
      auth: microsoftPowerBiAuth,
      baseUrl: (auth) => {
        const cloud = getMicrosoftCloudFromAuth(auth as OAuth2PropertyValue);
        return getPowerBiBaseUrl(cloud) + '/datasets';
      },
      authMapping: async (auth) => {
        return {
          Authorization: `Bearer ${(auth as OAuth2PropertyValue).access_token}`,
        };
      },
    }),
  ],
  triggers: [],
});
