import {
  createConnector,
  ConnectorAuth,
  ConnectorPropValueSchema,
  Property,
} from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import {
  AuthenticationType,
  httpClient,
  HttpMethod, createCustomApiCallAction 

} from '@civitas/connector-common';
import { createOrUpdateSubscriberAction } from './lib/actions/create-or-update-subscriber.action';
import { getSubscriberAction } from './lib/actions/get-subscriber.action';
import { smailyAuth } from './lib/auth';

export const smaily = createConnector({
  displayName: 'Smaily',
  auth: smailyAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/smaily.png',
  categories: [ConnectorCategory.MARKETING],
  authors: ['kishanprmr'],
  actions: [createOrUpdateSubscriberAction, getSubscriberAction,
    createCustomApiCallAction({
      auth:smailyAuth,
      baseUrl: (auth)=>{
        if (!auth) {
          return '';
        }
        return `https://${auth.props.domain}.sendsmaily.net/api`
      },
      authMapping: async (auth) => ({
        Authorization: `Basic ${Buffer.from(
          `${auth.props.username}:${
            auth.props.password
          }`
        ).toString('base64')}`,
      }),
    })
  ],
  triggers: [],
});
