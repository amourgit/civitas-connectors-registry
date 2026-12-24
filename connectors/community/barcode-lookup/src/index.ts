import { createConnector } from '@civitas/connector-sdk';
import { barcodeLookupAuth } from './lib/common/auth';
import { searchByBarcode } from './lib/actions/search-by-barcode';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const barcodeLookup = createConnector({
  displayName: 'Barcode Lookup',
  auth: barcodeLookupAuth,
  logoUrl: 'asset:logos/barcode-lookup.png',
  authors: [],
  categories: [ConnectorCategory.COMMERCE],
  description: 'Lookup product information by barcode number',
  actions: [searchByBarcode],
  triggers: [],
});
