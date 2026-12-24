
import { createConnector } from "@civitas/connector-sdk";
import { tinyTalkAiAuth } from "./lib/common/auth";
import { askBotAction } from "./lib/actions/ask-bot";

export const tinyTalkAi = createConnector({
  displayName: "Tiny Talk AI",
  auth: tinyTalkAiAuth,
  logoUrl: "asset:logos/tiny-talk-ai.png",
  authors: [],
  actions: [askBotAction],
  triggers: [],
});
