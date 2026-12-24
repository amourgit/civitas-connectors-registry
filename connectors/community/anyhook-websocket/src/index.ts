import { createConnector } from '@civitas/connector-sdk';
import { websocketCommon } from './lib/common/common';
import { websocketSubscriptionTrigger } from './lib/triggers/websocket-subscription-trigger';

export const anyHookWebsocket = createConnector({
  requires: ['kv', 'public-url'],
  displayName: 'AnyHook Websocket',
  description:
    'AnyHook Websocket enables real-time communication through AnyHook proxy server by allowing you to subscribe and listen to websocket events',
  auth: websocketCommon.auth,
  logoUrl:
    'asset:logos/anyhook-websocket.png',
  authors: [],
  actions: [],
  triggers: [
    websocketSubscriptionTrigger,
  ],
});
