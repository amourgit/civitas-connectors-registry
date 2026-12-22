import { createConnector } from '@civitas/connector-sdk';
import { barcodeLookupAuth } from './lib/common/auth';
import { searchByBarcode } from './lib/actions/search-by-barcode';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const barcodeLookup = createConnector({
  displayName: 'Barcode Lookup',
  auth: barcodeLookupAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/barcode-lookup.png',
  authors: ['sanket-a11y'],
  categories: [ConnectorCategory.COMMERCE],
  description: 'Lookup product information by barcode number',
  actions: [searchByBarcode],
  triggers: [],
});
