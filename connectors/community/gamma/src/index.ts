import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { gammaAuth } from "./lib/common/auth";
import { generateGamma } from "./lib/actions/generate-gamma";
import { getGeneration } from "./lib/actions/get-generation";

export const gamma = createConnector({
  displayName: "Gamma",
  auth: gammaAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/gamma.png",
  authors: ['Pranith124'],
  description: "An AI-powered design partner that helps users generate presentations, documents, social media posts, cards, etc., via natural language.",
  categories: [
    ConnectorCategory.CONTENT_AND_FILES, 
    ConnectorCategory.ARTIFICIAL_INTELLIGENCE
  ],
  actions: [
    generateGamma,
    getGeneration
  ],
  triggers: [],
});