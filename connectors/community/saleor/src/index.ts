import { createConnector, ConnectorAuth, Property } from "@civitas/connector-sdk";
import { saleorRawGraphqlQuery } from "./lib/actions/raw-graphql-query";
import { getOrder } from "./lib/actions/get-order";
import { addOrderNote } from "./lib/actions/add-note-to-order";

export const saleorAuth = ConnectorAuth.CustomAuth({
  description: 'Saleor',
  required: true,
  props: {
    apiUrl: Property.ShortText({
      displayName: 'Saleor API URL',
      required: true,
      description: 'Your Saleor GraphQL API endpoint'
    }),
    token: Property.ShortText({
      displayName: 'Saleor token',
      required: true,
      description: 'Your token'
    }),
  }
})

export const saleor = createConnector({
  displayName: "Saleor",
  auth: saleorAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/saleor.png",
  authors: ["Kevinyu-alan"],
  actions: [
    saleorRawGraphqlQuery,
    getOrder,
    addOrderNote
  ],
  triggers: [],
});
