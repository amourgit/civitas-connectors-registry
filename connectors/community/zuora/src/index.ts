import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';
import { createInvoiceAction } from './lib/actions/create-invoice.action';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { findProductRatePlanAction } from './lib/actions/find-product-rate-plans.action';
import { findAccountAction } from './lib/actions/find-account.action';
import { findProductAction } from './lib/actions/find-product.action';
import { zuoraAuth } from './lib/auth';

export const zuora = createConnector({
  displayName: 'Zuora',
  auth: zuoraAuth,
  description:
    'Cloud-based subscription management platform that enables businesses to launch and monetize subscription services.',
  logoUrl: 'https://cdn.activepieces.com/pieces/zuora.png',
  categories: [
    ConnectorCategory.SALES_AND_CRM,
    ConnectorCategory.PAYMENT_PROCESSING,
  ],
  authors: ['kishanprmr'],
  actions: [
    createInvoiceAction,
    findAccountAction,
    findProductRatePlanAction,
    findProductAction,
  ],
  triggers: [],
});
