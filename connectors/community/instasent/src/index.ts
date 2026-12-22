import { createConnector } from "@civitas/connector-sdk";
import { deleteContact } from './lib/actions/delete-contact';
import { addOrUpdateContact } from './lib/actions/add-or-update-contact';
import { createEvent } from "./lib/actions/create-event";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { instasentAuth } from './lib/auth';

export const instasent = createConnector({
    displayName: "Instasent",
    logoUrl: "https://cdn.activepieces.com/pieces/instasent.jpg",
    categories:[ConnectorCategory.MARKETING],
    authors: ["dev-instasent", "https://github.com/dev-instasent"],
    auth: instasentAuth,
    actions: [addOrUpdateContact, deleteContact, createEvent],
    triggers: [],
});
