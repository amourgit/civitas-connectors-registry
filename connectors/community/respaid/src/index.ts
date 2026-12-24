import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { respaidActions } from "./lib/actions";
import { respaidTriggers } from "./lib/triggers";
import { respaidAuth } from './lib/auth';

    
export const respaid = createConnector({
  requires: ['public-url'],
  displayName: "Respaid",
  auth: respaidAuth,
  logoUrl: "asset:logos/respaid.jpg",
  authors: [],
  actions: respaidActions,
  triggers: respaidTriggers,
});
    