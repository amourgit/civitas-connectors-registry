import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { digitalOceanAuth, DigitalOceanAuthValue } from './lib/common/auth';
import {
  listDomains,
  createDomain,
  getDomain,
  deleteDomain,
  listDroplets,
  getDroplet,
  createDroplet,
  deleteDroplet,
  listDatabaseClusters,
  listDatabaseEvents,
} from './lib/actions';

export const digitalOcean = createConnector({
  displayName: 'DigitalOcean',
  auth: digitalOceanAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/digital-ocean.png',
  description: 'Cloud infrastructure provider for developers.',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: ['onyedikachi-david'],
  actions: [
    listDomains,
    createDomain,
    getDomain,
    deleteDomain,
    listDroplets,
    getDroplet,
    createDroplet,
    deleteDroplet,
    listDatabaseClusters,
    listDatabaseEvents,
    createCustomApiCallAction({
      baseUrl: () => 'https://api.digitalocean.com/v2',
      auth: digitalOceanAuth,
      authMapping: async (auth) => {
        const token = typeof auth === 'string' ? auth : (auth as { access_token: string }).access_token;
        return {
          Authorization: `Bearer ${token}`,
        };
      },
    }),
  ],
  triggers: [],
});
