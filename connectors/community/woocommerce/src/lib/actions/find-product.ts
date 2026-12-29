import { createAction, Property } from '@civitas/connector-sdk';
import {
  httpClient,
  AuthenticationType,
  HttpMethod,
  HttpRequest,
} from '@civitas/connector-common';

import { wooAuth } from '../auth';
import { wooPathId } from '../common/path-id';
import { findProductOutputSchema } from '../output-schemas';

export const wooFindProduct = createAction({
  name: 'find_product_form',
  classification: 'READ',
  displayName: 'Find Product',
  description: 'Get a product by its ID',
  audience: 'human',
  usageHints: {
    description:
      'Retrieves a single product from a WooCommerce store by its numeric product ID. Use when an agent already has a product ID and needs the full product record (price, stock, status, etc.). Read-only and idempotent. Requires the exact product ID.',
    idempotent: true,
  },
  auth: wooAuth,
  outputSchema: findProductOutputSchema,
  props: {
    id: Property.ShortText({
      displayName: 'Product ID',
      description:
        'Find it in WooCommerce under Products, next to each product.',
      placeholder: '123',
      required: true,
    }),
  },
  async run(configValue) {
    const trimmedBaseUrl = configValue.auth.props.baseUrl.replace(/\/$/, '');
    const productId = configValue.propsValue['id'];

    const request: HttpRequest = {
      method: HttpMethod.GET,
      url: `${trimmedBaseUrl}/wp-json/wc/v3/products/${wooPathId.encode({ id: productId, label: 'Product ID' })}`,
      authentication: {
        type: AuthenticationType.BASIC,
        username: configValue.auth.props.consumerKey,
        password: configValue.auth.props.consumerSecret,
      },
    };

    const res = await httpClient.sendRequest(request);

    return res.body;
  },
});
