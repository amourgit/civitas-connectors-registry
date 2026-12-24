import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { clicdataAuth } from "./lib/common/auth";
import { insertRow, refreshTable } from "./lib/actions";

export const clicdata = createConnector({
  displayName: "Clicdata",
  auth: clicdataAuth,
  description: "ClicData enables True Performance with an end-to-end data analytics platform: connect, transform, automate, visualize and share data from 300+ sources.",
  logoUrl: "asset:logos/clicdata.png",
  categories: [ConnectorCategory.BUSINESS_INTELLIGENCE],
  authors: [],
  actions: [insertRow, refreshTable],
  triggers: [],
});
