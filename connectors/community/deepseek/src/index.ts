import { createConnector, ConnectorCategory } from "@civitas/connector-sdk";
import { askDeepseek } from "./lib/actions/ask-deepseek";
import { deepseekAuth } from './lib/auth';

export const deepseek = createConnector({
  displayName: "DeepSeek",
  auth: deepseekAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: "asset:logos/deepseek.png",
  authors: [],
  actions: [askDeepseek],
  triggers: [],
});
