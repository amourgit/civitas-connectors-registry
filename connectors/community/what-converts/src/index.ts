import { createConnector } from '@civitas/connector-sdk';
import { whatConvertsAuth } from '../src/lib/common/auth';
import { createLeadAction } from '../src/lib/actions/create-lead';
import { exportLeadsAction } from '../src/lib/actions/create-export';
import { updateLeadAction } from '../src/lib/actions/update-lead';
import { findLeadAction } from '../src/lib/actions/find-lead';
import { newLeadTrigger } from '../src/lib/triggers/new-lead';
import { updatedLeadTrigger } from '../src/lib/triggers/update-lead';
import { ConnectorCategory } from '@civitas/connector-sdk';

export const whatConverts = createConnector({
  displayName: 'WhatConverts',
  auth: whatConvertsAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/what-converts.png',
  authors: ['Prabhukiran161', 'sanket-a11y'],
  categories: [ConnectorCategory.SALES_AND_CRM, ConnectorCategory.MARKETING],
  actions: [
    createLeadAction,
    exportLeadsAction,
    updateLeadAction,
    findLeadAction,
  ],
  triggers: [newLeadTrigger, updatedLeadTrigger],
});
