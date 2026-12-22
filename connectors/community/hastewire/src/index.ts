
import { createConnector } from "@civitas/connector-sdk";
import { hastewireAuth } from "./lib/common/auth";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { detectTextAction } from "./lib/actions/detect-text";
import { humanizeTextAction } from "./lib/actions/humanize-text";

export const hastewire = createConnector({
  displayName: "Hastewire",
  auth: hastewireAuth,
  categories: [ConnectorCategory.ARTIFICIAL_INTELLIGENCE],
  logoUrl: "https://cdn.activepieces.com/pieces/hastewire.png",
  authors: ['kishanprmr'],
  actions: [detectTextAction,humanizeTextAction],
  triggers: [],
});
