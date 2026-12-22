import { createCustomApiCallAction } from '@civitas/connector-common';
import { createConnector } from '@civitas/connector-sdk';
import { ConnectorCategory } from '@civitas/connector-sdk';
import { createEventAction } from './lib/actions/create-event';
import { deleteEventAction } from './lib/actions/delete-event';
import { listEventsAction } from './lib/actions/list-events';
import { outlookCalendarAiActions } from './lib/actions/ai';
import { outlookCalendarAuth } from './lib/auth';
import { outlookCalendarClient } from './lib/common/client';

export const microsoftOutlookCalendar = createConnector({
  displayName: 'Microsoft Outlook Calendar',
  description: 'Calendar software by Microsoft',
  auth: outlookCalendarAuth,
  logoUrl: 'https://cdn.activepieces.com/pieces/microsoft-outlook.png',
  categories: [ConnectorCategory.PRODUCTIVITY],
  authors: ['antonyvigouret', 'Talaljaber'],
  actions: [
    createEventAction,
    deleteEventAction,
    listEventsAction,
    ...outlookCalendarAiActions,
    createCustomApiCallAction({
      auth: outlookCalendarAuth,
      props: {
        url: {
          description: 'Full URL, or a path relative to your Microsoft Graph /v1.0/me address.',
          placeholder: '/events',
        },
      },
      baseUrl: (auth) => (auth ? outlookCalendarClient.baseUrl({ auth }) : ''),
      authMapping: async (auth) => ({
        Authorization: `Bearer ${auth.access_token}`,
      }),
    }),
  ],
  triggers: [],
});
