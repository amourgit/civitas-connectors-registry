
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { query } from "./lib/actions/query";
import { ConnectorCategory } from "@civitas/connector-sdk";
    
    export const graphql = createConnector({
      displayName: "GraphQL",
      auth: ConnectorAuth.None(),
      logoUrl: "https://cdn.activepieces.com/pieces/graphql.svg",
      categories:[ConnectorCategory.CORE],
      authors: ['mahmuthamet'],
      actions: [query],
      triggers: [],
    });
    