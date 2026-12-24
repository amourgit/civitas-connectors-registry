
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { query } from "./lib/actions/query";
import { ConnectorCategory } from "@civitas/connector-sdk";
    
    export const graphql = createConnector({
      displayName: "GraphQL",
      auth: ConnectorAuth.None(),
      logoUrl: "asset:logos/graphql.svg",
      categories:[ConnectorCategory.CORE],
      authors: [],
      actions: [query],
      triggers: [],
    });
    