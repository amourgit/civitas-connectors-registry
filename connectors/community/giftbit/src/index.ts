import { createConnector } from "@civitas/connector-sdk";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { giftbitAuth } from "./lib/common/auth";
import { sendReward } from "./lib/actions/send-reward";

export { giftbitAuth };

export const giftbit = createConnector({
  displayName: "Giftbit",
  description: "Send digital gift cards and rewards to recipients via email.",
  auth: giftbitAuth,
  logoUrl: "https://cdn.activepieces.com/pieces/giftbit.png",
  categories: [ConnectorCategory.MARKETING],
  authors: ["onyedikachi-david"],
  actions: [sendReward],
  triggers: [],
});
