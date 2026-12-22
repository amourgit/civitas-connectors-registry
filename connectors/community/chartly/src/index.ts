import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { chartlyAuth } from "./lib/common/auth";
import { createChartAction } from "./lib/actions/create-chart";
import { getChartAction } from "./lib/actions/get-chart";

export const chartly = createConnector({
  displayName: "Chartly",
  description: "Instant chart images. Zero servers. Transform any Chart.js configuration into cached PNG or SVG images via a simple REST API.",
  auth: chartlyAuth,
  categories: [ConnectorCategory.DEVELOPER_TOOLS, ConnectorCategory.CONTENT_AND_FILES],
  logoUrl: "https://cdn.activepieces.com/pieces/chartly.png",
  authors: ['onyedikachi-david'],
  actions: [createChartAction, getChartAction],
  triggers: [],
});
