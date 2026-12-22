import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { qwilrAuth } from "./lib/common/auth";
import { createPageAction } from "./lib/actions/create-page";
import { createCustomApiCallAction } from "@civitas/connector-common";
import { pageAcceptedTrigger } from "./lib/triggers/page-accepted";
import { pagePartiallyAcceptedTrigger } from "./lib/triggers/page-partially-accepted";
import { pagePreviewAcceptedTrigger } from "./lib/triggers/page-preview-accepted";
import { pageViewedTrigger } from "./lib/triggers/page-viewed";
import { pageFirstViewedTrigger } from "./lib/triggers/page-first-viewed";
import { pageSetLiveTrigger } from "./lib/triggers/page-set-live";
import { pageRevivedLiveTrigger } from "./lib/triggers/page-revived-live";

export const qwilr = createConnector({
  displayName: "Qwilr",
  description: "Create beautiful, interactive sales documents and proposals with Qwilr. Automate page creation, track views, and handle acceptance events.",
  auth: qwilrAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/qwilr.png",
  authors: ["onyedikachi-david"],
  categories: [ConnectorCategory.SALES_AND_CRM, ConnectorCategory.CONTENT_AND_FILES],
  actions: [
    createPageAction,
    createCustomApiCallAction({
      auth: qwilrAuth,
      baseUrl: () => 'https://api.qwilr.com/v1',
      authMapping: async (auth) => {
        return {
          'Authorization': `Bearer ${auth}`
        }
      }
    })
  ],
  triggers: [
    pageAcceptedTrigger,
    pagePartiallyAcceptedTrigger,
    pagePreviewAcceptedTrigger,
    pageViewedTrigger,
    pageFirstViewedTrigger,
    pageSetLiveTrigger,
    pageRevivedLiveTrigger
  ],
});
