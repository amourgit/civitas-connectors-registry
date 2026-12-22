import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { instaChartsGenerateChartImageAction } from "./lib/actions/generate-chart-image";
import { instaChartsAuth } from './lib/auth';

export const instaCharts = createConnector({
  displayName: "InstaCharts",
  description: "Chart creation and visualization platform",
  logoUrl: "https://cdn.activepieces.com/pieces/insta-charts.png",
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.PRODUCTIVITY],
  authors: ['onyedikachi-david'],
  auth: instaChartsAuth,
  actions: [
    instaChartsGenerateChartImageAction,
  ],
  triggers: [],
});