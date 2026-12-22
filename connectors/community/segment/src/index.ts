
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { identifyUser } from "./lib/actions/identify-user";

export const segmentAuth = ConnectorAuth.SecretText({
  displayName: 'Analytics Key',
  required: true,
  description: 'Copy and paste your analytics write key here',
});


export const segment = createConnector({
  displayName: "Segment",
  auth: segmentAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/segment.png",
  authors: ['abuaboud'],
  actions: [identifyUser],
  triggers: [],
});
