import { createConnector } from "@civitas/connector-sdk";
import { deleteContact } from './lib/actions/delete-contact';
import { addOrUpdateContact } from './lib/actions/add-or-update-contact';
import { createEvent } from "./lib/actions/create-event";
import { ConnectorCategory } from '@civitas/connector-sdk';
import { instasentAuth } from './lib/auth';

export const instasent = createConnector({
    displayName: "Instasent",
    logoUrl: "asset:logos/instasent.jpg",
    categories:[ConnectorCategory.MARKETING],
    authors: [],
    auth: instasentAuth,
    actions: [addOrUpdateContact, deleteContact, createEvent],
    triggers: [],
});
