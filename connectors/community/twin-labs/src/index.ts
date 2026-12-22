
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
    import { startBrowsingTask } from "./lib/actions/start-browsing-task";
    
    export const twinLabsAuth = ConnectorAuth.SecretText({
      displayName:'API Key',
      required:true,
      description:"Please use ***your-twin-labs-api-key*** as value for API Key"
    });

    export const twinLabs = createConnector({
      displayName: "Twin Web Agent",
      auth: twinLabsAuth,
      logoUrl: "https://cdn.activepieces.com/pieces/twin-labs.png",
      authors: [],
      actions: [startBrowsingTask],
      triggers: [],
    });
    