import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { dittofeedAuth } from './lib/auth';
import { identifyAction } from './lib/actions/identify';
import { trackAction } from './lib/actions/track';
import { screenAction } from './lib/actions/screen';
import { pageAction } from './lib/actions/page';
import { groupAction } from './lib/actions/group';
import { listSegmentsAction } from './lib/actions/list-segments';
import { listSubscriptionGroupsAction } from './lib/actions/list-subscription-groups';
import { updateUserSubscriptionAction } from './lib/actions/update-user-subscription';
import { updateManualSegmentAction } from './lib/actions/update-manual-segment';
import { listDeliveriesAction } from './lib/actions/list-deliveries';
import { getUserEventsAction } from './lib/actions/get-user-events';
import { deleteUserAction } from './lib/actions/delete-user';

export const dittofeed = createConnector({
  displayName: 'Dittofeed',
  auth: dittofeedAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/dittofeed.png',
  authors: ['SmarterService', 'OdaiAhmed99'],
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.BUSINESS_INTELLIGENCE],
  description: 'Customer data platform for user analytics and tracking',
  actions: [
    identifyAction,
    trackAction,
    screenAction,
    pageAction,
    groupAction,
    listSegmentsAction,
    listSubscriptionGroupsAction,
    updateUserSubscriptionAction,
    updateManualSegmentAction,
    listDeliveriesAction,
    getUserEventsAction,
    deleteUserAction,
  ],
  triggers: [],
});

export { dittofeedAuth };
