import {
  createConnector,
  ConnectorAuth,
  Property,
} from '@civitas/connector-sdk';

import { ConnectorCategory } from '@civitas/connector-sdk';
import { bubbleCreateThingAction } from './lib/actions/create-thing';
import { bubbleDeleteThingAction } from './lib/actions/delete-thing';
import { bubbleGetThingAction } from './lib/actions/get-thing';
import { bubbleListThingsAction } from './lib/actions/list-things';
import { bubbleUpdateThingAction } from './lib/actions/update-thing';
import { bubbleAuth } from './lib/auth';

export const bubble = createConnector({
  displayName: 'Bubble',
  description: 'No-code platform for web and mobile apps',

  auth: ConnectorAuth.None(),
  logoUrl: 'asset:logos/bubble.png',
  categories: [ConnectorCategory.DEVELOPER_TOOLS],
  authors: [],
  actions: [
    bubbleCreateThingAction,
    bubbleDeleteThingAction,
    bubbleUpdateThingAction,
    bubbleGetThingAction,
    bubbleListThingsAction,
  ],
  triggers: [],
});
