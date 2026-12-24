import { CLIENT_NAME } from '@civitas/connector-sdk';
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from '@civitas/connector-common';

export const callRoundedAuth = ConnectorAuth.SecretText({
  displayName: 'API Key',
  required: true,
  description: 'Please enter the API Key obtained from Call Rounded.',
});

export const callRounded = createConnector({
  displayName: "Call-rounded",
  auth: callRoundedAuth,
  logoUrl: "asset:logos/call-rounded.png",
  authors: [],
  actions: [
    createCustomApiCallAction({
      baseUrl: () => {
        return "https://api.callrounded.com/v1";
      },
      auth: callRoundedAuth,
      authMapping: async (auth) => ({
        'x-app': CLIENT_NAME,
        'x-api-key': auth.secret_text,
      }),
    })
  ],
    triggers: [],
});
