import { createConnector } from '@civitas/connector-sdk';
import { graphqlCommon } from './lib/common/common';
import { graphqlSubscriptionTrigger } from './lib/triggers/graphql-subscription-trigger';

export const anyHookGraphql = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'AnyHook GraphQL',
  description:
    'AnyHook GraphQL enables real-time communication through AnyHook proxy server by allowing you to subscribe and listen to GraphQL subscription events',
  auth: graphqlCommon.auth,
  logoUrl:
    'asset:logos/anyhook-graphql.png',
  authors: [],
  actions: [],
  triggers: [
    graphqlSubscriptionTrigger,
  ],
});
