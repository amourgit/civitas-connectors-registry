import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { instaChartsGenerateChartImageAction } from "./lib/actions/generate-chart-image";
import { instaChartsAuth } from './lib/auth';

export const instaCharts = createConnector({
  requires: ['files'],
  displayName: "InstaCharts",
  description: "Chart creation and visualization platform",
  logoUrl: "asset:logos/insta-charts.png",
  categories: [ConnectorCategory.MARKETING, ConnectorCategory.PRODUCTIVITY],
  authors: [],
  auth: instaChartsAuth,
  actions: [
    instaChartsGenerateChartImageAction,
  ],
  triggers: [],
});