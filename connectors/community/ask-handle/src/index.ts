import { createConnector } from "@civitas/connector-sdk";
import { askHandleAuth } from "./lib/common/auth";
import { createMessage } from "./lib/actions/create-message";
import { createLead } from "./lib/actions/create-lead";
import { listRooms } from "./lib/actions/list-rooms";
import { listLeads } from "./lib/actions/list-leads";
import { newMessageTrigger } from "./lib/triggers/new-message";
import { newLeadTrigger } from "./lib/triggers/new-lead";
import { newRoomTrigger } from "./lib/triggers/new-room";

export const askHandle = createConnector({
  requires: ['kv', 'public-url'],
  displayName: "AskHandle",
  auth: askHandleAuth,
  logoUrl: "asset:logos/ask-handle.png",
  authors: [],
  actions: [
    createMessage,
    createLead,
    listRooms,
    listLeads,
  ],
  triggers: [
    newMessageTrigger,
    newLeadTrigger,
    newRoomTrigger,
  ],
});
