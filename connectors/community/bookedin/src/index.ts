import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { httpClient, HttpMethod, createCustomApiCallAction } from '@civitas/connector-common';
import { BASE_URL, extractApiKey } from './lib/common/props';
import { getLeads } from "./lib/actions/get-leads";
import { createLead } from "./lib/actions/create-lead";
import { getLead } from "./lib/actions/get-lead";
import { deleteLead } from "./lib/actions/delete-lead";
import { getLeadStats } from "./lib/actions/get-lead-stats";
import { updateLead } from "./lib/actions/update-lead";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { bookedinAuth } from './lib/auth';

// --- Authentication ---
// --- Piece Definition ---
export const bookedin = createConnector({
  displayName: 'Bookedin',
  description: 'AI agents for lead conversion and appointment booking.',
  logoUrl: 'https://cdn.activepieces.com/pieces/bookedin.png',
  categories: [ConnectorCategory.SALES_AND_CRM],
  auth: bookedinAuth,
  authors: ["drona2938", "onyedikachi-david"],
  actions: [
    getLeads,
    createLead,
    getLead,
    deleteLead,
    getLeadStats,
    updateLead,
    createCustomApiCallAction({
      baseUrl: () => BASE_URL,
      auth: bookedinAuth,
      authMapping: async (auth) => {
        const apiKey = extractApiKey(auth);
        return {
          'X-API-Key': apiKey,
        };
      },
    }),
  ],
  triggers: [],
});
    