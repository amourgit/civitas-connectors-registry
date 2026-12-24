
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { seekTableAuth } from "./lib/common/auth";
import { newCsvCubeTrigger } from "./lib/triggers/new-csv-cube.trigger";
import { newReportTrigger } from "./lib/triggers/new-report.trigger";
import { uploadCsvAction } from "./lib/actions/upload-csv.action";
import { shareReportEmailAction } from "./lib/actions/share-report-email.action";

export { seekTableAuth };

export const seekTable = createConnector({
  displayName: "SeekTable",
  description: "Generate and automate reports from SeekTable.",
  auth: seekTableAuth,
  logoUrl: "asset:logos/seek-table.png",
  authors: [],
  actions: [uploadCsvAction, shareReportEmailAction],
  triggers: [newCsvCubeTrigger, newReportTrigger],
});
