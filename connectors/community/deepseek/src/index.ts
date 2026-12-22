import { createConnector, ConnectorCategory } from "@civitas/connector-sdk";
import { askDeepseek } from "./lib/actions/ask-deepseek";
import { deepseekAuth } from './lib/auth';

export const deepseek = createConnector({
  displayName: "DeepSeek",
  auth: deepseekAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: "https://cdn.activepieces.com/pieces/deepseek.png",
  authors: ["PFernandez98"],
  actions: [askDeepseek],
  triggers: [],
});
