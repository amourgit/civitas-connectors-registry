
import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { runwayAuth } from "./lib/common/auth";
import { generateImageFromText } from "./lib/actions/generate-image-from-text";
import { generateVideoFromImage } from "./lib/actions/generate-video-from-image";
import { getTaskDetails } from "./lib/actions/get-task-details";
import { cancelOrDeleteTask } from "./lib/actions/cancel-or-delete-task";

export const runway = createConnector({
  requires: ['files'],
  displayName: "Runway",
  description: "AI-powered content generation platform for creating high-quality images and videos using text prompts",
  auth: runwayAuth,
  logoUrl: "asset:logos/runway.png",
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  authors: [],
  actions: [generateImageFromText, generateVideoFromImage, getTaskDetails, cancelOrDeleteTask],
  triggers: [],
});
    