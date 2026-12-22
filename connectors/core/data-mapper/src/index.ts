import { ConnectorAuth, createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { advancedMapping } from './lib/actions/advanced-mapping';

export const dataMapper = createConnector({
  displayName: 'Data Mapper',
  description: 'Reshape data from earlier steps into a new object.',

  logoUrl: 'https://cdn.activepieces.com/pieces/new-core/data-mapper.svg',
  auth: ConnectorAuth.None(),
  categories: [ConnectorCategory.CORE],
  authors: ["kishanprmr","MoShizzle","AbdulTheActivePiecer","khaledmashaly","abuaboud"],
  actions: [advancedMapping],
  triggers: [],
});
