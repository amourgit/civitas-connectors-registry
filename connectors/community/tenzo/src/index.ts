import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { tenzoAuth } from "./lib/common/auth";
import { newDailyForecastTrigger } from "./lib/triggers/new-daily-forecast.trigger";
import { newSummaryPaymentsTrigger } from "./lib/triggers/new-summary-payments.trigger";
import { newSummarySalesTrigger } from "./lib/triggers/new-summary-sales.trigger";

export { tenzoAuth };

export const tenzo = createConnector({
  displayName: "Tenzo",
  description: "Extract data and insights from the Tenzo platform for sales, forecasting, and analytics.",
  auth: tenzoAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/tenzo.png",
  categories: [ConnectorCategory.BUSINESS_INTELLIGENCE],
  authors: ["onyedikachi-david"],
  actions: [],
  triggers: [newDailyForecastTrigger, newSummaryPaymentsTrigger, newSummarySalesTrigger],
});
