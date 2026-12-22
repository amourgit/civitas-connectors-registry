
import { createConnector } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from '@civitas/connector-common';
import { serpstatAuth } from "./lib/common/auth";
import { getKeywords } from "./lib/actions/keyword-analysis/get-keywords";
import { getSuggestions } from "./lib/actions/keyword-analysis/get-suggestions";
import { BASE_URL } from "./lib/common/client";
import { ConnectorCategory } from '@civitas/connector-sdk';

export const serpstat = createConnector({
  displayName: "Serpstat",
  auth: serpstatAuth,
  categories:[ConnectorCategory.PRODUCTIVITY],
  logoUrl: "https://cdn.activepieces.com/pieces/serpstat.png",
  authors: ['geekyme'],
  actions: [
    getKeywords,
    getSuggestions,
    createCustomApiCallAction({
      auth: serpstatAuth,
      baseUrl: () => BASE_URL,
      authLocation: 'queryParams',
      authMapping: async (auth) => {
        return {
          token: auth.secret_text,
        };
      },
    }),
  ],
  triggers: [],
});
    