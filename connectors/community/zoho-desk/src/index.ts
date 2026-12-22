import { createConnector, ConnectorCategory } from '@civitas/connector-sdk';
import { createCustomApiCallAction } from '@civitas/connector-common';
import { zohoDeskAuth } from './lib/auth';
import { zohoDeskClient } from './lib/common/client';
import { zohoDeskProps } from './lib/common/props';
import { listTicketsAction } from './lib/actions/list-tickets';
import { createTicketAction } from './lib/actions/create-ticket';
import { findContactAction } from './lib/actions/find-contact';
import { zohoDeskAiActions } from './lib/actions/ai';

export const piecesZohoDesk = createConnector({
	displayName: 'Zoho Desk',
	description: 'Helpdesk management software',
	auth: zohoDeskAuth,
	categories: [ConnectorCategory.CUSTOMER_SUPPORT],
	logoUrl: 'https://cdn.activepieces.com/pieces/zoho-desk.png',
	authors: ['volubile', 'kishanprmr'],
	actions: [
		listTicketsAction,
		createTicketAction,
		findContactAction,
		...zohoDeskAiActions,
		createCustomApiCallAction({
			baseUrl: (auth) => (auth ? zohoDeskClient.baseUrl({ auth }) : ''),
			auth: zohoDeskAuth,
			props: {
				url: {
					description: 'Full URL, or a path relative to https://desk.<your Location>/api/v1.',
					placeholder: '/tickets',
				},
			},
			authMapping: async (auth, propsValue) => {
				const orgId = propsValue['orgId'];
				const hasOrgId = (typeof orgId === 'string' && orgId !== '') || typeof orgId === 'number';
				return {
					Authorization: `Zoho-oauthtoken ${auth.access_token}`,
					...(hasOrgId ? { orgId: String(orgId) } : {}),
				};
			},
			extraProps: {
				orgId: zohoDeskProps.orgId({
					displayName: 'Organization',
					description: 'Sent as the orgId header; most Zoho Desk endpoints require it.',
					required: false,
				}),
			},
		}),
	],
	triggers: [],
});
