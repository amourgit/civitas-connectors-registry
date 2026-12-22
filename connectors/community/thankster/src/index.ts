
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
    import { sendCards } from './lib/actions/send-cards';

    export const thanksterAuth = ConnectorAuth.SecretText({
      displayName: 'API Key',
      required: true,
      description: 'Go My Profile page to find your API Key at the bottom.',
    });

    export const thankster = createConnector({
      displayName: "Thankster",
      auth: thanksterAuth,
      logoUrl: "https://cdn.activepieces.com/pieces/thankster.png",
      authors: [],
      actions: [sendCards],
      triggers: [],
    });
    