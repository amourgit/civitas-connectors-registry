import { CLIENT_NAME } from '@civitas/connector-sdk';
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from '@civitas/connector-common';
import { searchCompanies } from "./lib/actions/companies/search";
import { enrichCompanies } from "./lib/actions/companies/enrich";

export const lushaAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please enter the API Key obtained from Lusha.',
});

export const lusha = createConnector({
  displayName: "Lusha",
  auth: lushaAuth,
  logoUrl: "asset:logos/lusha.png",
  authors: [],
  actions: [
    searchCompanies,
    enrichCompanies,
    createCustomApiCallAction({
      baseUrl: () => {
        return 'https://api.lusha.com';
      },
      auth: lushaAuth,
      authMapping: async (auth) => ({
        'x-app': CLIENT_NAME,
        'api_key': auth.secret_text,
      }),
    })
  ],
    triggers: [],
});