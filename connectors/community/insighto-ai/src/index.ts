
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
    import { addTextBlobAction } from "./lib/actions/add-text-blob-action";
    import { upsertContactAction } from "./lib/actions/upsert-contact-action";
    import { makeOutboundCallAction } from "./lib/actions/make-outbound-call-action";
    import { createCampaignAction } from "./lib/actions/create-campaign-action";
    import { newCapturedForm } from "./lib/triggers/new-captured-form";
    import { newConversation } from "./lib/triggers/new-conversation";
    import { newContact } from "./lib/triggers/new-contact";
    import { ConnectorCategory } from '@civitas/connector-sdk';

    export const insightoAuth = ConnectorAuth.SecretText({
      displayName: "API Key",
      description: "Your Insighto.ai API key",
      required: true,
    });
    export const insightoAi = createConnector({
      displayName: "Insighto.ai",
      description: "AI-powered platform for capturing forms, conversations, and data sources with automated processing and outbound communications",
      auth: insightoAuth,
      logoUrl: "https://cdn.activepieces.com/pieces/insighto-ai.png",
      authors: ['fortunamide', 'onyedikachi-david'],
      categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE, ConnectorCategory.COMMUNICATION],
      actions: [addTextBlobAction, upsertContactAction, makeOutboundCallAction, createCampaignAction],
      triggers: [newCapturedForm, newConversation, newContact],
    });
    