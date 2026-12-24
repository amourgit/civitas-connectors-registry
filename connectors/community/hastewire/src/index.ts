
import { createConnector } from "@civitas/connector-sdk";
import { hastewireAuth } from "./lib/common/auth";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { detectTextAction } from "./lib/actions/detect-text";
import { humanizeTextAction } from "./lib/actions/humanize-text";

export const hastewire = createConnector({
  displayName: "Hastewire",
  auth: hastewireAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: "asset:logos/hastewire.png",
  authors: [],
  actions: [detectTextAction,humanizeTextAction],
  triggers: [],
});
