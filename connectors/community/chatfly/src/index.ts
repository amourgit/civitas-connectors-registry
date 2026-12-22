import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { sendMessageAction } from "./lib/actions/send-message";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { chatflyAuth } from './lib/auth';

export const chatfly = createConnector({
  displayName: "Chatfly",
  description: "ChatFly allows you to build AI chatbots trained on your data.",
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  auth: chatflyAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/chatfly.png",
  authors: ["onyedikachi-david"],
  actions: [sendMessageAction],
  triggers: [],
});
