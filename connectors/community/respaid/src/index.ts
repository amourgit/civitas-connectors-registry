import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { respaidActions } from "./lib/actions";
import { respaidTriggers } from "./lib/triggers";
import { respaidAuth } from './lib/auth';

    
export const respaid = createConnector({
  displayName: "Respaid",
  auth: respaidAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/respaid.jpg",
  authors: [],
  actions: respaidActions,
  triggers: respaidTriggers,
});
    