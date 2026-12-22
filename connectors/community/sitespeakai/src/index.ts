
import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { sendQuery } from "./lib/actions/send-query";
import { createFinetune } from "./lib/actions/create-finetune";
import { deleteFinetune } from "./lib/actions/delete-finetune";
import { newLead } from "./lib/triggers/new-lead";
import { SiteSpeakAuth } from "./lib/common/auth";
import { ConnectorCategory } from '@civitas/connector-sdk';

export const sitespeakai = createConnector({
  displayName: "SiteSpeakAI",
  description: "Integrate with Sitespeakai to leverage AI-powered chatbots and enhance user interactions on your website.",
  auth: SiteSpeakAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/sitespeakai.png",
  categories:[ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ["Niket2035"],
  actions: [sendQuery, createFinetune, deleteFinetune],
  triggers: [newLead],
});
